import { setupSmoothCorners } from './smooth-corners.js';
import { mountHomeHero } from './home-hero.js';

setupSmoothCorners();
const main = document.querySelector('main');
const sidebar = document.querySelector('.sidebar');
const navigation = document.querySelector('.navigation');
const toggle = document.querySelector('.menu-toggle');
const shade = document.querySelector('.menu-shade');
const dialog = document.querySelector('.media-dialog');
const dialogBody = document.querySelector('.dialog-body');
const progressRail=document.querySelector('.scroll-progress');
let progressFrame=0;
function updateProgress() {
  progressFrame=0;
  const maximum=Math.max(0,document.documentElement.scrollHeight-innerHeight);
  const ratio=maximum>0 ? Math.min(1,Math.max(0,scrollY/maximum)) : 0;
  progressRail.hidden=maximum<=1;
  progressRail.style.setProperty('--read-progress',String(ratio));
  progressRail.setAttribute('aria-valuenow',String(Math.round(ratio*100)));
}
function scheduleProgress() {if(!progressFrame) progressFrame=requestAnimationFrame(updateProgress);}
window.addEventListener('scroll',scheduleProgress,{passive:true});
window.addEventListener('resize',()=>{scheduleProgress();if(dialog.open&&!mediaPopupAllowed())closeMedia();},{passive:true});
new ResizeObserver(scheduleProgress).observe(document.body);
function seekProgress(event) {
  const box=progressRail.getBoundingClientRect();
  const ratio=Math.min(1,Math.max(0,(event.clientY-box.top)/box.height));
  window.scrollTo({top:ratio*Math.max(0,document.documentElement.scrollHeight-innerHeight),behavior:'instant'});
}
let seeking=false;
progressRail.addEventListener('pointerdown',event=>{
  if(event.button!==0)return;
  seeking=true;progressRail.setPointerCapture(event.pointerId);seekProgress(event);
});
progressRail.addEventListener('pointermove',event=>{if(seeking)seekProgress(event);});
progressRail.addEventListener('pointerup',()=>{seeking=false;});
progressRail.addEventListener('pointercancel',()=>{seeking=false;});
progressRail.addEventListener('keydown',event=>{
  const maximum=Math.max(0,document.documentElement.scrollHeight-innerHeight);
  const positions={ArrowDown:scrollY+40,ArrowUp:scrollY-40,PageDown:scrollY+innerHeight*.9,PageUp:scrollY-innerHeight*.9,Home:0,End:maximum};
  if(Object.hasOwn(positions,event.key)){event.preventDefault();window.scrollTo({top:positions[event.key],behavior:'instant'});}
});
let pages, menus, current, pageStyle, panel = 'main', lastFocus;
let heroCleanup;
const BASE = (document.querySelector('meta[name="app-base"]')?.content || '/').replace(/\/?$/, '/');
const BASE_PREFIX = BASE === '/' ? '' : BASE.slice(0, -1);
const withBase = value => (
  BASE_PREFIX && typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') && value !== BASE_PREFIX && !value.startsWith(BASE)
    ? BASE_PREFIX + value
    : value
);
const stripBase = pathname => (
  BASE_PREFIX && (pathname === BASE_PREFIX || pathname.startsWith(BASE))
    ? pathname.slice(BASE_PREFIX.length) || '/'
    : pathname
);
const toUrl = dest => (BASE_PREFIX + dest) || '/';
const rewriteMarkup = html => (
  BASE_PREFIX
    ? html
        .replace(/((?:href|src)=["'])\/(?!\/)/g, `$1${BASE_PREFIX}/`)
        .replace(/(url\(["']?)\/(?!\/)/g, `$1${BASE_PREFIX}/`)
    : html
);
const rewriteCss = css => (
  BASE_PREFIX ? css.replace(/(url\(["']?)\/(?!\/)/g, `$1${BASE_PREFIX}/`) : css
);
const aliases = { '/wiki':'/', '/main':'/' };
const route = path => aliases[path.toLowerCase().replace(/\/$/, '') || '/'] || path.toLowerCase().replace(/\/$/, '') || '/';

function closeMenu() {
  sidebar.classList.remove('open'); shade.classList.remove('open'); shade.hidden = true;
  toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Открыть меню');
}
function showPanel(id, focus = false) {
  panel = menus.panels.some(p => p.id === id) ? id : 'main';
  const data = menus.panels.find(p => p.id === panel);
  navigation.replaceChildren();
  const nav = document.createElement('nav'); nav.className = 'nav-panel'; nav.setAttribute('aria-label', data.label);
  for (const item of data.items) {
    const el = document.createElement(item.href ? 'a' : 'button');
    el.className = 'nav-row' + (item.back ? ' nav-back' : '');
    if (item.href) {
      el.href = withBase(item.href);
      if (route(stripBase(new URL(el.href, location.origin).pathname)) === current) el.setAttribute('aria-current', 'page');
    } else {
      el.type = 'button';
      el.addEventListener('click', () => showPanel(item.back ? 'main' : item.open, true));
      if (item.open) el.setAttribute('aria-expanded', 'false');
    }
    const text = document.createElement('span'); text.textContent = item.label; el.append(text);
    if (item.open || item.back) { const icon = document.createElement('span'); icon.className = 'nav-chevron'; icon.setAttribute('aria-hidden', 'true'); icon.textContent = item.back ? '‹' : '›'; el.append(icon); }
    nav.append(el);
  }
  navigation.append(nav);
  if (focus) nav.querySelector('button,a')?.focus();
}
function panelFor(path) {
  return menus.panels.find(p => p.id !== 'main' && p.items.some(i => i.href && route(i.href) === path))?.id || 'main';
}
const mediaPopupAllowed = () => matchMedia('(min-width: 960px)').matches;
function showMedia(items) {
  if (!mediaPopupAllowed()) return;
  const images=items?.filter(item=>item.type==='image');
  if (!images?.length) return;
  lastFocus = document.activeElement;
  dialogBody.replaceChildren();
  for (const item of images) {
    const el = document.createElement('img');
    el.src = withBase(item.src);
    el.alt = 'Скриншот платформы Trivio';
    dialogBody.append(el);
  }
  if (!dialog.open) dialog.showModal();
  dialog.focus();
}
function closeMedia() { dialog.close(); dialogBody.replaceChildren(); lastFocus?.focus(); }
dialog.addEventListener('click', e => { if (!e.target.closest('.dialog-body img')) closeMedia(); });
dialog.addEventListener('cancel', e => {e.preventDefault();closeMedia();});

function stepGallery(gallery, delta) {
  if (!gallery) return;
  const slides = JSON.parse(gallery.dataset.slides || '[]');
  if (!slides.length) return;
  gallery.dataset.index = String(((Number(gallery.dataset.index) || 0) + delta + slides.length) % slides.length);
  const i = Number(gallery.dataset.index);
  gallery.querySelector('img').src = withBase(slides[i].src);
  gallery.querySelector('.gallery-counter').textContent = `${i + 1} | ${slides.length}`;
  gallery.setAttribute('aria-label', `Скриншот ${i + 1} из ${slides.length}. Открыть изображение`);
}
function setupArticle() {
  const hero=current==='/' ? main.querySelector('.stretch-middle') : null;
  if(hero) {
    heroCleanup = mountHomeHero(hero, withBase);
  }
  const title = [...main.querySelectorAll('.type-text .atom')].find(e => e.textContent.trim() === pages[current].title);
  if (title) { title.setAttribute('role','heading'); title.setAttribute('aria-level','1'); }
  main.querySelectorAll('.gallery').forEach(g => {
    const slides = JSON.parse(g.dataset.slides || '[]');
    g.dataset.index = '0'; g.tabIndex = 0; g.setAttribute('role','button');
    const controls = document.createElement('div');
    controls.className = 'gallery-controls';
    controls.addEventListener('click', e => e.stopPropagation());
    controls.addEventListener('keydown', e => e.stopPropagation());
    const panel = g.closest('.gallery-panel');
    const oldControlsGroup = panel?.querySelector('.group:has([data-action])');
    if (oldControlsGroup) {
      const prev = oldControlsGroup.querySelector('[data-action="prev-slide"]');
      const next = oldControlsGroup.querySelector('[data-action="next-slide"]');
      if (prev) controls.append(prev);
      if (next) controls.append(next);
      oldControlsGroup.remove();
    }
    const counter = document.createElement('span');
    counter.className = 'gallery-counter';
    counter.setAttribute('aria-hidden','true');
    controls.append(counter);
    g.append(controls);
    stepGallery(g,0);
    g.addEventListener('click', () => {
      const slide = slides[Number(g.dataset.index) || 0];
      if(slide) showMedia(slide.popup || [slide]);
    });
    g.addEventListener('keydown', e => {if (e.key === 'Enter' || e.key === ' ') {e.preventDefault();g.click();}});
  });
  main.querySelectorAll('[data-action]').forEach(control => {
    const run = () => {
      const g = control.closest('.gallery') || control.closest('.gallery-panel')?.querySelector('.gallery') || main.querySelector('.gallery');
      stepGallery(g,control.dataset.action === 'next-slide' ? 1 : -1);
    };
    control.addEventListener('click', e => { e.stopPropagation(); run(); });
    control.addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();run();} });
  });
  // Every original image popup remains reachable with a keyboard.
  main.querySelectorAll('a[href^="#"]').forEach(a => {
    if (pages[current].popups[a.getAttribute('href')]) {
      if(!a.textContent.trim()) a.setAttribute('aria-label', 'Увеличить скриншот');
    }
  });
}
function render(path, {push=false, focus=false} = {}) {
  const parsed = new URL(path, location.origin);
  const dest = route(stripBase(parsed.pathname));
  heroCleanup?.(); heroCleanup=undefined;
  current = dest;
  document.body.classList.toggle('home-page',dest==='/');
  if (push) history.pushState({},'',toUrl(dest)+parsed.hash);
  closeMenu();
  if (!pages[dest]) {
    main.innerHTML = `<div class="error-state"><h1>Раздел не найден</h1><p>Выберите нужный раздел в меню.</p><a href="${toUrl('/')}">На главную</a></div>`;
    showPanel('main');return;
  }
  const page = pages[dest];
  if (dialog.open) closeMedia();
  pageStyle?.remove();
  pageStyle = document.createElement('style'); pageStyle.dataset.articleStyle = ''; pageStyle.textContent = rewriteCss(page.css); document.head.append(pageStyle);
  main.innerHTML = rewriteMarkup(page.html);
  document.title = `${page.title} — Wiki Trivio`;
  showPanel(panelFor(dest)); setupArticle();
  window.scrollTo({top:0,behavior:'instant'});
  scheduleProgress();
  if (focus) main.focus({preventScroll:true});
  if (parsed.hash || location.hash) handleHash(parsed.hash || location.hash);
}
function handleHash(hash) {
  if(hash === '#content') { main.focus({preventScroll:true}); main.scrollIntoView(); return; }
  if(hash.startsWith('#twh-')) { showPanel(hash.slice(5),true); if(matchMedia('(max-width:639px)').matches) openMenu();return; }
  if(pages[current]?.popups[hash]) { showMedia(pages[current].popups[hash]);return; }
  try { document.querySelector(hash)?.scrollIntoView(); } catch {}
}
function openMenu() { sidebar.classList.add('open');shade.hidden=false;shade.classList.add('open');toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Закрыть меню'); }
toggle.addEventListener('click', () => sidebar.classList.contains('open') ? closeMenu() : openMenu());
shade.addEventListener('click',closeMenu);
document.addEventListener('keydown', e => { if(e.key==='Escape') closeMenu(); });
document.addEventListener('click', e => {
  const a=e.target.closest('a[href]');
  if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
  const url = new URL(a.href,location.href);
  if (url.origin !== location.origin) return;
  if (a.getAttribute('href').startsWith('#')) { e.preventDefault();handleHash(url.hash);return; }
  if (pages[route(stripBase(url.pathname))]) {e.preventDefault();render(url.pathname+url.hash,{push:true,focus:true});}
});
window.addEventListener('popstate',()=>render(location.pathname,{focus:true}));
try {
  const responses = await Promise.all([fetch(withBase('/content.json')),fetch(withBase('/navigation.json'))]);
  if (responses.some(r=>!r.ok)) throw new Error('Не удалось загрузить материалы');
  [pages,menus] = await Promise.all(responses.map(r=>r.json()));
  document.querySelector('.brand').innerHTML = menus.logo;
  document.querySelector('.mobile-logo').innerHTML = menus.logo;
  render(location.pathname);
} catch(error) {
  main.innerHTML='<div class="error-state"><h1>Не удалось загрузить базу знаний</h1><p>Обновите страницу или перезапустите локальный сервер.</p></div>';
  console.error(error);
}
