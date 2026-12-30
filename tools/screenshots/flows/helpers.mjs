import { hideScrollbars } from '../pii.mjs';

export const DEFAULT_BASE_URL = 'https://front.cloud.trivio.ru';
export const DEFAULT_COMPANY_ID = 616;

// Реальные ID заказов на стенде front.cloud.trivio.ru с нужными услугами (используются как надёжный фоллбэк)
export const STAGING_ORDERS_BY_SERVICE = {
  avia: 98314,
  train: 98817,
  hotel: 98490,
  bus: 98314,
  transfer: 98314,
  aeroexpress: 98079,
  viphall: 98314,
  issued: 98079,
  pending: 98297,
};

export function getBaseUrl(state) {
  return (state && state.baseUrl) || process.env.PLATFORM_URL?.replace(/\/+$/, '') || DEFAULT_BASE_URL;
}

export async function waitForNoSkeletons(page, { timeout = 18000 } = {}) {
  const start = Date.now();
  let cleanStreak = 0;

  while (Date.now() - start < timeout) {
    const busy = await page
      .evaluate(() => {
        const sel = [
          '[class*="skeleton" i]',
          '[class*="loader" i]',
          '[class*="spinner" i]',
          '[class*="shimmer" i]',
          '.ant-skeleton',
          '.ant-skeleton-element',
          '.ant-spin-spinning',
          '[aria-busy="true"]',
          '[role="progressbar"]',
        ].join(', ');

        const isVisible = (el) => {
          const rect = el.getBoundingClientRect();
          if (rect.width <= 6 || rect.height <= 6) return false;
          if (rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > window.innerWidth) return false;
          const st = getComputedStyle(el);
          return st.visibility !== 'hidden' && st.display !== 'none' && Number(st.opacity) > 0;
        };

        for (const el of document.querySelectorAll(sel)) {
          if (isVisible(el)) return true;
        }

        const animRe = /(skeleton|shimmer|pulse|loading|spinner|wave)/i;
        for (const el of document.querySelectorAll('div, span, svg')) {
          const st = getComputedStyle(el);
          if (st.animationName && st.animationName !== 'none' && animRe.test(st.animationName)) {
            if (isVisible(el)) return true;
          }
        }
        return false;
      })
      .catch(() => false);

    if (!busy) {
      cleanStreak += 1;
      if (cleanStreak >= 2) break;
      await page.waitForTimeout(350);
    } else {
      cleanStreak = 0;
      await page.waitForTimeout(350);
    }
  }
}

/**
 * Дожидается полной загрузки и декодирования всех видимых изображений на странице (в т.ч. фото авто и отелей).
 */
export async function waitForAllImagesLoaded(page, { timeout = 14000 } = {}) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const pending = await page
      .evaluate(async () => {
        const imgs = [...document.querySelectorAll('img')].filter((img) => {
          const r = img.getBoundingClientRect();
          if (r.width <= 2 || r.height <= 2) return false;
          const st = getComputedStyle(img);
          if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
          return img.getAttribute('src') && !img.src.startsWith('data:');
        });
        let notReady = 0;
        for (const img of imgs) {
          if (img.loading === 'lazy') img.loading = 'eager';
          if (!img.complete || img.naturalWidth === 0) {
            notReady += 1;
          } else if (typeof img.decode === 'function') {
            await img.decode().catch(() => {});
          }
        }
        return notReady;
      })
      .catch(() => 0);

    if (pending === 0) break;
    await page.waitForTimeout(450);
  }
}

/**
 * Дожидается полной отрисовки карты (Yandex / Mapbox / Google): исчезновение класса Loading + тайлы/канвас.
 */
