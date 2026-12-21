"""Compile captured Wiki Trivio into independent, static article fragments.
Source geometry and typography are retained; all Tilda scripts and DOM hooks
are replaced with our article renderer, navigation, galleries and dialogs.
"""
from bs4 import BeautifulSoup, Comment
from pathlib import Path
import json, re, hashlib, html

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public'
OUT.mkdir(exist_ok=True)
ASSETS = {}
if (ROOT/'source/assets.json').exists():
    ASSETS = json.loads((ROOT/'source/assets.json').read_text())
    if isinstance(ASSETS, list): ASSETS = {a['url']:a.get('local',a.get('path')) for a in ASSETS}


def local(url):
    v = ASSETS.get(url)
    if isinstance(v,dict): v = v.get('local',v.get('path',v.get('file')))
    return v or url


def replace_assets(text):
    for u in sorted(ASSETS,key=len,reverse=True):
        text = text.replace(u,local(u))
    return text


def rename(text):
    pairs = [
        ('t396__elem-flex','flow-item'),('t396__group-flex','flow-group'),
        ('t396__elem--anim-hidden','ignore-animation'),
        ('t396__artboard','canvas'),('t396__carrier','carrier'),('t396__filter','filter'),
        ('t396__elem','element'),('t396__group','group'),
        ('tn-atom__button-content','button-content'),('tn-atom__button-text','button-text'),
        ('tn-atom__button-border','button-border'),('tn-atom__img','asset-image'),
        ('tn-atom__html','embed-content'),('tn-atom','atom'),('tn-molecule','surface'),
        ('tn-elem','element'),('tn-group','group'),
    ]
    for a,b in pairs: text = text.replace(a,b)
    text = re.sub(r'#molecule-(\d+)',r'.s\1',text)
    text = re.sub(r'\[data-group-id=[\"\x27](\d+)[\"\x27]\]',r'.g\1',text)
    text = re.sub(r'\[data-elem-id=[\"\x27](\d+)[\"\x27]\]',r'.e\1',text)
    text = re.sub(r'#rec(\d+)',r'#r\1',text)
    text = text.replace('--t396-', '--article-')
    return replace_assets(text)


def field(node, key, bp=None, group=False):
    prefix='data-group-' if group else 'data-field-'
    # Tilda stores some group responsive modes without the -value suffix.
    val=node.get(prefix+key+'-value',node.get(prefix+key))
    for b in [1200,960,640,480,320]:
        if bp is None: break
        if b>=bp:
            val=node.get(prefix+key+f'-res-{b}-value',node.get(prefix+key+f'-res-{b}',val))
    return val


def num(v, default=0):
    try:return float(v)
    except (ValueError,TypeError):return default


def positional_css(record):
    rules=[]
    for bp,media in [(None,None),(1200,1799),(960,1199),(640,959),(480,639),(320,479)]:
        css=[]
        for n in record.select('[data-group-id], [data-elem-id]'):
            group=n.has_attr('data-group-id')
            id=n.get('data-group-id',n.get('data-elem-id'))
            sel=f'#r{record["id"][3:]} .'+('g' if group else 'e')+id
            styles=[]
            hm=field(n,'heightmode',bp,group)
            wm=field(n,'widthmode',bp,group)
            if hm=='hug': styles.append('height:auto!important')
            if hm=='fill': styles.extend(['align-self:stretch','height:auto!important'])
            if wm=='fill': styles.extend(['width:100%!important','min-width:0','flex-shrink:1'])
            if wm=='hug':styles.extend(['width:fit-content!important','flex-shrink:0'])
            if wm=='fixed' and 'fluid-content' not in n.get('class',[]):
                w=field(n,'width',bp,group)
                unit=field(n,'widthunits',bp,group) or 'px'
                if w:styles.extend([f'width:{w}{unit}!important','flex-shrink:0'])
            if group:
                flex=field(n,'flex',bp,True)
                if flex=='auto':styles.append('height:auto!important' if hm=='hug' else '')
            parent=n.find_parent(attrs={'data-group-id':True})
            if parent and 't396__elem-flex' not in n.get('class',[]):
                # Non-flex overlays use document coordinates in the published source.
                for axis in ['left','top']:
                    v=field(n,axis,bp,group)
                    p=field(parent,axis,bp,True)
                    if v is not None and p is not None:
                        styles.append(f'{axis}:{num(v)-num(p):g}px!important')
            if styles:css.append(sel+'{'+ ';'.join(filter(None,styles))+'}')
        block='\n'.join(css)
        rules.append('@media(max-width:'+str(media)+'px){'+block+'}' if media else block)
    return '\n'.join(rules)


