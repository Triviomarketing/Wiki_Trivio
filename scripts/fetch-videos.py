#!/usr/bin/env python3
"""Capture Wiki videos through Boomstream's original CDN using its signed redirect path.

Some origin media hosts cannot be reached from this network. The original, HTTPS
CDN supports the exact /vod path returned by the balancer, without credentials or
configuration changes. All redirects and content are validated before saving.
"""
from __future__ import annotations
import concurrent.futures as cf
import hashlib
import json
from pathlib import Path
import re
import threading
from urllib.parse import urljoin,urlsplit,urlunsplit,unquote
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

ROOT=Path(__file__).resolve().parents[1]
MANIFEST=ROOT/'source/manifest.json';MAP=ROOT/'source/assets.json'
local=threading.local()
def session():
    if not hasattr(local,'session'):
        s=requests.Session()
        s.mount('https://',HTTPAdapter(max_retries=Retry(total=2,backoff_factor=.5,status_forcelist=[429,500,502,503,504])))
        local.session=s
    return local.session

def name(url):
    tail=re.sub(r'[^A-Za-z0-9._-]+','_',unquote(urlsplit(url).path.rsplit('/',1)[-1]))[-110:]
    return hashlib.sha256(url.encode()).hexdigest()[:14]+'-'+tail

def fetch(url):
    relative='/assets/'+name(url);dest=ROOT/'public'/relative.lstrip('/')
    try:
        if dest.exists() and dest.stat().st_size>1000:
            with dest.open('rb') as f:header=f.read(32)
            if b'ftyp' in header:return {'url':url,'path':relative,'bytes':dest.stat().st_size,'cached':True}
        parsed=urlsplit(url)
        if parsed.scheme!='https' or parsed.netloc!='cdnv.boomstream.com':raise ValueError('Unexpected video origin')
        r=session().get(url,allow_redirects=False,timeout=(8,20));r.raise_for_status()
        if r.status_code not in (301,302,307,308):raise ValueError('Expected signed redirect')
        origin=urlsplit(urljoin(url,r.headers['Location']))
        if origin.scheme!='https' or not origin.netloc.endswith('.boomstream.com') or not origin.path.startswith('/vod/'):
            raise ValueError('Unexpected media redirect')
        cdn_url=urlunsplit(('https',parsed.netloc,origin.path,origin.query,''))
        with session().get(cdn_url,stream=True,timeout=(8,60)) as media:
            media.raise_for_status()
            if 'video/mp4' not in media.headers.get('Content-Type',''):raise ValueError('Expected MP4 response')
            expected=int(media.headers.get('Content-Length',0));total=0;temporary=dest.with_suffix(dest.suffix+'.part')
            try:
                with temporary.open('wb') as out:
                    for chunk in media.iter_content(256*1024):
                        if chunk:out.write(chunk);total+=len(chunk)
                with temporary.open('rb') as f:header=f.read(32)
                if b'ftyp' not in header:raise ValueError('Invalid MP4 file signature')
                if expected and total!=expected:raise ValueError(f'Truncated MP4: {total}/{expected}')
                temporary.replace(dest)
            finally:
                if temporary.exists():temporary.unlink()
        print('VIDEO',parsed.path.rsplit('/',1)[-1],total,flush=True)
        return {'url':url,'path':relative,'bytes':total,'cdnPath':origin.path,'contentType':'video/mp4'}
    except Exception as e:
        print('VIDEO FAILED',url.rsplit('/',1)[-1],getattr(getattr(e,'response',None),'status_code',None) or type(e).__name__,flush=True)
        return {'url':url,'error':str(e)}

manifest=json.loads(MANIFEST.read_text());urls=set(manifest.get('videoAssets',[]))
for f in (ROOT/'source/pages').glob('*.html'):
    urls.update(re.findall(r'https://cdnv\.boomstream\.com/balancer/[A-Za-z0-9_-]+\.mp4',f.read_text()))
with cf.ThreadPoolExecutor(max_workers=6) as pool:results=list(pool.map(fetch,sorted(urls)))
# Preserve mappings added by the renderer/capture pipeline while downloads ran.
asset_map=json.loads(MAP.read_text())
for item in results:
    if item.get('path'):asset_map[item['url']]=item['path']
MAP.write_text(json.dumps(asset_map,ensure_ascii=False,indent=2))
print(json.dumps({'videos':len(urls),'downloaded':sum(bool(x.get('path')) for x in results),'bytes':sum(x.get('bytes',0) for x in results),'failed':sum(bool(x.get('error')) for x in results)},ensure_ascii=False),flush=True)
