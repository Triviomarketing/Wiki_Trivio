import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { attachDemoMock } from './demo-mock.mjs';
import { TEXT_REPLACEMENTS } from './demo-data.mjs';
import { attachPiiApiInterceptor, sanitizeDomPii, hideScrollbars, loadCustomPiiRules } from './pii.mjs';
import { FLOWS, UNAVAILABLE_ARTICLES } from './flows/index.mjs';
import { waitForPageReady, waitForNoSkeletons, waitForNoErrorToasts, waitForAllImagesLoaded, hideFloatingShareBadge, closeDialogs, switchTripMode } from './flows/helpers.mjs';

const DEFAULT_BASE_URL = 'https://front.cloud.trivio.ru';
const START_URL = process.env.PLATFORM_URL?.replace(/\/+$/, '') || DEFAULT_BASE_URL;
const APPLY_TO_WIKI = process.argv.includes('--apply');
const LIST_ONLY = process.argv.includes('--list');
const USE_MAP_ONLY = process.argv.includes('--from-map');
const AUTO_LOGIN = process.argv.includes('--auto-login');
const HEADLESS = process.argv.includes('--headless');
const RESUME = process.argv.includes('--resume') || process.argv.includes('--skip-existing');
const USE_REAL_DATA = process.argv.includes('--real') || process.env.DEMO_DATA === '0';
const ENABLE_PII = process.argv.includes('--pii');
const SAVE_AUTH = process.argv.includes('--save-auth');
const AUTH_FILE = 'auth.json';
const FILTER_ARG = process.argv.find((a) => a.startsWith('--only='))?.slice(7) || '';
const FILTER_PREFIXES = FILTER_ARG ? FILTER_ARG.split(',').map((s) => s.trim()).filter(Boolean) : [];

// Десктопный viewport 1920x1080 (16:9) при scale=2 -> 2560x1440 (2K, 16:9) WebP
const VIEWPORT = {
  width: Number(process.env.CAPTURE_WIDTH || 1920),
  height: Number(process.env.CAPTURE_HEIGHT || 1080),
};
const SCALE = 2;

const catalogByArticle = new Map();
if (fs.existsSync('catalog.json')) {
  const catalog = JSON.parse(fs.readFileSync('catalog.json', 'utf8'));
  for (const p of catalog.pages || []) {
    for (const s of p.shots || []) {
      catalogByArticle.set(s.article, s);
    }
  }
}

const shotsMap = fs.existsSync('shots-map.json')
  ? JSON.parse(fs.readFileSync('shots-map.json', 'utf8'))
  : {};

if (LIST_ONLY) {
  console.log(`\nWiki Trivio — автоматизировано в flows/: ${FLOWS.length} артикулов`);
  console.log(`Ручные записи в shots-map.json: ${Object.keys(shotsMap).length}`);
  console.log(`Вне веб-платформы / не автоматизируются: ${Object.keys(UNAVAILABLE_ARTICLES).length}\n`);
  for (const f of FLOWS) {
    console.log(`  [AUTO] ${f.article}`);
  }
  console.log('');
  for (const [art, reason] of Object.entries(UNAVAILABLE_ARTICLES)) {
    console.log(`  [SKIP] ${art} — ${reason}`);
  }
  process.exit(0);
}

const flowMap = new Map(FLOWS.map((f) => [f.article, f]));
const tasks = [];

if (!USE_MAP_ONLY) {
  for (const f of FLOWS) {
    tasks.push({ kind: 'flow', article: f.article, preAuth: Boolean(f.preAuth), flow: f });
  }
}
for (const [article, rec] of Object.entries(shotsMap)) {
  if (USE_MAP_ONLY || !flowMap.has(article)) {
    tasks.push({ kind: 'recorded', article, preAuth: false, rec });
  }
}

const selectedTasks = tasks.filter((t) => {
  if (RESUME) {
    if (fs.existsSync(path.join('output', `${t.article}.webp`)) || fs.existsSync(path.join('output', `${t.article}.png`))) {
      return false;
    }
  }
  if (!FILTER_PREFIXES.length) return true;
  return FILTER_PREFIXES.some(
    (pref) => t.article === pref || t.article.startsWith(`${pref}-`) || t.article.startsWith(pref)
  );
});

if (!selectedTasks.length) {
  if (RESUME) {
    console.log('Все подходящие скриншоты уже есть в output/ — доснимать нечего.');
    process.exit(0);
  }
  console.error(`Нет подходящих артикулов для фильтра "${FILTER_ARG}". Посмотреть список: node capture.mjs --list`);
  process.exit(1);
}

