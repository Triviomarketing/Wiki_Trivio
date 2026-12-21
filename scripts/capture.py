#!/usr/bin/env python3
"""Capture the published Wiki Trivio and its binary/style assets, without executing Tilda."""
from __future__ import annotations
import concurrent.futures as cf
import hashlib
import json
from pathlib import Path
import re
import threading
import time
from urllib.parse import urljoin, urlsplit, urlunsplit, unquote
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
from bs4 import BeautifulSoup

ROOT=Path(__file__).resolve().parents[1]
BASE='https://wiki.trivio.ru'
PAGES=ROOT/'source/pages'; STYLES=ROOT/'source/styles'; ASSETS=ROOT/'public/assets'
for p in (PAGES,STYLES,ASSETS): p.mkdir(parents=True,exist_ok=True)
local=threading.local()
def session():
    if not hasattr(local,'session'):
        s=requests.Session(); s.headers['User-Agent']='Mozilla/5.0 (compatible; WikiTrivioLocalCapture/1.0)'
        s.mount('https://',HTTPAdapter(max_retries=Retry(total=3,backoff_factor=.6,status_forcelist=[429,500,502,503,504])))
        local.session=s
    return local.session

def get(url):
    r=session().get(url,timeout=(15,50)); r.raise_for_status(); return r

def clean(url, parent=BASE):
    url=url.replace('\\/','/').replace('&amp;','&').strip(' \t\r\n\'"')
    return urljoin(parent,url)

def pathkey(url):
    return unquote(urlsplit(url).path).rstrip('/').lower() or '/'

def fname(url,suffix=''):
    tail=unquote(urlsplit(url).path.rsplit('/',1)[-1]) or 'index'
    tail=re.sub(r'[^A-Za-z0-9._-]+','_',tail)[-110:]
    return hashlib.sha256(url.encode()).hexdigest()[:14]+'-'+tail+suffix

asset_ext=re.compile(r'\.(?:png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot|pdf|docx?|xlsx?|pptx?|zip|webm|mp4)(?:[?#]|$)',re.I)
url_pattern=re.compile(r'''(?:https?:)?(?:\\?/){2}[^\s"'<>\\)\]}]+''')
css_pattern=re.compile(r'''url\(\s*["']?([^\)"']+)''',re.I)
assets=set(); css_urls=set(); video_urls=set(); records=[]; failures=[]; redirects=[]

def classify_url(value,parent):
    if not value or value.startswith(('data:','javascript:','mailto:','tel:','#')): return
    value=clean(value,parent)
    sp=urlsplit(value)
    if sp.scheme not in ('http','https'): return
    if asset_ext.search(value):
        # Capturing explicitly linked video assets is allowed; third-party player streams are not fetched.
        assets.add(value)
    elif sp.path.lower().endswith('.css') or ('fonts.tildacdn.com/get/' in value): css_urls.add(value)

def inspect_html(html,url):
    soup=BeautifulSoup(html,'html.parser')
    pages=set()
    for tag in soup.find_all(True):
        for attr in ('src','data-src','data-original','poster','data-original-src','data-img-zoom-url','data-img-zoom','data-content','data-mp4video','href'):
            val=tag.get(attr)
            if isinstance(val,str): classify_url(val,url)
        for attr in ('srcset','data-srcset'):
            for val in str(tag.get(attr,'')).split(','):
                classify_url(val.strip().split(' ')[0],url)
        if tag.name=='link' and 'stylesheet' in tag.get('rel',[]): css_urls.add(clean(tag.get('href',''),url))
        if tag.name in ('iframe','video'):
            if tag.get('src'): video_urls.add(clean(tag['src'],url))
        if tag.name=='script' and tag.string and 'TildaFonts=' in tag.string:
            ids=re.findall(r'\"(\d+)\"',tag.string)
            if ids:css_urls.add('https://fonts.tildacdn.com/get/?fonts='+','.join(ids)+'&format=woff2')
        if tag.name=='a' and tag.get('href'):
            href=clean(tag['href'],url); sp=urlsplit(href)
            if sp.netloc.lower()=='wiki.trivio.ru' and not asset_ext.search(href) and not re.search(r'\.(?:js|css|xml|json|txt)$',sp.path,re.I):
                pages.add(urlunsplit(('https','wiki.trivio.ru',sp.path or '/', '', '')))
    normalized=html.replace('\\/','/')
    for match in url_pattern.findall(normalized): classify_url(match,url)
    for match in css_pattern.findall(normalized): classify_url(match,url)
    return soup,pages

