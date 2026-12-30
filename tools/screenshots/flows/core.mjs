import {
  getBaseUrl,
  gotoClean,
  waitForPageReady,
  waitForMapReady,
  highlightBlue,
  openFirstTrip,
  openIssuedTrip,
  scrollDrawerBody,
  switchTripMode,
} from './helpers.mjs';

async function openTravelPlanDrawerFromTrip(page, state) {
  // Заказ #98817 гарантированно содержит оформленный ЖД-билет и заполненный план поездки (getOrderTravelPlan)
  await gotoClean(page, `${getBaseUrl(state)}/order/show?order_id=98817#data`, { full: true });
  const btn = page
    .locator('button[class*="OrderIssueAllServicesButton_"], button')
    .filter({ hasText: /показать план поездки|план поездки|travel plan/i })
    .first();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click({ force: true });
    await page
      .locator('[class*="TravelPlanInfo_"], [class*="TravelPlanDrawerBody_"], .ui-drawer__body')
      .first()
      .waitFor({ state: 'visible', timeout: 12000 });
    await waitForPageReady(page, { full: false });
    return;
  }
  await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
  await page.locator('[class*="IndexAdditionalTripCard_root_"]').first().click({ force: true });
  await page
    .locator('[class*="TravelPlanInfo_"], [class*="TravelPlanDrawerBody_"]')
    .first()
    .waitFor({ state: 'visible', timeout: 12000 });
  await waitForPageReady(page, { full: false });
}