let sharp = null;
try {
  const mod = await import('sharp');
  sharp = mod.default;
} catch {
  console.log('Примечание: пакет sharp не установлен (npm install). Сохраняю в PNG.');
}

const OUTPUT_DIR = 'output';
fs.mkdirSync(OUTPUT_DIR, { recursive: true });
const customPiiRules = loadCustomPiiRules();
const publicAssetsDir = path.resolve('../../public/assets');

const hasSavedAuth = fs.existsSync(AUTH_FILE);
const browser = await chromium.launch({
  headless: HEADLESS,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
});
const context = await browser.newContext({
  viewport: VIEWPORT,
  deviceScaleFactor: SCALE,
  ...(hasSavedAuth ? { storageState: AUTH_FILE } : {}),
});

// Скрываем только общий скроллбар окна страницы
await context.addInitScript(() => {
  const style = document.createElement('style');
  style.id = '__hide-scrollbars';
  style.textContent = `
    html, body {
      scrollbar-width: none !important;
      -ms-overflow-style: none !important;
    }
    html::-webkit-scrollbar, body::-webkit-scrollbar {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
});

if (!USE_REAL_DATA) {
  await attachDemoMock(context);
  console.log('[demo-mock] Включена автоподмена демо-данных (ООО «Вектор Технологий», ₽). Для реального стенда добавьте --real');
}

const piiApi = ENABLE_PII ? await attachPiiApiInterceptor(context, { enabled: false }) : { setEnabled() {} };
const page = await context.newPage();

async function scrubStagingDomLeaks(targetPage, article) {
  await targetPage
    .evaluate(({ replacements, keepShare }) => {
      const cleanStr = (s) => {
        if (!s) return s;
        let out = s;
        for (const [from, to] of replacements) {
          if (out.includes(from)) out = out.split(from).join(to);
        }
        return out;
      };
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue || !node.nodeValue.trim()) continue;
        const next = cleanStr(node.nodeValue);
        if (next !== node.nodeValue) node.nodeValue = next;
      }
      // Синхронизируем инициалы ВО -> ЗМ, ГТ -> ВА, ДЕ -> СА, если остались после подмены ФИО
      document.querySelectorAll('[class*="UserAvatar_userAvatar_"]').forEach((av) => {
        const t = (av.textContent || '').trim();
        if (t === 'ВО' || t === 'VO') av.textContent = 'ЗМ';
        else if (t === 'ГТ') av.textContent = 'ВА';
        else if (t === 'ДЕ') av.textContent = 'СА';
      });
      // Скрываем жёлтый баннер «Тестовый режим» в виджете CloudPayments
      document.querySelectorAll('div').forEach((d) => {
        const t = (d.innerText || '').trim();
        if (t.startsWith('Тестовый режим.') && t.includes('демо-стенд') && d.getBoundingClientRect().height < 140) {
          d.style.setProperty('display', 'none', 'important');
        }
      });
      // Скрываем плавающий бейдж «Поделиться» на посторонних экранах
      if (!keepShare) {
        document.querySelectorAll('button, div').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width >= 24 && r.width <= 90 && r.height >= 24 && r.height <= 90 && r.left < 90 && r.bottom > window.innerHeight - 120) {
            const hasShareSvg = el.querySelector('svg') && /\b[1-9]\d*\b/.test(el.innerText || '');
            if (hasShareSvg) el.style.setProperty('display', 'none', 'important');
          }
        });
      }
    }, { replacements: TEXT_REPLACEMENTS, keepShare: article === 'flights-03' })
    .catch(() => {});
}

async function writeProcessedImage(article, pngBuffer, note = '') {
  const outExt = sharp ? 'webp' : 'png';
  const outName = `${article}.${outExt}`;
  const outPath = path.join(OUTPUT_DIR, outName);

  if (sharp) {
    await sharp(pngBuffer).resize(2560, 1440, { fit: 'cover' }).webp({ quality: 90 }).toFile(outPath);
  } else {
    fs.writeFileSync(outPath, pngBuffer);
  }

  const cat = catalogByArticle.get(article);
  if (APPLY_TO_WIKI && cat?.filename && fs.existsSync(publicAssetsDir)) {
    const targets = [cat.filename, cat.popupFilename].filter(Boolean);
    for (const fn of new Set(targets)) {
      const dest = path.join(publicAssetsDir, fn);
      const lower = fn.toLowerCase();
      if (sharp && lower.endsWith('.webp')) {
        await sharp(pngBuffer).resize(2560, 1440, { fit: 'cover' }).webp({ quality: 90 }).toFile(dest);
      } else if (sharp && lower.endsWith('.png')) {
        await sharp(pngBuffer).resize(2560, 1440, { fit: 'cover' }).png({ compressionLevel: 8 }).toFile(dest);
      } else if (sharp && (lower.endsWith('.jpg') || lower.endsWith('.jpeg'))) {
        await sharp(pngBuffer).resize(2560, 1440, { fit: 'cover' }).jpeg({ quality: 90 }).toFile(dest);
      } else {
        fs.writeFileSync(dest, pngBuffer);
      }
    }
  }

  console.log(`  OK → output/${outName} (2560x1440, 16:9)`);
  return { article, file: outName, note, ok: true };
}

async function saveShot(article, note = '', flowResult = null) {
  if (flowResult?.restoreFrom) {
    const src = path.resolve(flowResult.restoreFrom);
    const buf = fs.readFileSync(src);
    return writeProcessedImage(article, buf, note || `restored from ${flowResult.restoreFrom}`);
  }
  if (flowResult?.customBuffer) {
    return writeProcessedImage(article, flowResult.customBuffer, note);
  }
  await waitForAllImagesLoaded(page, { timeout: 12000 });
  await waitForNoSkeletons(page, { timeout: 15000 });
  await waitForNoErrorToasts(page, { timeout: 9000 });
  await hideScrollbars(page);
  if (article !== 'flights-03') {
    await hideFloatingShareBadge(page);
  }
  await scrubStagingDomLeaks(page, article);
  if (ENABLE_PII) {
    await sanitizeDomPii(page, customPiiRules);
  }
  await page.waitForTimeout(250);

  const pngBuffer = await page.screenshot({ type: 'png', fullPage: false });
  return writeProcessedImage(article, pngBuffer, note);
}

async function replayRecordedAction(p, action, isFirstAction) {
  if (!action || action.type !== 'click') return;
  if (isFirstAction && /^(закрыть|close)$/i.test(action.aria || action.text || '')) {
    const hasModal = await p.locator('[role="dialog"], .modal, [aria-modal="true"]').first().isVisible().catch(() => false);
    if (!hasModal) return;
  }

  const candidates = [];
  if (action.testId) candidates.push(p.getByTestId(action.testId).first());
  if (action.role && action.text) candidates.push(p.getByRole(action.role, { name: action.text }).first());
  if (action.aria) candidates.push(p.getByLabel(action.aria).first());
  if (action.title) candidates.push(p.locator(`[title="${action.title.replace(/"/g, '\\"')}"]`).first());
  if (action.text && ['button', 'a'].includes(action.tag)) {
    candidates.push(p.getByRole(action.tag === 'a' ? 'link' : 'button', { name: action.text }).first());
  }
  if (action.id) candidates.push(p.locator(`#${action.id}`).first());
  if (action.cssPath) candidates.push(p.locator(action.cssPath).first());

  for (const loc of candidates) {
    try {
      await loc.waitFor({ state: 'visible', timeout: 5000 });
      await loc.scrollIntoViewIfNeeded().catch(() => {});
      await loc.click({ timeout: 5000 });
      return;
    } catch {}
  }
  console.log(`  [!] Не удалось повторить клик (${action.text || action.aria || action.cssPath || action.tag})`);
}

