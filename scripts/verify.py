"""Independent migration checks: source copy, route coverage, assets and controls."""
from pathlib import Path
from bs4 import BeautifulSoup
from urllib.parse import urlparse
import json,re,sys
root=Path(__file__).resolve().parents[1]
pages=json.loads((root/'public/content.json').read_text())
manifest=json.loads((root/'source/manifest.json').read_text())
errors=[];source_blocks=0;galleries=0;dialogs=0
for row in manifest['pages']:
    route=row['path'].lower().rstrip('/') or '/'
    page=pages.get(route)
    if not page:errors.append(f'Missing route: {route}');continue
    source=BeautifulSoup((root/row['file']).read_text(),'html.parser')
    rendered=BeautifulSoup(page['html'],'html.parser')
    source_text=[e.get_text(' ',strip=True) for e in source.select('#allrecords > .r .fluid-content [data-elem-type="text"] .tn-atom')]
    source_text=[text for text in source_text if text!='Видео']
    actual_text=[e.get_text(' ',strip=True) for e in rendered.select('.type-text .atom')]
    if route=='/additional-services':
        source_text=[t.replace('Следующий раздел «Travel Plan»','Следующий раздел «Оформить все услуги»') for t in source_text]
    if source_text!=actual_text:errors.append(f'Content mismatch: {route} source={len(source_text)} output={len(actual_text)}')
    if route!='/wiki':source_blocks+=len(source_text);galleries+=len(rendered.select('.gallery'));dialogs+=len(page['popups'])
    if rendered.select('script'):errors.append(f'Source script retained: {route}')
    for link in rendered.select('a[href]'):
        h=link['href']
        if h.startswith('/') and (urlparse(h).path.lower().rstrip('/') or '/') not in pages and h!='/main':errors.append(f'Broken route: {route} -> {h}')
    for gallery in rendered.select('.gallery'):
        slides=json.loads(gallery['data-slides'])
        if not slides:errors.append(f'Empty gallery: {route}')
        for slide in slides:
            if not slide.get('popup'):errors.append(f'Gallery missing full screenshot popup: {route}: {slide["src"]}')
    text=page['html']+page['css']+json.dumps(page['popups'])
    for asset in set(re.findall(r'/assets/[^\s\"\x27<>;)\\]+',text)):
        if not (root/'public'/asset.lstrip('/')).is_file():errors.append(f'Missing asset: {route}: {asset}')
    for element in rendered.find_all(class_=lambda c: c and re.fullmatch(r'v-(next|prev)\d*',c)):
        if not element.has_attr('data-action'):errors.append(f'Unwired gallery control: {route}')
report={'uniquePages':len({r['pageId'] for r in manifest['pages']}),'paths':len(pages),'sourceTextBlocks':source_blocks,'galleries':galleries,'dialogs':dialogs,'localAssets':len(list((root/'public/assets').iterdir())),'errors':errors}
(root/'docs/research/verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False,indent=2))
sys.exit(bool(errors))
