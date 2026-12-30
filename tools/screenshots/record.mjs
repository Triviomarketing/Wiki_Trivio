import { chromium } from 'playwright';
import fs from 'node:fs';
import readline from 'node:readline';
import { attachDemoMock } from './demo-mock.mjs';

const args = process.argv.slice(2);
const useRealData = args.includes('--real') || process.env.DEMO_DATA === '0';
const verboseMock = args.includes('--verbose-mock') || process.env.DEMO_VERBOSE === '1';
const urlArg = args.find((a) => !a.startsWith('--'));

const START_URL = process.env.PLATFORM_URL || urlArg || 'https://front.cloud.trivio.ru/desktop/info';

if (!fs.existsSync('auth.json')) {
  console.error('Сначала выполните вход:\n  node login.mjs ' + START_URL);
  process.exit(1);
}

// Загружаем каталог, чтобы подсказывать имена файлов по артикулам
const catalogByArticle = new Map();
if (fs.existsSync('catalog.json')) {
  const catalog = JSON.parse(fs.readFileSync('catalog.json', 'utf8'));
  for (const page of catalog.pages || []) {
    for (const shot of page.shots || []) {
      catalogByArticle.set(shot.article, shot);
    }
  }
}

const MAP_FILE = 'shots-map.json';
let shotsMap = {};
if (fs.existsSync(MAP_FILE)) {
  try {
    shotsMap = JSON.parse(fs.readFileSync(MAP_FILE, 'utf8'));
  } catch {
    shotsMap = {};
  }
}

function saveMap() {
  fs.writeFileSync(MAP_FILE, JSON.stringify(shotsMap, null, 2), 'utf8');
}

// Буфер действий (клики и переходы) с момента последнего сохранённого артикула
let actionsBuffer = [];

const browser = await chromium.launch({ headless: false });
const context = await browser.newContext({
  storageState: 'auth.json',
  viewport: { width: 1440, height: 900 },
});

if (!useRealData) {
  await attachDemoMock(context, { verbose: verboseMock });
  console.log('[demo-mock] Включена автоподмена демо-данных (ООО «Вектор Технологий»). Для реального стенда добавьте --real');
} else {
  console.log('[demo-mock] Отключена (--real): используются реальные данные стенда.');
}

// Экспортируем функцию, через которую браузер присылает клики (без значений полей и ПД)
await context.exposeFunction('__recordAction', (action) => {
  actionsBuffer.push({ ...action, ts: new Date().toISOString() });
  if (actionsBuffer.length > 40) {
    actionsBuffer = actionsBuffer.slice(-40);
  }
});

// Слушатель кликов на каждой странице: сохраняет ТОЛЬКО метаданные селектора (не реальные ПД)
await context.addInitScript(() => {
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim().slice(0, 60);

  const buildHint = (el) => {
    const tag = el.tagName?.toLowerCase() || '';
    const testId = el.getAttribute?.('data-testid') || el.getAttribute?.('data-test') || '';
    const role = el.getAttribute?.('role') || '';
    const aria = clean(el.getAttribute?.('aria-label'));
    const id = el.id || '';
    const name = el.getAttribute?.('name') || '';
    const placeholder = clean(el.getAttribute?.('placeholder'));
    // Текст берём только с кнопок/ссылок/вкладок/заголовков, чтобы не зацепить ПД из таблиц
    const safeTextTags = new Set(['button', 'a', 'label', 'th', 'h1', 'h2', 'h3', 'summary']);
    const safeRoles = new Set(['button', 'tab', 'menuitem', 'link', 'option', 'checkbox', 'switch']);
    const text = safeTextTags.has(tag) || safeRoles.has(role) ? clean(el.innerText || el.textContent) : '';

    return { tag, role, testId, aria, id, name, placeholder, text };
  };

  window.addEventListener(
    'click',
    (e) => {
      const target = e.target?.closest?.(
        'button, a, [role="button"], [role="tab"], [role="menuitem"], [data-testid], input, select, label'
      ) || e.target;
      if (!target || typeof window.__recordAction !== 'function') return;
      window.__recordAction({
        type: 'click',
        url: location.pathname + location.search + location.hash,
        ...buildHint(target),
      });
    },
    true
  );
});