def clean_markup(node):
    for e in list(node.find_all(['script','style'])):e.decompose()
    for c in node.find_all(string=lambda x:isinstance(x,Comment)):c.extract()
    for e in [node,*node.find_all(True)]:
        cls=e.get('class',[])
        classes=[]
        if 'tn-group' in cls:
            classes+=['group','g'+e['data-group-id']]
            if e.get('data-group-flex')=='auto': classes+=['flow-group']
        if 'tn-elem' in cls:
            classes+=['element','e'+e['data-elem-id'],'type-'+e.get('data-elem-type','shape')]
        if 'tn-molecule' in cls:classes+=['surface','s'+e.get('id','').replace('molecule-','')]
        if 'tn-atom' in cls:classes+=['atom']
        if 'tn-atom__img' in cls:classes+=['asset-image']
        if 'tn-atom__html' in cls:classes+=['embed-content']
        if 't396__elem-flex' in cls:classes+=['flow-item']
        for c in cls:
            if not c.startswith(('t396','tn-','t-','t1093')) and c not in classes:classes.append(c)
        if 'fluid-content' in cls:classes.append('article-flow')
        if e.has_attr('data-original'):
            u=local(e['data-original'])
            if e.name=='img':e['src']=u;e['loading']='lazy';e['decoding']='async'
            else:e['style']=f"background-image:url('{u}')"
        for attr in ['src','poster','href']:
            if e.has_attr(attr):
                e[attr]=local(e[attr])
                if attr=='href' and e[attr].startswith(('https://wiki.trivio.ru','http://wiki.trivio.ru')):
                    e[attr]=re.sub(r'https?://wiki.trivio.ru','',e[attr]) or '/'
        keep={'href','src','alt','title','style','role','aria-label','target','rel','loading','decoding','viewBox','viewbox','xmlns','fill','d','width','height','stroke','stroke-width','stroke-linecap','stroke-linejoin','focusable','points','cx','cy','r','x','y','x1','y1','x2','y2','rx','ry','pathLength','preserveAspectRatio','data-gallery','data-slides','data-action','data-popup','type','tabindex','aria-hidden','aria-roledescription'}
        for k in list(e.attrs):
            if k not in keep:e.attrs.pop(k,None)
        if classes:e['class']=list(dict.fromkeys(classes))
        if e.name=='img' and not e.get('alt'):e['alt']=''
    return str(node)


def media_of(record):
    if not record:return []
    result=[]
    for n in record.select('[data-original],img[src],[data-mp4video],iframe[src],[data-video-id]'):
        u=n.get('data-mp4video',n.get('data-original',n.get('src')))
        if not u and n.get('data-video-id'):
            host=n.get('data-video-type','youtube')
            u=('https://www.youtube.com/embed/' if host=='youtube' else 'https://player.vimeo.com/video/')+n['data-video-id']
        if u and not u.startswith('data:'):
            item={'type':'video' if n.has_attr('data-mp4video') else ('iframe' if n.name=='iframe' or n.has_attr('data-video-id') else 'image'),'src':local(u)}
            if item not in result:result.append(item)
    return result