export async function waitForMapReady(page, { timeout = 18000 } = {}) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const ready = await page
      .evaluate(() => {
        const loading = document.querySelector('[class*="mapBoxLoading" i], [class*="mapLoading" i]');
        if (loading) return false;
        const canvases = [...document.querySelectorAll('canvas')].filter((c) => {
          const r = c.getBoundingClientRect();
          return r.width > 300 && r.height > 200;
        });
        if (canvases.length > 0) return true;
        const tileImgs = [...document.querySelectorAll('img')].filter((img) => {
          const src = img.src || '';
          const r = img.getBoundingClientRect();
          return r.width > 60 && r.height > 60 && img.complete && img.naturalWidth > 0 && /yandex|maps|tile|mapbox|2gis|google/i.test(src);
        });
        return tileImgs.length >= 4;
      })
      .catch(() => false);

    if (ready) {
      await page.waitForTimeout(1500);
      return true;
    }
    await page.waitForTimeout(500);
  }
  return false;
}

/**
 * Добавляет аккуратную фирменную синюю обводку Trivio (#0055FE) вокруг нужного элемента.
 */
export async function highlightBlue(page, selectorOrLocator, { radius = 12, padding = 3, borderWidth = 2.5 } = {}) {
  const loc = typeof selectorOrLocator === 'string' ? page.locator(selectorOrLocator).first() : selectorOrLocator.first();
  if (!(await loc.isVisible().catch(() => false))) return false;
  await loc.evaluate(
    (el, { rad, pad, bw }) => {
      el.style.setProperty('outline', `${bw}px solid #0055FE`, 'important');
      el.style.setProperty('outline-offset', `${pad}px`, 'important');
      el.style.setProperty('border-radius', `${rad}px`, 'important');
    },
    { rad: radius, pad: padding, bw: borderWidth }
  ).catch(() => {});
  return true;
}

/**
 * Убирает плавающий бейдж «Поделиться» в левом нижнем углу на посторонних экранах.
 */
export async function hideFloatingShareBadge(page) {
  await page
    .evaluate(() => {
      for (const el of document.querySelectorAll('button, div, [class*="Share" i]')) {
        const r = el.getBoundingClientRect();
        if (r.width >= 24 && r.width <= 120 && r.height >= 24 && r.height <= 120 && r.left < 110 && r.bottom > window.innerHeight - 130) {
          const st = getComputedStyle(el);
          if (st.position === 'fixed' || el.closest('[style*="fixed"], [class*="Fixed" i], [class*="Float" i], [class*="Share" i]')) {
            el.style.setProperty('display', 'none', 'important');
          }
        }
      }
    })
    .catch(() => {});
}

export async function waitForPageReady(page, { full = true } = {}) {
  if (full) {
    await page.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
    await page.waitForLoadState('networkidle', { timeout: 3500 }).catch(() => {});
  } else {
    await page.waitForLoadState('networkidle', { timeout: 2500 }).catch(() => {});
  }

  await page
    .evaluate(async () => {
      try {
        await document.fonts.ready;
      } catch {}
    })
    .catch(() => {});

  await waitForAllImagesLoaded(page, { timeout: full ? 12000 : 8000 });
  await waitForNoSkeletons(page, { timeout: 10000 });
  await page.waitForTimeout(full ? 700 : 400);
}

export async function gotoClean(page, url, { resetBlank = false, full = true } = {}) {
  if (resetBlank) {
    await page.goto('about:blank').catch(() => {});
  }
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await hideScrollbars(page);
  await waitForPageReady(page, { full });
}

/**
 * Ждёт исчезновения (или закрывает) любые красные тосты/уведомления об ошибках перед съёмкой кадра.
 */
export async function waitForNoErrorToasts(page, { timeout = 9000 } = {}) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const info = await page
      .evaluate(() => {
        const toasts = [...document.querySelectorAll('[class*="ui-notification_root_"], .ant-notification-notice, .ant-message-notice')].filter(
          (el) => {
            const r = el.getBoundingClientRect();
            const st = getComputedStyle(el);
            return r.width > 30 && r.height > 20 && st.visibility !== 'hidden' && st.display !== 'none' && Number(st.opacity) > 0;
          }
        );
        if (!toasts.length) return { count: 0 };
        // Пробуем кликнуть кнопку закрытия на тосте
        for (const t of toasts) {
          const close = t.querySelector('[class*="close" i], button, svg');
          if (close && typeof close.click === 'function') close.click();
        }
        return { count: toasts.length };
      })
      .catch(() => ({ count: 0 }));

    if (info.count === 0) return;
    await page.waitForTimeout(450);
  }
}