def fetch_page(url):
    try:
        r=get(url); r.encoding='utf-8'
        if 'text/html' not in r.headers.get('content-type','') and '<html' not in r.text[:500].lower(): return None, set()
        html=r.text; soup,links=inspect_html(html,r.url)
        key=pathkey(url); filename=('home' if key=='/' else key.strip('/').replace('/','__'))+'.html'
        (PAGES/filename).write_text(html,encoding='utf-8')
        rec={'url':url,'path':key,'finalUrl':r.url,'title':soup.title.get_text(strip=True) if soup.title else key,'file':'source/pages/'+filename,'pageId':(soup.select_one('#allrecords') or {}).get('data-tilda-page-id'),'bytes':len(r.content),'sha256':hashlib.sha256(r.content).hexdigest()}
        if r.url.rstrip('/').lower()!=url.rstrip('/').lower(): redirects.append({'from':url,'to':r.url})
        print('PAGE',key,rec['title'],flush=True)
        return rec,links
    except Exception as e:
        failures.append({'url':url,'stage':'page','error':str(e)})
        print('PAGE FAILED',url,str(e),flush=True);return None,set()

def persist_manifest():
    (ROOT/'source/manifest.json').write_text(json.dumps({'origin':BASE,'capturedAt':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'pages':sorted(records,key=lambda x:x['path']),'redirects':redirects,'failures':failures,'videoEmbeds':sorted(video_urls),'styles':globals().get('css_manifest',{})},ensure_ascii=False,indent=2))

# Discover public sitemap if supplied (Tilda can respond with an empty body).
pending={BASE+'/'}
try:
    r=get(BASE+'/sitemap.xml')
    xml=r.text
    for u in re.findall(r'<loc>(.*?)</loc>',xml):
        if urlsplit(u).netloc=='wiki.trivio.ru' and not u.endswith('.xml'): pending.add(clean(u))
except Exception as e: print('SITEMAP unavailable',str(e),flush=True)
seen=set()
with cf.ThreadPoolExecutor(max_workers=8) as pool:
    while pending:
        batch=[]
        for url in sorted(pending):
            key=pathkey(url)
            if key not in seen: batch.append(url);seen.add(key)
        pending=set()
        if not batch: break
        futures=[pool.submit(fetch_page,u) for u in batch]
        for future in cf.as_completed(futures):
            rec,links=future.result()
            if rec: records.append(rec)
            pending.update(u for u in links if pathkey(u) not in seen)
        persist_manifest()

# Every linked CSS file is retained as source, and its font/image references are captured recursively.
css_seen=set(); css_manifest={}
while css_urls-css_seen:
    batch=sorted(css_urls-css_seen);css_seen.update(batch)
    def fetch_css(url):
        try:
            r=get(url);r.encoding='utf-8';name=fname(url,'.css' if not urlsplit(url).path.endswith('.css') else '')
            (STYLES/name).write_text(r.text)
            for value in css_pattern.findall(r.text): classify_url(value,url)
            for value in re.findall(r'''@import\s+["']([^"']+)''',r.text):css_urls.add(clean(value,url))
            return url,'source/styles/'+name
        except Exception as e:
            failures.append({'url':url,'stage':'css','error':str(e)});return url,None
    with cf.ThreadPoolExecutor(max_workers=8) as pool:
        for u,p in pool.map(fetch_css,batch):
            if p:css_manifest[u]=p

asset_map={}; asset_details=[]
(ROOT/'source/assets.json').write_text(json.dumps({u:'/assets/'+fname(u) for u in sorted(assets)},ensure_ascii=False,indent=2))
def fetch_asset(url):
    try:
        name=fname(url);dest=ASSETS/name
        if not dest.exists() or dest.stat().st_size==0:
            r=get(url)
            # Never mistake an HTML error/captcha for a binary asset.
            if 'text/html' in r.headers.get('content-type','') and not urlsplit(url).path.lower().endswith('.svg'):
                raise ValueError('HTML response for asset')
            dest.write_bytes(r.content)
        return url,'/assets/'+name,{'url':url,'path':'/assets/'+name,'bytes':dest.stat().st_size}
    except Exception as e:
        failures.append({'url':url,'stage':'asset','error':str(e)});print('ASSET FAILED',url,str(e),flush=True);return url,None,None
with cf.ThreadPoolExecutor(max_workers=12) as pool:
    for i,(u,p,d) in enumerate(pool.map(fetch_asset,sorted(assets,key=lambda u:(bool(re.search(r'\.(?:mp4|webm)(?:[?#]|$)',u,re.I)),u))),1):
        if p:asset_map[u]=p;asset_details.append(d)
        if i%50==0:print('ASSETS',i,'/',len(assets),flush=True)
(ROOT/'source/assets.json').write_text(json.dumps(asset_map,ensure_ascii=False,indent=2))

persist_manifest()
print(json.dumps({'pages':len(records),'styles':len(css_manifest),'assets':len(asset_map),'assetBytes':sum(a['bytes'] for a in asset_details),'failures':len(failures),'videoEmbeds':len(video_urls)},ensure_ascii=False),flush=True)