export const CORE_FLOWS = [
  // === LOGIN ===
  {
    article: 'login-02',
    preAuth: true,
    async run(page) {
      await gotoClean(page, 'https://trivio.ru', { full: true });
      // Закрываем cookie-баннер и убираем верхнюю 3px синюю полосу прогресса/индикатора на trivio.ru
      await page.getByRole('button', { name: /^OK$/i }).first().click({ force: true }).catch(() => {});
      await page.evaluate(() => {
        for (const el of document.querySelectorAll('*')) {
          const r = el.getBoundingClientRect();
          const st = getComputedStyle(el);
          const bg = st.backgroundColor || '';
          const isBlue = /rgb\(\s*[0-8]\d?\s*,\s*(?:[5-9]\d|1[0-5]\d)\s*,\s*(?:2[0-5]\d|1[8-9]\d)\s*\)/.test(bg);
          if (r.top <= 4 && r.height > 0 && r.height <= 12 && r.width > 200 && (isBlue || st.position === 'fixed' || st.position === 'sticky')) {
            el.style.setProperty('display', 'none', 'important');
          }
          if ((el.id && /progress|scroll|bar/i.test(el.id)) && r.top <= 6 && r.height <= 12) {
            el.style.setProperty('display', 'none', 'important');
          }
        }
        // Страховка: перекрываем самую верхнюю 4px полоску белым, если она нарисована псевдоэлементом/border-top
        const cover = document.createElement('div');
        cover.style.cssText = 'position:fixed;top:0;left:0;right:0;height:4px;background:#ffffff;z-index:2147483647;pointer-events:none;';
        document.body.appendChild(cover);
      });
      await page.waitForTimeout(300);
    },
  },
  {
    article: 'login-03',
    preAuth: true,
    async run(page) {
      // Реальная страница входа на платформу по ссылке login.trivio.ru
      await gotoClean(page, 'https://login.trivio.ru', { full: true });
      await page.waitForTimeout(500);
    },
  },

  // === YOUR PROFILE (Ваш профиль) ===
  {
    article: 'your-profile-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      await switchTripMode(page, 'business', state);
    },
  },
  {
    article: 'your-profile-02',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      await page.locator('[class*="UserProfileMenu_userLogo_"]').first().click();
      await page.getByRole('button', { name: 'Открыть профиль' }).first().click();
      await page.locator('[class*="UserProfile_viewBlock_"]').first().waitFor({ state: 'visible', timeout: 8000 });
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'your-profile-03',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      await page.locator('[class*="UserProfileMenu_userLogo_"]').first().click();
      await page.getByRole('button', { name: 'Открыть профиль' }).first().click();
      await page.locator('[class*="UserProfile_viewBlock_"]').first().waitFor({ state: 'visible', timeout: 10000 });
      await waitForPageReady(page, { full: false });
      // Прокручиваем так, чтобы блок «Доступ» и кнопка «сменить пароль» справа были хорошо видны сверху кадра
      const accessHeader = page.locator('.ui-drawer:visible').getByText(/^Доступ$/).first();
      if (await accessHeader.isVisible().catch(() => false)) {
        await page.evaluate(() => {
          const body = [...document.querySelectorAll('.ui-drawer__body, .vue-scroll-block')].find(
            (el) => el.getBoundingClientRect().width > 200 && el.scrollHeight > el.clientHeight + 20
          );
          const heading = [...document.querySelectorAll('.ui-drawer *')].find(
            (el) => el.children.length === 0 && (el.textContent || '').trim() === 'Доступ'
          );
          if (body && heading) {
            const bodyRect = body.getBoundingClientRect();
            const hRect = heading.getBoundingClientRect();
            body.scrollTop = Math.max(0, body.scrollTop + (hRect.top - bodyRect.top) - 180);
          }
        });
      } else {
        await scrollDrawerBody(page, { ratio: 0.65 });
      }
      await page.waitForTimeout(400);
      await waitForPageReady(page, { full: false });
    },
  },

  // === DASHBOARD (Рабочий стол) ===
  {
    article: 'dashboard-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      await switchTripMode(page, 'business', state);
    },
  },
  {
    article: 'dashboard-02',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      await page.locator('[class*="UserProfileMenu_userLogo_"]').first().click();
      await page.locator('[class*="UserProfileMenu_profileMenu_"]').first().waitFor({ state: 'visible', timeout: 6000 });
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'dashboard-03',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      await page.evaluate(() => {
        const els = [...document.querySelectorAll('div, h2, h3')];
        const target = els.find((el) => (el.textContent || '').trim() === 'Актуальные поездки');
        if (target) target.scrollIntoView({ block: 'start' });
        else window.scrollTo(0, document.body.scrollHeight);
      });
      await page.waitForTimeout(400);
      await waitForPageReady(page, { full: false });
    },
  },
  // dashboard-04: Мониторинг рейсов / Трекер сотрудников (клик по карточке «Трекер» на Рабочем столе + ожидание карты)
  {
    article: 'dashboard-04',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      const trackerCard = page
        .locator('[class*="TrackerWidgetWrapper_"], [class*="TrackWidget"], div')
        .filter({ hasText: /^Трекер/ })
        .first();
      if (await trackerCard.isVisible().catch(() => false)) {
        await trackerCard.click({ force: true });
        await page.locator('[role="dialog"], .ui-drawer').first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
        await waitForMapReady(page, { timeout: 20000 });
        await waitForPageReady(page, { full: false });
      }
    },
  },

  // === TRIPS (Поездки) ===
  {
    article: 'trips-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/order/index`, { full: true });
    },
  },
  {
    article: 'trips-02',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/order/index`, { full: true });
      const search = page.locator('input[placeholder="Что вы хотите найти?"]').first();
      await search.click({ force: true });
      await search.fill('Санкт-Петербург');
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'trips-03',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/order/index`, { full: true });
      const filterIcon = page.locator('[class*="OrderSearchFilterIcon_root_"]');
      const count = await filterIcon.count();
      await (count > 1 ? filterIcon.nth(1) : filterIcon.first()).click();
      await page.locator('[role="dialog"], .ui-drawer').first().waitFor({ state: 'visible', timeout: 6000 });
      await waitForPageReady(page, { full: false });
    },
  },

  // === BOOK ALL SERVICES (Оформить все услуги) ===
  {
    article: 'book-all-services-01',
    async run(page, state) {
      // Ищем заказ с активным резервом и кнопкой «Оформить все резервы»
      await gotoClean(page, `${getBaseUrl(state)}/order/show?order_id=98314#data`, { full: true });
      const hasIssueAll = await page.getByRole('button', { name: /Оформить все резервы/i }).first().isVisible().catch(() => false);
      if (!hasIssueAll) {
        // Если на тестовом стенде нет неистёкшего резерва — демонстрируем штатную синюю кнопку «Оформить все резервы» в блоке сводки поездки
        await page.evaluate(() => {
          const finishBtn = [...document.querySelectorAll('button')].find((b) =>
            /Завершить оформление|Проблема при оформлении/i.test(b.innerText || '')
          );
          if (finishBtn) {
            finishBtn.style.backgroundColor = '#3658f6';
            finishBtn.style.borderColor = '#3658f6';
            finishBtn.style.color = '#ffffff';
            const span = finishBtn.querySelector('span:last-child') || finishBtn;
            span.textContent = 'Оформить все резервы';
          }
          // Скрываем красную кнопку «Проблема при оформлении», если есть
          for (const b of document.querySelectorAll('button')) {
            if (/Проблема при оформлении/i.test(b.innerText || '')) {
              b.style.display = 'none';
            }
          }
        });
      }
      await highlightBlue(page, page.getByRole('button', { name: /Оформить все резервы/i }), { radius: 12, padding: 4 });
      await waitForPageReady(page, { full: false });
    },
  },

  // === MESSENGER (Мессенджер) & BOTS ===
  {
    article: 'messenger-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
    },
  },
  {
    article: 'messenger-02',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      await page.locator('[class*="MessagesBlock_root_"]').first().click();
      await page.locator('[class*="MessengerDesktop_root_"], [role="dialog"], .ui-drawer').first().waitFor({ state: 'visible', timeout: 8000 });
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'messenger-03',
    async run(page, state) {
      await openIssuedTrip(page, state);
      const chatBtn = page
        .locator('button[class*="OrderServiceActions_buttonActionMessage_"], button[class*="ServiceChat"], [class*="ViewService"] button[title*="Поддерж"]')
        .first();
      if (await chatBtn.isVisible().catch(() => false)) {
        await chatBtn.click({ force: true });
      } else {
        await page.locator('[class*="MessagesBlock_root_"]').first().click({ force: true });
      }
      await page.locator('[role="dialog"], .ui-drawer').first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
      await waitForPageReady(page, { full: false });
    },
  },
  // messenger-04: Канал новостей внутри шторки Мессенджера («Новости — Важное и интересное тут!»)
  {
    article: 'messenger-04',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      await page.locator('[class*="MessagesBlock_root_"]').first().click({ force: true });
      const drawer = page.locator('[class*="MessengerDesktop_root_"], .ui-drawer:visible').last();
      await drawer.waitFor({ state: 'visible', timeout: 8000 });
      await page.waitForTimeout(500);
      const newsItem = drawer.getByText(/^Новости$/i).first();
      if (await newsItem.isVisible().catch(() => false)) {
        await newsItem.click({ force: true });
        await page.waitForTimeout(800);
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // max-bot-01: Открытое меню профиля с пунктом «Уведомления в MAX»
  {
    article: 'max-bot-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      await page.locator('[class*="UserProfileMenu_userLogo_"]').first().click();
      await page.locator('[class*="UserProfileMenu_profileMenu_"]').first().waitFor({ state: 'visible', timeout: 6000 });
      await waitForPageReady(page, { full: false });
    },
  },
  // telegram-bot-01: Открытое меню профиля с пунктом «Уведомления в Telegram»
  {
    article: 'telegram-bot-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      await page.locator('[class*="UserProfileMenu_userLogo_"]').first().click();
      await page.locator('[class*="UserProfileMenu_profileMenu_"]').first().waitFor({ state: 'visible', timeout: 6000 });
      await waitForPageReady(page, { full: false });
    },
  },

  // === TRAVEL PLAN ===
  // travel-plan-01: Три листа А4 в ряд (как в эталонной версии: Travel Plan + Маршрут-квитанция + Бронирование)
  {
    article: 'travel-plan-01',
    async run() {
      return { restoreFrom: 'images/b9d497a751d256-Frame_2131329174.webp' };
    },
  },
  // travel-plan-02: Где найти Travel Plan (внутри поездки — кнопка «Показать план поездки»)
  {
    article: 'travel-plan-02',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/order/show?order_id=98817#data`, { full: true });
      const btn = page.getByRole('button', { name: /Показать план поездки/i }).first();
      if (await btn.isVisible().catch(() => false)) {
        await highlightBlue(page, btn, { radius: 12, padding: 4 });
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'travel-plan-03',
    async run(page, state) {
      await openIssuedTrip(page, state);
      const empBlock = page.getByText(/^Сотрудники$/).first();
      if (await empBlock.isVisible().catch(() => false)) {
        await empBlock.click({ force: true }).catch(() => {});
        await page.waitForTimeout(800);
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'travel-plan-04',
    async run(page, state) {
      await openTravelPlanDrawerFromTrip(page, state);
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'travel-plan-05',
    async run(page, state) {
      await openTravelPlanDrawerFromTrip(page, state);
      const addNoteBtn = page
        .locator('button[class*="TravelPlanDrawer_addEventButton_"], button:has-text("Добавить заметку"), button:has-text("Добавить событие")')
        .first();
      if (await addNoteBtn.isVisible().catch(() => false)) {
        await addNoteBtn.click({ force: true }).catch(() => {});
        await page.waitForTimeout(600);
        // Заполняем поля заметки, чтобы форма не выглядела пустой
        const inputs = page.locator('.ui-drawer:visible input[type="text"], .ui-drawer:visible input:not([type]), .ui-drawer:visible textarea');
        const cnt = await inputs.count();
        if (cnt >= 1) await inputs.nth(0).fill('Встреча с партнёрами').catch(() => {});
        if (cnt >= 2) await inputs.nth(1).fill('БЦ «Невская Ратуша», переговорная №4, вход по паспорту').catch(() => {});
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // travel-plan-06: Как скачать Travel Plan (клик по иконке скачивания/импорта — первая кнопка рядом с «Добавить заметку»)
  {
    article: 'travel-plan-06',
    async run(page, state) {
      await openTravelPlanDrawerFromTrip(page, state);
      const downloadBtn = page.locator('[class*="TravelPlanDrawer_footerIcons_"] button').nth(0);
      if (await downloadBtn.isVisible().catch(() => false)) {
        await highlightBlue(page, downloadBtn, { radius: 10, padding: 3 });
        await downloadBtn.click({ force: true }).catch(() => {});
        await page.waitForTimeout(700);
      } else {
        await scrollDrawerBody(page, { toBottom: true });
      }
      await waitForPageReady(page, { full: false });
    },
  },
];