const page = await context.newPage();
page.on('framenavigated', (frame) => {
  if (frame !== page.mainFrame()) return;
  const u = frame.url();
  if (!u.startsWith('http')) return;
  actionsBuffer.push({ type: 'goto', url: u, ts: new Date().toISOString() });
});

try {
  await page.goto(START_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
} catch (err) {
  console.warn('\n⚠️  Не удалось сразу загрузить страницу:', err.message);
  console.warn('   Обычно это происходит из-за VPN или временного таймаута стенда front.cloud.trivio.ru.');
  console.warn('   Браузер оставлен открытым: проверьте VPN/сеть и нажмите «Обновить» (Cmd+R) в окне браузера.\n');
}

console.log('');
console.log('Браузер открыт. Можно начинать работу:');
console.log('  1. Приведите экран в браузере к нужному состоянию (как на скриншоте в catalog.html).');
console.log('  2. Вернитесь в этот терминал и введите артикул (например: flights-04) + Enter.');
console.log('     Можно добавить заметку через пробел: flights-04 рамка на кнопке Найти');
console.log('');
console.log('Доп. команды:');
console.log('  reset        — очистить буфер кликов (если ходили лишним путём)');
console.log('  show         — показать текущий URL и накопленные клики');
console.log('  list         — показать уже записанные артикулы');
console.log('  del <id>     — удалить артикул из shots-map.json');
console.log('  q / quit     — завершить и закрыть браузер');
console.log('');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: 'Артикул > ',
});

rl.prompt();

rl.on('line', async (raw) => {
  const line = raw.trim();
  if (!line) {
    rl.prompt();
    return;
  }

  if (line === 'q' || line === 'quit' || line === 'exit') {
    rl.close();
    await browser.close();
    console.log(`Сохранено в ${MAP_FILE}: ${Object.keys(shotsMap).length} шт.`);
    process.exit(0);
  }

  if (line === 'reset') {
    actionsBuffer = [];
    console.log('Буфер кликов очищен.');
    rl.prompt();
    return;
  }

  if (line === 'list') {
    const keys = Object.keys(shotsMap).sort();
    console.log(`Записано артикулов (${keys.length}):`, keys.join(', ') || 'пока нет');
    rl.prompt();
    return;
  }

  if (line.startsWith('del ')) {
    const art = line.slice(4).trim();
    if (shotsMap[art]) {
      delete shotsMap[art];
      saveMap();
      console.log(`Удалён: ${art}`);
    } else {
      console.log(`Не найден: ${art}`);
    }
    rl.prompt();
    return;
  }

  if (line === 'show') {
    const activePage = context.pages().at(-1) || page;
    console.log('Текущий URL:', activePage.url());
    console.log(`Накоплено действий: ${actionsBuffer.length}`);
    for (const a of actionsBuffer.slice(-8)) {
      console.log('  -', a.type, a.text || a.aria || a.testId || a.url || a.tag);
    }
    rl.prompt();
    return;
  }

  // Сохранение артикула (+ опциональной заметки после первого пробела)
  const spaceIdx = line.indexOf(' ');
  const article = spaceIdx === -1 ? line : line.slice(0, spaceIdx).trim();
  const note = spaceIdx === -1 ? '' : line.slice(spaceIdx + 1).trim();

  const activePage = context.pages().at(-1) || page;
  const meta = await activePage.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"], .modal, [aria-modal="true"]');
    return {
      url: location.href,
      title: document.title,
      scrollX: Math.round(window.scrollX),
      scrollY: Math.round(window.scrollY),
      hasDialog: Boolean(dialog),
      dialogAria: dialog?.getAttribute('aria-label') || '',
      viewport: { width: window.innerWidth, height: window.innerHeight },
    };
  });

  const cat = catalogByArticle.get(article);
  shotsMap[article] = {
    article,
    note,
    targetFilename: cat?.filename || null,
    targetSrc: cat?.src || null,
    pageTitle: cat?.pageTitle || null,
    savedAt: new Date().toISOString(),
    ...meta,
    actions: actionsBuffer,
  };
  saveMap();
  actionsBuffer = [];

  const statusTag = cat ? `→ ${cat.filename}` : '(нет в catalog.json — проверьте артикул)';
  console.log(`OK [${article}] ${statusTag} | действий: ${shotsMap[article].actions.length}${note ? ' | заметка: ' + note : ''}`);
  rl.prompt();
});

rl.on('close', async () => {
  try { await browser.close(); } catch {}
});