export async function closeDialogs(page) {
  for (let i = 0; i < 6; i += 1) {
    // Сначала обрабатываем модалку подтверждения несохранённых данных («Вы уверены? / Не сохранять»)
    const discardBtn = page
      .locator('button:visible')
      .filter({ hasText: /^(Не сохранять|Закрыть без сохранения|Выйти без сохранения|Да, закрыть|Покинуть)$/i })
      .first();
    if (await discardBtn.isVisible().catch(() => false)) {
      await discardBtn.click({ force: true, timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(350);
      continue;
    }

    const closeBtn = page
      .locator('button.ui-drawer__close:visible, .ant-modal-close:visible, [class*="UserProfileMenu_closeButton_"]:visible')
      .last();
    if (await closeBtn.isVisible().catch(() => false)) {
      await closeBtn.click({ force: true, timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(350);
      // После клика X могла всплыть модалка подтверждения «Не сохранять»
      const confirmDiscard = page
        .locator('button:visible')
        .filter({ hasText: /^(Не сохранять|Закрыть без сохранения|Выйти без сохранения|Да, закрыть|Покинуть)$/i })
        .first();
      if (await confirmDiscard.isVisible().catch(() => false)) {
        await confirmDiscard.click({ force: true, timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(350);
      }
    } else {
      break;
    }
  }
}

/**
 * Прокручивает ВИДИМЫЙ открытый дровер (последний видимый .ui-drawer__body / .vue-scroll-block с реальным скроллом).
 */
export async function scrollDrawerBody(page, { toBottom = false, top = null, ratio = null, toLocator = null } = {}) {
  if (toLocator) {
    const visible = await toLocator.isVisible().catch(() => false);
    if (visible) {
      await toLocator.scrollIntoViewIfNeeded().catch(() => {});
      await page.waitForTimeout(300);
      return;
    }
  }
  await page
    .evaluate(({ toBottom: bot, top: topVal, ratio: rVal }) => {
      const preferred = [
        ...document.querySelectorAll('.ui-drawer__body, .ant-drawer-body, .vue-scroll-block, [role="dialog"] [class*="body" i]'),
      ].filter((el) => {
        const r = el.getBoundingClientRect();
        const st = getComputedStyle(el);
        return (
          r.width > 120 &&
          r.height > 120 &&
          st.visibility !== 'hidden' &&
          st.display !== 'none' &&
          el.scrollHeight > el.clientHeight + 10
        );
      });
      const fallback = preferred.length
        ? preferred
        : [...document.querySelectorAll('*')].filter((el) => {
            const r = el.getBoundingClientRect();
            const st = getComputedStyle(el);
            return (
              r.left > 400 &&
              r.width > 200 &&
              r.height > 200 &&
              st.visibility !== 'hidden' &&
              st.display !== 'none' &&
              /(auto|scroll|overlay)/.test(st.overflowY) &&
              el.scrollHeight > el.clientHeight + 10
            );
          });
      const target = fallback.at(-1);
      if (!target) return;
      if (bot) target.scrollTop = target.scrollHeight;
      else if (typeof rVal === 'number') target.scrollTop = Math.round((target.scrollHeight - target.clientHeight) * rVal);
      else if (typeof topVal === 'number') target.scrollTop = topVal;
    }, { toBottom, top, ratio })
    .catch(() => {});
  await page.waitForTimeout(350);
}

/**
 * Автоматически принимает модалку «Для управления личными поездками примите условия» в режиме «Отпуск».
 */
export async function acceptLeisureTermsIfPresent(page) {
  const heading = page.getByText(/Для управления личными поездками примите условия/i).first();
  if (!(await heading.isVisible().catch(() => false))) return false;

  // Ставим все галочки внутри модалки и нажимаем «Подтвердить»
  await page.evaluate(() => {
    const modal = [...document.querySelectorAll('[role="dialog"], .ant-modal, [class*="modal" i], div')]
      .filter((el) => (el.innerText || '').includes('Для управления личными поездками примите условия') && el.getBoundingClientRect().width < 900)
      .pop();
    if (!modal) return;
    modal.querySelectorAll('input[type="checkbox"], [class*="checkbox" i] label, label').forEach((cb) => {
      if (cb.tagName === 'INPUT') {
        if (!cb.checked) cb.click();
      } else {
        const inp = cb.querySelector('input[type="checkbox"]');
        if (inp && !inp.checked) cb.click();
      }
    });
  }).catch(() => {});
  await page.waitForTimeout(400);

  const confirmBtn = page.getByRole('button', { name: /Подтвердить/i }).first();
  if (await confirmBtn.isVisible().catch(() => false)) {
    await confirmBtn.click({ force: true }).catch(() => {});
    await page.waitForTimeout(1200);
  }
  await waitForNoErrorToasts(page, { timeout: 5000 });
  return true;
}

/**
 * Переключатель режима «Командировка» (business) / «Отпуск» (leisure) в левом верхнем углу.
 */
export async function switchTripMode(page, mode = 'business', state = {}) {
  const baseUrl = getBaseUrl(state);
  if (!page.url().startsWith(baseUrl)) {
    await gotoClean(page, `${baseUrl}/desktop/info`, { full: true });
  }
  const buttons = page.locator('[class*="SwitchTripMode_button_"]');
  const count = await buttons.count();
  if (count < 2) return;

  const targetBtn = mode === 'leisure' ? buttons.nth(1) : buttons.nth(0);
  const cls = (await targetBtn.getAttribute('class').catch(() => '')) || '';
  const alreadyActive = /Active/i.test(cls);
  if (!alreadyActive) {
    await targetBtn.click({ force: true });
    await page.waitForTimeout(1200);
    if (mode === 'leisure') {
      await acceptLeisureTermsIfPresent(page);
    }
    await waitForPageReady(page, { full: true });
    await waitForNoErrorToasts(page, { timeout: 5000 });
  } else if (mode === 'leisure') {
    await acceptLeisureTermsIfPresent(page);
  }
  state.tripMode = mode;
}

async function openAntSelect(page, rootSelector) {
  const root = page.locator(rootSelector).first();
  await root.waitFor({ state: 'visible', timeout: 10000 });
  const selectorEl = root.locator('.ant-select-selector').first();
  if (await selectorEl.isVisible().catch(() => false)) {
    await selectorEl.click({ force: true, timeout: 8000 });
  } else {
    const inp = root.locator('input[role="combobox"], input').first();
    await inp.click({ force: true, timeout: 8000 });
  }
}

export async function pickFirstEmployee(page) {
  const alreadySelected = await page
    .locator('button[class*="UserSelectedItem_employeeButton_"]')
    .first()
    .isVisible()
    .catch(() => false);
  if (alreadySelected) return;

  const selectorRoot = page.locator('[class*="UserSelectorBlock_select_"]').first();
  const hasSelector = await selectorRoot.isVisible().catch(() => false);
  if (!hasSelector) return;

  await openAntSelect(page, '[class*="UserSelectorBlock_select_"]');
  await page.waitForTimeout(500);

  const firstOpt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
  await firstOpt.waitFor({ state: 'visible', timeout: 10000 });
  await firstOpt.click({ force: true, timeout: 8000 });
  await page.waitForTimeout(400);
}

export async function fillCombobox(page, wrapperSelector, query, optionTextMatch = null) {
  await openAntSelect(page, wrapperSelector);
  const root = page.locator(wrapperSelector).first();
  const input = root.locator('input[role="combobox"], input').first();
  await input.fill('', { force: true }).catch(() => {});
  await input.type(query, { delay: 45 });
  await page.waitForTimeout(1000);

  const dropdownOpts = page.locator('.ant-select-dropdown:visible .ant-select-item-option');
  try {
    await dropdownOpts.first().waitFor({ state: 'visible', timeout: 15000 });
  } catch {
    await input.click({ force: true }).catch(() => {});
    await input.fill('', { force: true }).catch(() => {});
    await input.type(query, { delay: 65 });
    await dropdownOpts.first().waitFor({ state: 'visible', timeout: 15000 });
  }

  if (optionTextMatch) {
    const matched = dropdownOpts.filter({ hasText: optionTextMatch }).first();
    if (await matched.isVisible().catch(() => false)) {
      await matched.click({ force: true, timeout: 8000 });
      await page.waitForTimeout(400);
      return;
    }
  }
  await dropdownOpts.first().click({ force: true, timeout: 8000 });
  await page.waitForTimeout(400);
}

export async function pickFutureDate(page, placeholder, daysAhead = 14, index = 0) {
  const target = new Date();
  target.setDate(target.getDate() + daysAhead);
  const now = new Date();
  const monthsDiff =
    (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
  const targetDay = String(target.getDate());

  const input = page.getByPlaceholder(placeholder).nth(index);
  await input.waitFor({ state: 'visible', timeout: 10000 });
  await input.click({ force: true, timeout: 8000 });
  await page.waitForTimeout(450);

  const visiblePicker = page.locator('.ant-picker-dropdown:visible').first();
  await visiblePicker.waitFor({ state: 'visible', timeout: 8000 });

  const panelsCount = await visiblePicker.locator('.ant-picker-panel').count();
  const clicksNeeded = Math.max(0, monthsDiff - (panelsCount > 1 ? 1 : 0));
  for (let i = 0; i < clicksNeeded; i += 1) {
    const nextBtn = visiblePicker.locator('.ant-picker-header-next-btn').last();
    if (await nextBtn.isVisible().catch(() => false)) {
      await nextBtn.click({ force: true });
      await page.waitForTimeout(250);
    }
  }

  const panelIdx = monthsDiff > 0 && panelsCount > 1 ? 1 : 0;
  const panel = visiblePicker.locator('.ant-picker-panel').nth(panelIdx);
  const dayCell = panel
    .locator('.ant-picker-cell-in-view:not(.ant-picker-cell-disabled) .ant-picker-cell-inner')
    .filter({ hasText: new RegExp(`^${targetDay}$`) })
    .first();

  await dayCell.waitFor({ state: 'visible', timeout: 8000 });
  await dayCell.click({ force: true, timeout: 8000 });
  await page.waitForTimeout(400);

  const oneWayBtn = page.getByRole('button', { name: /обратный билет не нужен/i }).first();
  if (await oneWayBtn.isVisible().catch(() => false)) {
    await oneWayBtn.click({ force: true }).catch(() => {});
    await page.waitForTimeout(250);
  }
}

/**
 * Переход в «Моя компания» -> /company/edit?id=616#<hash> (определяет id компании автоматически).
 */
export async function openCompanySettings(page, hash, state) {
  const baseUrl = getBaseUrl(state);
  if (!state.companyEditBaseUrl) {
    const companyId = await page
      .evaluate(() => {
        try {
          const cd = JSON.parse(localStorage.getItem('common_data') || '{}');
          return cd?.value?.userData?.user_company_id || cd?.value?.companyData?.company_id || null;
        } catch {
          return null;
        }
      })
      .catch(() => null);
    state.companyId = companyId || DEFAULT_COMPANY_ID;
    state.companyEditBaseUrl = `${baseUrl}/company/edit?id=${state.companyId}`;
  }

  const cleanHash = hash.replace(/^#/, '');
  const targetUrl = `${state.companyEditBaseUrl}#${cleanHash}`;
  await gotoClean(page, targetUrl, { full: true });

  const tabLink = page.locator(`a[class*="CompanyEditLeftMenu_link_"][href*="#${cleanHash}"]`).first();
  if (await tabLink.isVisible().catch(() => false)) {
    await tabLink.click().catch(() => {});
    await waitForPageReady(page, { full: false });
  }
}

/**
 * Открывает дровер «Другие настройки» по названию пункта.
 */
export async function openOtherSettingDrawer(page, titleRegex, state) {
  await openCompanySettings(page, 'other', state);
  const item = page.locator('[class*="CompanyEditOtherIndex_item_"]').filter({ hasText: titleRegex }).first();
  await item.waitFor({ state: 'visible', timeout: 10000 });
  await item.click({ force: true });
  await page.locator('[role="dialog"], .ui-drawer').first().waitFor({ state: 'visible', timeout: 8000 });
  await waitForPageReady(page, { full: false });
}

/**
 * Открывает дровер «Создание тревел-политики» для нужной категории.
 */
export async function openTravelPolicyDrawer(page, categoryRegex, state) {
  await openCompanySettings(page, 'travelPolicy', state);
  const card = page
    .locator('[class*="CompanyEditTravelPolicyIndex_itemCard_"]')
    .filter({ hasText: categoryRegex })
    .first();
  await card.scrollIntoViewIfNeeded().catch(() => {});
  await card.waitFor({ state: 'visible', timeout: 10000 });
  const createBtn = card.locator('button[class*="CompanyEditTravelPolicyIndex_buttonAction_"], button:has-text("создать")').first();
  await createBtn.click({ force: true });
  await page.locator('[role="dialog"], .ui-drawer').first().waitFor({ state: 'visible', timeout: 8000 });
  await waitForPageReady(page, { full: false });
}

/**
 * Открывает дровер «Создание поездки» по кнопке в шапке.
 */
export async function openCreateTripDrawer(page, state) {
  const baseUrl = getBaseUrl(state);
  if (!page.url().startsWith(baseUrl)) {
    await gotoClean(page, `${baseUrl}/desktop/info`, { full: true });
  }
  const btn = page.locator('button[class*="TopCreateOrder_button_"], button:has-text("Создать поездку")').first();
  await btn.waitFor({ state: 'visible', timeout: 10000 });
  await btn.click({ force: true });
  await page.locator('[role="dialog"], .ui-drawer').first().waitFor({ state: 'visible', timeout: 8000 });
  await waitForPageReady(page, { full: false });
}

async function ensureTripIndexScanned(page, state) {
  if (state.tripIndexScanned) return;
  const baseUrl = getBaseUrl(state);
  state.tripsByService = state.tripsByService || {};
  state.tripUrlsPool = state.tripUrlsPool || [];

  await gotoClean(page, `${baseUrl}/order/index`, { full: true });

  for (let i = 0; i < 4; i += 1) {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(400);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(250);

  const cards = await page.evaluate(() => {
    const links = [...document.querySelectorAll('a[class*="OrderSearchBlock_link_"]')];
    return links
      .map((a) => {
        const card = a.closest('[class*="OrderSearchBlock_"]') || a.parentElement?.parentElement || a;
        const text = (card?.innerText || '').replace(/\s+/g, ' ').trim();
        return { href: a.getAttribute('href') || '', text };
      })
      .filter((x) => x.href);
  });

  const seen = new Set();
  for (const c of cards) {
    const url = new URL(c.href, baseUrl).toString();
    if (seen.has(url)) continue;
    seen.add(url);
    state.tripUrlsPool.push(url);

    const low = c.text.toLowerCase();
    if (!state.firstTripUrl) state.firstTripUrl = url;
    if (!state.pendingTripUrl && /(на согласовании|в резерве|оформляется|требуется согласование|черновик)/i.test(low)) {
      state.pendingTripUrl = url;
    }
    if (!state.issuedTripUrl && /(оформлено|в процессе|завершена|завершено)/i.test(low) && !/отменен/i.test(low)) {
      state.issuedTripUrl = url;
    }
    if (!state.tripsByService.hotel && /(отель|гостиниц|проживан|апарт|hotel|хостел|hyatt|radisson|pullman|domina|астория)/i.test(low)) {
      state.tripsByService.hotel = url;
    }
    if (!state.tripsByService.train && /(поезд|сапсан|ласточка|ржд|вокзал|октябрьская|ж\/д)/i.test(low)) {
      state.tripsByService.train = url;
    }
    if (!state.tripsByService.bus && /(автобус|автовокзал|краснодар)/i.test(low)) {
      state.tripsByService.bus = url;
    }
    if (!state.tripsByService.transfer && /(трансфер|кольцово)/i.test(low)) {
      state.tripsByService.transfer = url;
    }
    if (!state.tripsByService.aeroexpress && /(аэроэкспресс|павелецкий)/i.test(low)) {
      state.tripsByService.aeroexpress = url;
    }
    if (!state.tripsByService.viphall && /(бизнес-зал|вип-зал|vip|рублёв|meet\s*&?\s*assist)/i.test(low)) {
      state.tripsByService.viphall = url;
    }
  }

  state.tripIndexScanned = true;
}

export async function openFirstTrip(page, state) {
  await ensureTripIndexScanned(page, state);
  const baseUrl = getBaseUrl(state);
  const url = state.pendingTripUrl || state.firstTripUrl || `${baseUrl}/order/show?order_id=${STAGING_ORDERS_BY_SERVICE.pending}#data`;
  await gotoClean(page, url, { full: true });
}

export async function openIssuedTrip(page, state) {
  const baseUrl = getBaseUrl(state);
  // 98314 содержит реальные оформленные услуги (отель, трансфер, бизнес-зал, аэроэкспресс) и активный план поездки
  await gotoClean(page, `${baseUrl}/order/show?order_id=98314#data`, { full: true });
}

const SERVICE_BLOCK_SELECTORS = {
  avia: '[class*="ViewServiceAviaBlock_"]',
  train: '[class*="ViewServiceTrainBlock_"]',
  hotel: '[class*="ViewServiceHotelBlock_"]',
  bus: '[class*="ViewServiceBusBlock_"]',
  aeroexpress: '[class*="ViewServiceAeroexpressBlock_"]',
  transfer: '[class*="ViewServiceTransferBlock_"]',
  viphall: '[class*="ViewServiceVipHallBlock_"], [class*="ViewServiceAirportBlock_"]',
};

export async function openTripWithService(page, serviceKind, state, { issued = false } = {}) {
  const baseUrl = getBaseUrl(state);
  const targetSel = SERVICE_BLOCK_SELECTORS[serviceKind] || '[id^="service"]';

  // Сначала пробуем известный реальный заказ с нужной услугой (мгновенно и без лишних переходов)
  const knownId = issued && serviceKind === 'avia' ? 98079 : STAGING_ORDERS_BY_SERVICE[serviceKind];
  if (knownId) {
    await gotoClean(page, `${baseUrl}/order/show?order_id=${knownId}#data`, { full: true });
    const card = page.locator(targetSel).first();
    if (await card.isVisible().catch(() => false)) {
      await card.scrollIntoViewIfNeeded().catch(() => {});
      await waitForPageReady(page, { full: false });
      return;
    }
  }

  await ensureTripIndexScanned(page, state);
  if (state.tripsByService?.[serviceKind]) {
    await gotoClean(page, state.tripsByService[serviceKind], { full: true });
    const card = page.locator(targetSel).first();
    if (await card.isVisible().catch(() => false)) {
      await card.scrollIntoViewIfNeeded().catch(() => {});
      await waitForPageReady(page, { full: false });
    }
    return;
  }

  if (issued) await openIssuedTrip(page, state);
  else await openFirstTrip(page, state);
}