def build_page(path):
    soup=BeautifulSoup(path.read_text(),'html.parser')
    title=soup.title.get_text() if soup.title else path.stem
    allr=soup.select_one('#allrecords')
    if not allr:return None
    popups={}
    hidden=set()
    for p in soup.select('.t-popup[data-popup-rec-ids]'):
        ids=p['data-popup-rec-ids'].split(',')
        hidden.update(ids)
        images=[item for id in ids for item in media_of(soup.find(id=id)) if item['type']=='image']
        if images:popups[p.get('data-tooltip-hook')]=images
    # Slick slides were standalone records in the source; retain their exact order.
    slider_sets=[]
    for script in soup.select('script'):
        for m in re.finditer(r'let\s+zero\d+\s*=\s*\[([^\]]+)\]',script.text):
            ids=re.findall(r'#(rec\d+)',m[1]);hidden.update(ids);slider_sets.append(ids)
    fragments=[];styles=[];source_text=[];slider_index=0
    for rec in allr.find_all('div',class_='r',recursive=False):
        if rec.get('id') in hidden or rec.get('data-record-type')!='396':continue
        art=rec.select_one('.t396__artboard')
        if not art:continue
        # Video is no longer part of the wiki. Remove the whole header control,
        # including its label/icon group, rather than leaving an empty slot.
        for link in list(art.select('a[href^="#video-"]')):
            candidates=[p for p in link.parents if 'tn-group' in p.get('class',[]) and p.get_text(' ',strip=True)=='Видео']
            (candidates[-1] if candidates else link).decompose()
        # Ignore hidden slider media-only records already covered by galleries.
        css='\n'.join(st.text for st in rec.find_all('style',recursive=False))
        styles.extend([rename(css),positional_css(rec)])
        for embed in art.select('[data-elem-type="html"]'):
            atom=embed.select_one('.tn-atom')
            if not atom:continue
            if embed.select_one('.slider-wrapper'):
                ids=slider_sets[slider_index] if slider_index<len(slider_sets) else []
                slider_index+=1
                popup_links=dict(re.findall(r"['\"](rec\d+)['\"]\s*:\s*['\"](#[^'\"]+)['\"]",str(embed)))
                slides=[]
                for id in ids:
                    media=media_of(soup.find(id=id))
                    if media:
                        slide=dict(media[0])
                        if popup_links.get(id) in popups:
                            slide['popup']=popups[popup_links[id]]
                        slides.append(slide)
                atom.clear()
                g=soup.new_tag('div',attrs={'class':'gallery','data-gallery':str(slider_index-1),'data-slides':json.dumps(slides,ensure_ascii=False)})
                if slides:
                    image=soup.new_tag('img',src=slides[0]['src'],alt='Скриншот платформы Trivio',loading='lazy')
                    g.append(image)
                atom.append(g)
            else:
                # Preserve actual custom HTML, remove all executable scripts below.
                for iframe in atom.select('iframe'):iframe['loading']='lazy'
        # External slider controls retain their original visual placement.
        for e in art.find_all(class_=lambda c: c and re.fullmatch(r'v-(next|prev)\d*',c)):
            e['data-action']='next-slide' if any('next' in c for c in e.get('class',[])) else 'prev-slide'
            e['role']='button';e['tabindex']='0';e['aria-label']='Следующий скриншот' if e['data-action']=='next-slide' else 'Предыдущий скриншот'
            direction='right' if e['data-action']=='next-slide' else 'left'
            icon=BeautifulSoup((OUT/'icons'/f'chevron-{direction}.svg').read_text(),'html.parser').svg
            icon['class']=['slider-chevron','lucide',f'lucide-chevron-{direction}']
            icon['aria-hidden']='true';icon['focusable']='false'
            e.clear();e.append(icon)
        for gallery in art.select('.gallery'):
            panel=gallery.find_parent(class_='tn-group')
            if panel:panel['class']=panel.get('class',[])+['gallery-panel']
        text_nodes=art.select('[data-elem-type="text"] .tn-atom')
        for atom in text_nodes:
            copy=atom.get_text(' ',strip=True)
            is_title=copy==title
            if is_title:
                # Let the title wrap at the current viewport instead of keeping
                # the source editor's manual line break at every screen size.
                for br in atom.find_all('br'):br.replace_with(' ')
            numbered=bool(atom.find('br') and re.search(r'(?:^|\n)\s*\d+[.)]',atom.get_text('\n',strip=True)))
            short=len(copy)<=280 and not atom.find(['ul','ol','table']) and not numbered
            atom['class']=atom.get('class',[])+['copy-balanced' if short else 'copy-prose']
        source_text.extend([e.get_text(' ',strip=True) for e in text_nodes])
        groups=art.find_all(['div','a'],class_='tn-group',recursive=False)
        if not groups:
            groups=[x for x in art.find_all(recursive=False) if x.get('data-elem-type')]
        section='<section class="article-record" id="r'+rec['id'][3:]+'">'+''.join(clean_markup(g) for g in groups)+'</section>'
        fragments.append(section)
    return {'title':title,'html':'\n'.join(fragments),'css':'\n'.join(styles),'popups':popups,'text':source_text,'source':path.name}


