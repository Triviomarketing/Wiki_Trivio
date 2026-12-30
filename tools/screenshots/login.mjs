import { chromium } from 'playwright';

const START_URL = process.env.PLATFORM_URL || process.argv[2];
if (!START_URL) {
  console.error('Укажите адрес платформы:\n  node login.mjs https://app.your-platform.com');
  process.exit(1);
}

const browser = await chromium.launch({ headless: false });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

await page.goto(START_URL);

console.log('');
console.log('1) Войдите в аккаунт в открывшемся окне браузера (включая 2FA, если есть).');
console.log('2) Когда загрузится главная страница платформы, вернитесь сюда и нажмите Enter.');
await new Promise((resolve) => process.stdin.once('data', resolve));

await context.storageState({ path: 'auth.json' });
await browser.close();
console.log('Сессия сохранена в tools/screenshots/auth.json');
process.exit(0);