const results = [];
function writeReviewHtml() {
  const allFiles = fs
    .readdirSync(OUTPUT_DIR)
    .filter((f) => f.endsWith('.webp') || f.endsWith('.png'))
    .sort();
  const byArt = new Map(results.map((r) => [r.article, r]));
  const items = [];
  const seen = new Set();

  for (const f of allFiles) {
    const art = f.replace(/\.(webp|png)$/i, '');
    seen.add(art);
    const prev = byArt.get(art);
    items.push({ article: art, file: f, note: prev?.note || '', ok: true });
  }
  for (const r of results) {
    if (!r.ok && !seen.has(r.article)) items.push(r);
  }

  const okCount = items.filter((r) => r.ok).length;
  const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <title>Wiki Trivio — проверка скриншотов (${okCount}/${items.length})</title>
  <style>
    body { margin: 0; padding: 24px; background: #f8f9fb; font: 14px/1.4 -apple-system, sans-serif; color: #111827; }
    h1 { font-size: 18px; margin: 0 0 6px; }
    p { margin: 0 0 20px; color: #6b7280; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(460px, 1fr)); gap: 16px; }
    .card { background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden; }
    .card.err { border-color: #fecaca; }
    .card img { width: 100%; aspect-ratio: 16/9; object-fit: contain; background: #f3f4f6; display: block; cursor: zoom-in; }
    .meta { padding: 10px 12px; display: flex; justify-content: space-between; gap: 8px; font-family: ui-monospace, monospace; font-size: 13px; }
    .note { padding: 0 12px 10px; font-size: 12px; color: #6b7280; }
  </style>
</head>
<body>
  <h1>Wiki Trivio — проверка новых скриншотов (${okCount} / ${items.length})</h1>
  <p>Просмотрите кадры перед применением в вики (<code>npm run capture:apply</code>).</p>
  <div class="grid">
    ${items
      .map(
        (r) => `<div class="card ${r.ok ? '' : 'err'}">
      ${r.ok ? `<img src="${r.file}" alt="${r.article}" loading="lazy" />` : '<div style="padding:24px;color:#b91c1c">Ошибка съёмки</div>'}
      <div class="meta"><strong>${r.article}</strong><span>${r.file || 'ERR'}</span></div>
      ${r.note ? `<div class="note">${r.note}</div>` : ''}
    </div>`
      )
      .join('\n')}
  </div>
</body>
</html>`;
  fs.writeFileSync(path.join(OUTPUT_DIR, 'review.html'), html, 'utf8');
  return { okCount, total: items.length };
}

let interrupted = false;
process.on('SIGINT', async () => {
  if (interrupted) process.exit(130);
  interrupted = true;
  console.log('\n\nОстановка по Ctrl+C — сохраняю review.html для уже снятых скриншотов...');
  const { okCount } = writeReviewHtml();
  await browser.close().catch(() => {});
  console.log(`Сохранено в output/: ${okCount} шт. Чтобы продолжить с места остановки: npm run capture:resume`);
  process.exit(0);
});

const preAuthTasks = selectedTasks.filter((t) => t.preAuth);
const authTasks = selectedTasks.filter((t) => !t.preAuth);

// 1. Pre-auth экраны (login-02, login-03) — снимаем в чистом контексте без сессии, чтобы login-03 показал форму входа
if (preAuthTasks.length > 0) {
  const preCtx = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: SCALE });
  const prePage = await preCtx.newPage();
  for (const task of preAuthTasks) {
    console.log(`\n→ Снимаю [${task.article}] (до входа)`);
    try {
      await task.flow.run(prePage, { baseUrl: START_URL });
      await waitForNoSkeletons(prePage, { timeout: 10000 });
      await hideScrollbars(prePage);
      await prePage.waitForTimeout(250);
      const pngBuffer = await prePage.screenshot({ type: 'png', fullPage: false });
      const outExt = sharp ? 'webp' : 'png';
      const outName = `${task.article}.${outExt}`;
      const outPath = path.join(OUTPUT_DIR, outName);
      if (sharp) {
        await sharp(pngBuffer).resize(2560, 1440, { fit: 'cover' }).webp({ quality: 90 }).toFile(outPath);
      } else {
        fs.writeFileSync(outPath, pngBuffer);
      }
      const cat = catalogByArticle.get(task.article);
      if (APPLY_TO_WIKI && cat?.filename && fs.existsSync(publicAssetsDir)) {
        for (const fn of new Set([cat.filename, cat.popupFilename].filter(Boolean))) {
          const dest = path.join(publicAssetsDir, fn);
          const lower = fn.toLowerCase();
          if (sharp && lower.endsWith('.webp')) await sharp(pngBuffer).resize(2560, 1440, { fit: 'cover' }).webp({ quality: 90 }).toFile(dest);
          else if (sharp && lower.endsWith('.png')) await sharp(pngBuffer).resize(2560, 1440, { fit: 'cover' }).png({ compressionLevel: 8 }).toFile(dest);
          else if (sharp && (lower.endsWith('.jpg') || lower.endsWith('.jpeg'))) await sharp(pngBuffer).resize(2560, 1440, { fit: 'cover' }).jpeg({ quality: 90 }).toFile(dest);
          else fs.writeFileSync(dest, pngBuffer);
        }
      }
      console.log(`  OK → output/${outName} (2560x1440, 16:9)`);
      results.push({ article: task.article, file: outName, note: '', ok: true });
    } catch (err) {
      results.push({ article: task.article, file: '', note: err.message.split('\n')[0], ok: false });
      console.error(`  ОШИБКА [${task.article}]:`, err.message.split('\n')[0]);
    }
  }
  await preCtx.close();
}

// 2. Авторизация и съёмка основных экранов
if (authTasks.length > 0) {
  if (hasSavedAuth) {
    console.log(`\nИспользую сохранённую сессию из ${AUTH_FILE}...`);
    await page.goto(`${START_URL}/desktop/info`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(2500);
  }

  const needsManualLogin = !hasSavedAuth || /\/login\b|login\.trivio\.ru/i.test(page.url());
  if (needsManualLogin) {
    if (HEADLESS) {
      console.error('Сессия auth.json отсутствует или истекла. Сначала выполните: npm run login');
      await browser.close();
      process.exit(1);
    }
    console.log(`\nОткрываю страницу входа: ${START_URL}/login`);
    await page.goto(`${START_URL}/login`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
    console.log(`\nГотово к съёмке: ${authTasks.length} скриншотов.`);
    console.log('1) Войдите в аккаунт Trivio в открывшемся окне браузера.');
    if (AUTO_LOGIN) {
      await page.waitForURL((u) => !/\/login\b|login\.trivio\.ru/i.test(u.href), { timeout: 300000 });
      await page.waitForTimeout(2000);
    } else {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      await new Promise((resolve) => rl.question('2) После входа нажмите Enter > ', resolve));
      rl.close();
    }
    await context.storageState({ path: AUTH_FILE });
    console.log(`Сессия обновлена в ${AUTH_FILE}`);
  } else if (SAVE_AUTH) {
    await context.storageState({ path: AUTH_FILE });
  }

  if (ENABLE_PII) piiApi.setEnabled(true);
  const flowState = { baseUrl: START_URL };
  try {
    const activeOrigin = new URL((context.pages().at(-1) || page).url()).origin;
    if (activeOrigin.startsWith('http')) flowState.baseUrl = activeOrigin;
  } catch {}
  console.log(`Рабочий стенд: ${flowState.baseUrl} | Задач: ${authTasks.length}`);

  for (const task of authTasks) {
    console.log(`\n→ Снимаю [${task.article}]`);
    let lastErr = null;
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        await closeDialogs(page);
        if (!task.article.startsWith('vacation-mode') && flowState.tripMode === 'leisure') {
          await switchTripMode(page, 'business', flowState).catch(() => {});
        }
        if (task.kind === 'flow') {
          const flowResult = await task.flow.run(page, flowState);
          results.push(await saveShot(task.article, '', flowResult));
        } else {
          const shot = task.rec;
          await page.goto('about:blank').catch(() => {});
          await page.goto(shot.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
          await hideScrollbars(page);
          await waitForPageReady(page, { full: true });

          const clicks = (shot.actions || []).filter((a) => a.type === 'click');
          for (let i = 0; i < clicks.length; i += 1) {
            await replayRecordedAction(page, clicks[i], i === 0);
            await waitForPageReady(page, { full: false });
          }
          if (shot.scrollY || shot.scrollX) {
            await page.evaluate(({ x, y }) => window.scrollTo(x, y), { x: shot.scrollX || 0, y: shot.scrollY || 0 });
            await page.waitForTimeout(400);
          }
          results.push(await saveShot(task.article, shot.note || ''));
        }
        lastErr = null;
        break;
      } catch (err) {
        lastErr = err;
        if (attempt === 1) {
          console.log(`  ↻ Повторная попытка [${task.article}] после: ${err.message.split('\n')[0]}`);
          await waitForNoErrorToasts(page, { timeout: 4000 }).catch(() => {});
          await page.waitForTimeout(1000);
        }
      }
    }
    if (lastErr) {
      results.push({ article: task.article, file: '', note: lastErr.message.split('\n')[0], ok: false });
      console.error(`  ОШИБКА [${task.article}]:`, lastErr.message.split('\n')[0]);
    }
  }
  if (flowState.tripMode === 'leisure') {
    await switchTripMode(page, 'business', flowState).catch(() => {});
  }
}

await browser.close();

const { okCount, total } = writeReviewHtml();
console.log(`\nГотово! Успешно в output/: ${okCount} / ${total}.`);
console.log('Открыть проверку: open output/review.html');
process.exit(0);