def main():
    assets_path=ROOT/'source/assets.json'
    pages={}
    for path in sorted((ROOT/'source/pages').glob('*.html')):
        page=build_page(path)
        if page:
            key=path.stem.lower()
            if key in ['index','root','home']:key=''
            pages['/'+key]=page
    # Manifest filenames may hash pathnames; importer can remap them from crawl manifest.
    manifest_path=ROOT/'source/manifest.json'
    if manifest_path.exists():
        mf=json.loads(manifest_path.read_text())
        rows=mf.get('pages',[]) if isinstance(mf,dict) else mf
        if isinstance(rows,dict):rows=list(rows.values())
        mapped={}
        for row in rows:
            f=row.get('file',row.get('source_file',row.get('local')))
            route=row.get('path',row.get('pathname'))
            if not route and row.get('url'):
                from urllib.parse import urlparse
                route=urlparse(row['url']).path
            if f and route:
                stem=Path(f).stem.lower();key='/'+('' if stem in ['index','root','home'] else stem)
                if key in pages:mapped[route.lower().rstrip('/') or '/']=pages[key]
        if mapped:pages=mapped
    # Keep every section in the reading sequence, including the booking overview
    # which the source's next-section link accidentally bypassed.
    if '/additional-services' in pages:
        page=pages['/additional-services']
        page['html']=page['html'].replace('href="/travel-plan"','href="/book-all-services"').replace('Следующий раздел «Travel Plan»','Следующий раздел «Оформить все услуги»')
        page['text']=[t.replace('Следующий раздел «Travel Plan»','Следующий раздел «Оформить все услуги»') for t in page['text']]
    if '/wiki' in pages and '/' in pages:pages['/wiki']=pages['/']
    (OUT/'content.json').write_text(json.dumps(pages,ensure_ascii=False))
    # Header panel links/text and brand SVG are authoritative.
    src=next((ROOT/'source/pages').glob('*.html'))
    soup=BeautifulSoup(src.read_text(),'html.parser')
    menu=[]
    for nav in soup.select('.twh__nav[data-panel]'):
        entries=[]
        for e in nav.find_all(['a','button'],recursive=False):
            entries.append({'label':e.get_text(' ',strip=True).rstrip('›‹').strip(),'href':e.get('href'),'open':e.get('data-open'),'back':e.has_attr('data-back')})
        menu.append({'id':nav['data-panel'],'label':nav.get('aria-label'),'items':entries})
    logo=soup.select_one('.twh__logo svg')
    (OUT/'navigation.json').write_text(json.dumps({'panels':menu,'logo':str(logo) if logo else ''},ensure_ascii=False))
    font_css=[]
    for p in (ROOT/'source/styles').glob('*'):
        txt=p.read_text(errors='replace')
        for m in re.finditer(r'@font-face\s*\{[^}]+\}',txt):
            if 'neoris' in m[0].lower():font_css.append(replace_assets(m[0]))
    # Explicit upright faces avoid browser-specific interpretation of the
    # original variable font's nonstandard positive slant axis.
    (OUT/'fonts.css').write_text('\n'.join(
        f"@font-face{{font-family:'TT_Neoris';src:url('/assets/tt-neoris-{w}-normal.woff2') format('woff2');font-weight:{w};font-style:normal;font-display:swap;}}"
        for w in [400,500,600]
    ))
    (ROOT/'docs/research/content-audit.json').write_text(json.dumps({k:{'title':v['title'],'textNodes':len(v['text']),'popups':len(v['popups']),'source':v['source']} for k,v in pages.items()},ensure_ascii=False,indent=2))
    print(f'Built {len(pages)} routes, {sum(len(v["text"]) for v in pages.values())} text blocks, {sum(len(v["popups"]) for v in pages.values())} dialogs. Fonts: {len(font_css)}')

if __name__=='__main__':main()
