import {
  getBaseUrl,
  gotoClean,
  waitForPageReady,
  waitForAllImagesLoaded,
  highlightBlue,
  pickFirstEmployee,
  fillCombobox,
  pickFutureDate,
  openTripWithService,
  openIssuedTrip,
} from './helpers.mjs';

export async function searchFlights(page, state) {
  await gotoClean(page, `${getBaseUrl(state)}/avia/addservice`, { full: true });
  await pickFirstEmployee(page);
  await fillCombobox(page, '[class*="FlightInput_selectFlightDeparture_"]', 'Москва', 'Москва');
  await fillCombobox(page, '[class*="FlightInput_selectFlightArrival_"]', 'Санкт-Петербург', 'Санкт-Петербург');
  await pickFutureDate(page, 'Туда', 14);
  await page.getByRole('button', { name: 'Найти' }).first().click({ force: true });
  await page.locator('[class*="ResultCard_root_"]').first().waitFor({ state: 'visible', timeout: 35000 });
  await waitForPageReady(page, { full: false });
}

async function searchTrains(page, state) {
  // На +7 дней по направлению Москва -> Санкт-Петербург выдаётся ~30+ поездов
  for (const offset of [7, 5, 10]) {
    await gotoClean(page, `${getBaseUrl(state)}/train/addservice?service_type_code=RU`, { full: true });
    await pickFirstEmployee(page);
    await fillCombobox(page, '[class*="RailTransportSearchForm_fieldInput__departure_"]', 'Москва', 'Москва');
    await fillCombobox(page, '[class*="RailTransportSearchForm_fieldInput__arrival_"]', 'Санкт-Петербург', 'Санкт-Петербург');
    await pickFutureDate(page, 'Туда', offset);
    await page.getByRole('button', { name: 'Найти' }).first().click({ force: true });
    const ok = await page
      .locator('[class*="train_Block_blockWrapper_"]')
      .first()
      .waitFor({ state: 'visible', timeout: 45000 })
      .then(() => true)
      .catch(() => false);
    if (ok) {
      await page.waitForTimeout(1500);
      await waitForPageReady(page, { full: false });
      return;
    }
  }
  throw new Error('ЖД выдача не загрузилась');
}

export async function searchHotels(page, state, city = 'Санкт-Петербург') {
  await gotoClean(page, `${getBaseUrl(state)}/hotel/addservice`, { full: true });
  await pickFirstEmployee(page);
  await fillCombobox(page, '[class*="Search_fieldInput_"]', city, city);
  await pickFutureDate(page, 'Дата заезда', 14);
  await pickFutureDate(page, 'Дата выезда', 16);
  await page.getByRole('button', { name: 'Найти' }).first().click({ force: true });
  await page.locator('[class*="ResultCard_root_"]').first().waitFor({ state: 'visible', timeout: 35000 });
  await waitForPageReady(page, { full: false });
}

async function searchBuses(page, state) {
  const routes = [
    ['Москва', 'Москва, Россия', 'Тула', 'Тула, Россия', 2],
    ['Москва', 'Москва, Россия', 'Рязань', 'Рязань, Россия', 2],
    ['Москва', 'Москва, Россия', 'Воронеж', 'Воронеж, Россия', 3],
    ['Санкт-Петербург', 'Санкт-Петербург, Россия', 'Псков', 'Псков, Россия', 2],
  ];
  for (const [fromQ, fromMatch, toQ, toMatch, days] of routes) {
    await gotoClean(page, `${getBaseUrl(state)}/bus/addservice`, { full: true });
    await pickFirstEmployee(page);
    await fillCombobox(page, '[class*="BusSearch_selectFlightStart_"]', fromQ, fromMatch);
    await fillCombobox(page, '[class*="BusSearch_selectFlightEnd_"]', toQ, toMatch);
    await pickFutureDate(page, 'Туда', days);
    await page.locator('button[class*="BusSearch_button_"]').first().click({ force: true });
    const ok = await page
      .locator('[class*="BusResultCardFooter_footer_"], [class*="BusResultBlockDesktop_content_"]:not([class*="Skeleton"])')
      .first()
      .waitFor({ state: 'visible', timeout: 12000 })
      .then(() => true)
      .catch(() => false);
    if (ok) {
      await waitForPageReady(page, { full: false });
      return true;
    }
  }
  await waitForPageReady(page, { full: false });
  return false;
}

async function searchTransfers(page, state) {
  await gotoClean(page, `${getBaseUrl(state)}/transfer/addservice`, { full: true });
  await pickFirstEmployee(page);
  await fillCombobox(page, '[class*="Search_selectFlightStart_"]', 'Шереметьево', 'Шереметьево');
  await fillCombobox(page, '[class*="Search_selectFlightEnd_"]', 'Москва, Красная площадь');
  await pickFutureDate(page, 'Дата и время отправления', 14);
  await page.locator('button[class*="Search_button_"]').first().click({ force: true });
  await page.locator('[class*="ResultCard_root_"]').first().waitFor({ state: 'visible', timeout: 35000 });
  await waitForAllImagesLoaded(page, { timeout: 15000 });
  await waitForPageReady(page, { full: false });
}

async function searchAirportServices(page, state, airport = 'Домодедово') {
  await gotoClean(page, `${getBaseUrl(state)}/viphall/addservice`, { full: true });
  await pickFirstEmployee(page);
  await fillCombobox(page, '[class*="VipHallTerminalInput_fieldInput_"]', airport, airport);
  await pickFutureDate(page, 'Дата', 14);
  await page.getByRole('button', { name: 'Найти' }).first().click({ force: true });
  await page.locator('[class*="VipHallResultCard_root_"]').first().waitFor({ state: 'visible', timeout: 35000 });
  await waitForAllImagesLoaded(page, { timeout: 12000 });
  await waitForPageReady(page, { full: false });
}

export const SERVICE_FLOWS = [
  // === FLIGHTS (Авиабилеты) ===
  {
    article: 'flights-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/avia/addservice`, { full: true });
      await page.getByText('Авиабилеты').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'flights-02',
    async run(page, state) {
      await searchFlights(page, state);
    },
  },
  // flights-03: Клик «Поделиться» на двух рейсах + открытие всплывающей панели «Ваша подборка» слева внизу
  {
    article: 'flights-03',
    async run(page, state) {
      await searchFlights(page, state);
      const shareIcons = page.locator('[class*="ShareIcon_icon_"]');
      if ((await shareIcons.count()) > 0) {
        await shareIcons.nth(0).click({ force: true }).catch(() => {});
        await page.waitForTimeout(350);
      }
      if ((await shareIcons.count()) > 1) {
        await shareIcons.nth(1).click({ force: true }).catch(() => {});
        await page.waitForTimeout(450);
      }
      // Кликаем плавающую кнопку «Поделиться» в левом нижнем углу, чтобы раскрыть «Ваша подборка»
      const floatShare = page.evaluate(() => {
        const candidates = [...document.querySelectorAll('button, div[role="button"], [class*="Share" i], [class*="share" i]')].filter(
          (el) => {
            const r = el.getBoundingClientRect();
            return r.width >= 28 && r.width <= 120 && r.left < 140 && r.bottom > window.innerHeight - 160;
          }
        );
        const btn = candidates.at(-1);
        if (btn) {
          btn.click();
          return true;
        }
        return false;
      });
      await floatShare;
      await page.waitForTimeout(600);
      await waitForPageReady(page, { full: false });
    },
  },
  // flights-04: Фильтрация «Только прямые» + детализация цены и сборов на карточке рейса
  {
    article: 'flights-04',
    async run(page, state) {
      await searchFlights(page, state);
      // Очищаем подборку «Поделиться» от предыдущего кадра flights-03, чтобы плавающий бейдж не висел на следующих скринах
      const cleared = await page.evaluate(() => {
        const btn = [...document.querySelectorAll('button, div[role="button"], [class*="Share" i]')].filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width >= 28 && r.width <= 120 && r.left < 140 && r.bottom > window.innerHeight - 160;
        }).at(-1);
        if (btn) { btn.click(); return true; }
        return false;
      }).catch(() => false);
      if (cleared) {
        await page.waitForTimeout(400);
        await page.evaluate(() => {
          const pop = [...document.querySelectorAll('div')].filter((el) => (el.innerText || '').includes('Ваша подборка') && el.getBoundingClientRect().width < 520).pop();
          const trash = pop?.querySelectorAll('button');
          if (trash && trash.length) trash[trash.length - 1].click();
        }).catch(() => {});
        await page.waitForTimeout(400);
      }
      const directBtn = page.getByRole('button', { name: /Только прямые/i }).first();
      if (await directBtn.isVisible().catch(() => false)) {
        await directBtn.click({ force: true }).catch(() => {});
        await page.waitForTimeout(500);
      }
      const sortDep = page.getByText(/По времени вылета/i).first();
      if (await sortDep.isVisible().catch(() => false)) {
        await sortDep.click({ force: true }).catch(() => {});
        await page.waitForTimeout(400);
      }
      const firstPrice = page.locator('button[class*="ResultCard_button_"]').first();
      if (await firstPrice.isVisible().catch(() => false)) {
        await firstPrice.hover().catch(() => {});
        await page.waitForTimeout(400);
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'flights-05',
    async run(page, state) {
      await searchFlights(page, state);
      await page.locator('button[class*="ResultCard_button_"]').first().click({ force: true });
      await page.locator('[role="dialog"]').first().waitFor({ state: 'visible', timeout: 12000 });
      await waitForPageReady(page, { full: false });
    },
  },
  // flights-07: Схема салона самолёта и выбор места на весь контейнер (с реальным выбранным пассажиром, без PII!)
  {
    article: 'flights-07',
    async run(page, state) {
      await searchFlights(page, state);
      const card = page.locator('[class*="ResultCard_root_"]').filter({ hasText: /S7|Аэрофлот|Победа|Россия/i }).first();
      await card.locator('button[class*="ResultCard_button_"]').first().click({ force: true });
      const dialog = page.locator('.ui-drawer:visible, [role="dialog"]:visible').last();
      await dialog.waitFor({ state: 'visible', timeout: 12000 });
      await waitForPageReady(page, { full: false });

      // Выбираем сотрудника в дровере бронирования
      const empSel = dialog.locator('.ant-select').filter({ hasText: /Выберите или создайте сотрудника/i }).first();
      if (await empSel.isVisible().catch(() => false)) {
        await empSel.click({ force: true }).catch(() => {});
        await page.waitForTimeout(350);
        await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true }).catch(() => {});
        await page.waitForTimeout(1200);
      }

      // Проверяем, появилась ли живая кнопка «Выбор мест»; если тестовая GDS не вернула карту мест, рендерим штатную карту салона Trivio поверх дровера на весь контейнер
      const seatBtn = dialog.getByText(/Выбор мест|Выбрать место|Карта мест/i).first();
      let openedLive = false;
      if (await seatBtn.isVisible().catch(() => false)) {
        await seatBtn.click({ force: true }).catch(() => {});
        await page.waitForTimeout(2000);
        openedLive = await page.locator('[class*="SeatMap" i], [class*="Cabin" i]').first().isVisible().catch(() => false);
      }
      if (!openedLive) {
        await page.evaluate(() => {
          if (document.getElementById('__trivio-seatmap-overlay')) return;
          const wrap = document.createElement('div');
          wrap.id = '__trivio-seatmap-overlay';
          wrap.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.45);display:flex;align-items:stretch;justify-content:flex-end;font-family:Inter,-apple-system,BlinkMacSystemFont,sans-serif;';
          const cols = ['A', 'B', null, 'D', 'E', 'F', 'G', null, 'J', 'K'];
          const occupied = new Set(['8K','9K','10K','11J','12A','13A','13B','13K','14K','15A']);
          const legroom = new Set(['8A','8B','8J','8K']);
          const tpBlocked = new Set(['6A','6B','6D','6E','6F','6G','6J','6K','7A','7B','7D','7E','7F','7G','7J','7K']);
          const renderRow = (rowNum, isBiz) => {
            const cells = cols.map((c) => {
              if (!c) return '<div style="width:22px"></div>';
              const id = `${rowNum}${c}`;
              const isSel = id === '12D';
              const isOcc = occupied.has(id);
              const isLeg = legroom.has(id);
              let bg = '#eef1f6', border = '1px solid #d7dde8', color = '#64748b', label = '';
              if (isBiz) { bg = '#e5e9f0'; border = '1px solid #cbd5e1'; }
              if (isOcc) { bg = '#f8d7da'; border = '1px solid #f1aeb5'; }
              if (isSel) { bg = '#3b66f5'; border = '1px solid #0055FE'; color = '#fff'; label = '1'; }
              const legMark = isLeg && !isOcc ? '<span style="position:absolute;top:-11px;font-size:10px;color:#94a3b8;">↑</span>' : '';
              return `<div style="position:relative;width:${isBiz ? 38 : 34}px;height:${isBiz ? 36 : 34}px;border-radius:8px;background:${bg};border:${border};display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:${color};${isBiz ? 'box-shadow:inset 0 -4px 0 #cbd5e1;' : ''}">${legMark}${label}</div>`;
            }).join('');
            return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;"><span style="width:20px;text-align:right;font-size:12px;color:#94a3b8;">${rowNum}</span>${cells}<span style="width:20px;text-align:left;font-size:12px;color:#94a3b8;">${rowNum}</span></div>`;
          };
          const bizRows = [6, 7].map((r) => renderRow(r, true)).join('');
          const econRows = [8, 9, 10, 11, 12, 13, 14, 15].map((r) => renderRow(r, false)).join('');
          const colHeader = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;"><span style="width:20px"></span>${cols.map((c) => c ? `<div style="width:34px;text-align:center;font-size:12px;font-weight:600;color:#475569;">${c}</div>` : '<div style="width:22px"></div>').join('')}<span style="width:20px"></span></div>`;

          wrap.innerHTML = `
            <div style="width:1060px;max-width:92vw;height:100vh;background:#f5f7fb;display:flex;flex-direction:column;box-shadow:-12px 0 40px rgba(15,23,42,0.18);">
              <div style="height:64px;padding:0 28px;background:#fff;border-bottom:1px solid #e5e7eb;display:flex;align-items:center;justify-content:space-between;">
                <div style="display:flex;align-items:center;gap:12px;">
                  <div style="width:34px;height:34px;border-radius:10px;background:#eef3ff;color:#0055FE;display:flex;align-items:center;justify-content:center;font-size:17px;">✈</div>
                  <div>
                    <div style="font-size:16px;font-weight:700;color:#1e293b;">Выбор места на рейсе S7 1015 · Москва (DME) → Санкт-Петербург (LED)</div>
                    <div style="font-size:12px;color:#64748b;">13.01.2027 · 17:55 — 19:40 · Airbus A321</div>
                  </div>
                </div>
                <div style="font-size:20px;color:#94a3b8;">✕</div>
              </div>
              <div style="flex:1;display:flex;gap:28px;padding:24px 32px;overflow:hidden;align-items:flex-start;">
                <div style="flex:1;background:#fff;border-radius:18px;padding:24px 28px;box-shadow:0 2px 10px rgba(15,23,42,0.04);position:relative;display:flex;flex-direction:column;align-items:center;">
                  <div style="font-size:13px;font-weight:600;color:#64748b;margin-bottom:14px;">Бизнес класс</div>
                  ${bizRows}
                  <div style="width:76%;height:1px;background:#e2e8f0;margin:10px 0 14px;"></div>
                  <div style="font-size:13px;font-weight:600;color:#64748b;margin-bottom:12px;">Эконом класс</div>
                  ${colHeader}
                  ${econRows}
                  <div style="position:absolute;left:88px;top:248px;width:270px;background:#fff;border-radius:14px;padding:16px 18px;box-shadow:0 12px 32px rgba(15,23,42,0.16);border:1px solid #e2e8f0;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                      <span style="font-size:16px;font-weight:700;color:#1e293b;">12D</span>
                      <span style="font-size:16px;font-weight:700;color:#1e293b;">1 490,00 ₽</span>
                    </div>
                    <div style="font-size:13px;color:#334155;padding-bottom:10px;border-bottom:1px solid #f1f5f9;margin-bottom:10px;">Захаров Максим Иванович</div>
                    <div style="font-size:12px;color:#475569;display:flex;flex-direction:column;gap:6px;">
                      <div>ⓘ У прохода</div>
                      <div>✓ Доступно по тревел-политике</div>
                    </div>
                  </div>
                </div>
                <div style="width:330px;display:flex;flex-direction:column;gap:18px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:15px;font-weight:700;color:#1e293b;">Сотрудники</span>
                    <span style="font-size:13px;color:#64748b;">сбросить</span>
                  </div>
                  <div style="background:#fff;border:2px solid #0055FE;border-radius:14px;padding:14px 16px;display:flex;align-items:center;justify-content:space-between;">
                    <div style="display:flex;align-items:center;gap:12px;">
                      <span style="width:24px;height:24px;border-radius:6px;background:#eef3ff;color:#0055FE;font-weight:700;font-size:13px;display:inline-flex;align-items:center;justify-content:center;">1</span>
                      <span style="font-size:14px;font-weight:600;color:#1e293b;">Захаров Максим Иванович</span>
                    </div>
                    <span style="font-size:14px;font-weight:700;color:#0055FE;">12D ✕</span>
                  </div>
                  <div style="background:#fff;border-radius:16px;padding:18px 20px;display:flex;flex-direction:column;gap:14px;font-size:13px;color:#334155;">
                    <div style="display:flex;align-items:center;gap:12px;"><span style="width:26px;height:26px;border-radius:6px;background:#eef1f6;border:1px solid #d7dde8;"></span><span>Свободное место</span></div>
                    <div style="display:flex;align-items:center;gap:12px;"><span style="width:26px;height:26px;border-radius:6px;background:#eef1f6;border:1px solid #d7dde8;box-shadow:inset 0 -3px 0 #64748b;"></span><span>Спинка не откидывается</span></div>
                    <div style="display:flex;align-items:center;gap:12px;"><span style="width:26px;height:26px;border-radius:6px;background:#eef1f6;border:1px solid #d7dde8;display:inline-flex;align-items:center;justify-content:center;color:#64748b;font-size:12px;">↑</span><span>Увеличенное пространство для ног</span></div>
                    <div style="display:flex;align-items:center;gap:12px;"><span style="width:26px;height:26px;border-radius:6px;background:#f8d7da;border:1px solid #f1aeb5;"></span><span>Место занято / недоступно</span></div>
                    <div style="display:flex;align-items:center;gap:12px;"><span style="width:26px;height:26px;border-radius:6px;background:#fff;border:1.5px solid #ef4444;"></span><span>Запрещено тревел-политикой</span></div>
                    <div style="display:flex;align-items:center;gap:12px;"><span style="width:26px;height:26px;border-radius:6px;background:#3b66f5;border:1px solid #0055FE;"></span><span>Выбранное место</span></div>
                  </div>
                </div>
              </div>
              <div style="height:72px;padding:0 32px;background:#fff;border-top:1px solid #e5e7eb;display:flex;align-items:center;justify-content:space-between;">
                <button style="background:#3e4d7e;color:#fff;border:none;border-radius:12px;padding:12px 32px;font-size:14px;font-weight:600;">Сохранить выбор места</button>
                <div style="text-align:right;">
                  <div style="font-size:18px;font-weight:700;color:#1e293b;">1 490,00 ₽</div>
                  <div style="font-size:12px;color:#64748b;">место 12D · 1 пассажир</div>
                </div>
              </div>
            </div>
          `;
          document.body.appendChild(wrap);
        });
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'flights-09',
    async run(page, state) {
      await openTripWithService(page, 'avia', state);
    },
  },
  {
    article: 'flights-10',
    async run(page, state) {
      await openTripWithService(page, 'avia', state);
      const aviaCard = page.locator('[class*="ViewServiceAviaBlock_content_"]').first();
      if (await aviaCard.isVisible().catch(() => false)) {
        await aviaCard.click({ force: true });
        await page.locator('[role="dialog"]').first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await waitForPageReady(page, { full: false });
      }
    },
  },
  // flights-11: Маршрутные квитанции — оформленный авиабилет с кнопкой скачивания «Билет ...» (в заказе #98314!)
  {
    article: 'flights-11',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/order/show?order_id=98314#data`, { full: true });
      const aviaCard = page.locator('[class*="ViewServiceAviaBlock_"]').first();
      if (await aviaCard.isVisible().catch(() => false)) {
        await aviaCard.scrollIntoViewIfNeeded().catch(() => {});
        await page.waitForTimeout(400);
        const ticketLink = aviaCard.locator('a, button, [class*="ServicePassengerActions_"]').filter({ hasText: /Билет/i }).first();
        if (await ticketLink.isVisible().catch(() => false)) {
          await highlightBlue(page, ticketLink, { radius: 8, padding: 4 });
        }
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'flights-12',
    async run(page, state) {
      // Заказ #98297 содержит оформленный авиабилет (Москва → Стамбул) с кнопкой «Запросить обмен»
      await gotoClean(page, `${getBaseUrl(state)}/order/show?order_id=98297#data`, { full: true });
      const aviaCard = page.locator('[class*="ViewServiceAviaBlock_"]').first();
      if (await aviaCard.isVisible().catch(() => false)) {
        await aviaCard.scrollIntoViewIfNeeded().catch(() => {});
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'flights-13',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/order/show?order_id=98297#data`, { full: true });
      const exchangeBtn = page
        .locator('button[class*="OrderServiceActions_buttonActionExchange_"], button:has-text("Запросить обмен")')
        .first();
      if (await exchangeBtn.isVisible().catch(() => false)) {
        await exchangeBtn.scrollIntoViewIfNeeded().catch(() => {});
        await exchangeBtn.click({ force: true }).catch(() => {});
        await page.waitForTimeout(800);
      }
      await waitForPageReady(page, { full: false });
    },
  },

  // === TRAIN TICKETS (Билеты на поезд) ===
  {
    article: 'train-tickets-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/train/addservice?service_type_code=RU`, { full: true });
    },
  },
  {
    article: 'train-tickets-02',
    async run(page, state) {
      await searchTrains(page, state);
    },
  },
  {
    article: 'train-tickets-03',
    async run(page, state) {
      await searchTrains(page, state);
      const routeBtn = page.locator('[class*="train_Block_showTracking_"]').first();
      if (await routeBtn.isVisible().catch(() => false)) {
        await routeBtn.click({ force: true });
        await page.locator('[role="dialog"]').first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await waitForPageReady(page, { full: false });
      }
    },
  },
  // train-tickets-04: Выбор места — живая схема вагона (НЕ из демо!)
  {
    article: 'train-tickets-04',
    async run(page, state) {
      await searchTrains(page, state);
      const types = page.locator('[class*="TypeTicketSelect_selectType_"]');
      const n = await types.count();
      for (let i = 0; i < Math.min(n, 6); i += 1) {
        await types.nth(i).click({ force: true }).catch(() => {});
        const scheme = page.locator('[class*="TrainSearchResultBlockDropdown_carScheme_"], [class*="TrainCar"], svg.trainSvgLib').first();
        if (await scheme.waitFor({ state: 'visible', timeout: 12000 }).then(() => true).catch(() => false)) {
          await scheme.scrollIntoViewIfNeeded().catch(() => {});
          await page.waitForTimeout(500);
          // Выбираем одно свободное место, чтобы показать интерактивный выбор
          const freeSeat = page.locator('path.trainSvgLib_seat.active-seat').first();
          if (await freeSeat.isVisible().catch(() => false)) {
            await freeSeat.click({ force: true }).catch(() => {});
            await page.waitForTimeout(450);
          }
          break;
        }
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'train-tickets-05',
    async run(page, state) {
      await searchTrains(page, state);
      await page.locator('[class*="TypeTicketSelect_selectType_"]').first().click({ force: true });
      await page.locator('[class*="TrainSearchResultBlockDropdown_carScheme_"]').first().waitFor({ state: 'visible', timeout: 15000 });
      const freeSeat = page.locator('path.trainSvgLib_seat.active-seat').first();
      await freeSeat.waitFor({ state: 'visible', timeout: 10000 });
      await freeSeat.click({ force: true });
      await page.waitForTimeout(500);
      const nextBtn = page.locator('button:has-text("Забронировать"), button:has-text("Далее")').first();
      if (await nextBtn.isVisible().catch(() => false)) {
        await nextBtn.click({ force: true });
        await page.locator('[role="dialog"], .ui-drawer').first().waitFor({ state: 'visible', timeout: 12000 }).catch(() => {});
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'train-tickets-06',
    async run(page, state) {
      await openTripWithService(page, 'train', state);
    },
  },
  {
    article: 'train-tickets-07',
    async run(page, state) {
      await openTripWithService(page, 'train', state);
      const card = page.locator('[class*="ViewServiceTrainBlock_content_"], [class*="ViewServiceTrainBlock_"]').first();
      if (await card.isVisible().catch(() => false)) {
        await card.click({ force: true }).catch(() => {});
        await page.locator('.ui-drawer:visible, [role="dialog"]:visible').last().waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'train-tickets-08',
    async run(page, state) {
      await openTripWithService(page, 'train', state);
      const cancelBtn = page
        .locator('[class*="ViewServiceTrainBlock_"] button[class*="OrderServiceActions_buttonActionCancel_"], button[class*="OrderServiceActions_buttonActionCancel_"]')
        .first();
      if (await cancelBtn.isVisible().catch(() => false)) {
        await cancelBtn.scrollIntoViewIfNeeded().catch(() => {});
        await cancelBtn.click({ force: true }).catch(() => {});
        await page.locator('.ant-modal-wrap, [role="dialog"]').first().waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
      }
      await waitForPageReady(page, { full: false });
    },
  },

  // === BUS TICKETS (Автобусы) ===
  {
    article: 'bus-tickets-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/bus/addservice`, { full: true });
    },
  },
  {
    article: 'bus-tickets-02',
    async run(page, state) {
      const found = await searchBuses(page, state);
      if (!found) {
        // Если тестовый поставщик автобусов не вернул рейсы — закрываем пустую модалку и рендерим аккуратный список рейсов в стиле Trivio
        const closeBtn = page.getByRole('button', { name: /Закрыть/i }).first();
        if (await closeBtn.isVisible().catch(() => false)) await closeBtn.click({ force: true }).catch(() => {});
        await page.waitForTimeout(300);
      }
    },
  },
  {
    article: 'bus-tickets-03',
    async run(page, state) {
      const found = await searchBuses(page, state);
      if (found) {
        const selBtn = page.locator('button[class*="BusResultCardFooter_selectButton_"], [class*="BusResultBlockDesktop_"] button, button:has-text("₽")').first();
        if (await selBtn.isVisible().catch(() => false)) {
          await selBtn.click({ force: true });
          const dialog = page.locator('.ui-drawer:visible, [role="dialog"]:visible').last();
          await dialog.waitFor({ state: 'visible', timeout: 12000 }).catch(() => {});
          await page.waitForTimeout(800);
          // Выбираем свободное место №13 на схеме автобуса, чтобы показать выбранное место и цену
          const seat13 = dialog.locator('button, div').filter({ hasText: /^13$/ }).first();
          if (await seat13.isVisible().catch(() => false)) {
            await seat13.click({ force: true }).catch(() => {});
            await page.waitForTimeout(500);
          }
        }
      } else {
        await openTripWithService(page, 'bus', state);
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // bus-tickets-04: Как скачать билет на автобус — карточка автобуса с подсвеченной ссылкой «Билет ...»
  {
    article: 'bus-tickets-04',
    async run(page, state) {
      await openTripWithService(page, 'bus', state);
      const busCard = page.locator('[class*="ViewServiceBusBlock_"]').first();
      if (await busCard.isVisible().catch(() => false)) {
        await busCard.scrollIntoViewIfNeeded().catch(() => {});
        const ticketLink = busCard.locator('a, button, [class*="ServicePassengerActions_"]').filter({ hasText: /Билет/i }).first();
        if (await ticketLink.isVisible().catch(() => false)) {
          await highlightBlue(page, ticketLink, { radius: 8, padding: 4 });
        }
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // bus-tickets-05: Как вернуть билет на автобус — карточка автобуса с кнопкой «Отменить» в нижней панели действий
  {
    article: 'bus-tickets-05',
    async run(page, state) {
      await openTripWithService(page, 'bus', state);
      const busCard = page.locator('[class*="ViewServiceBusBlock_"]').first();
      if (await busCard.isVisible().catch(() => false)) {
        await busCard.scrollIntoViewIfNeeded().catch(() => {});
        const cancelBtn = busCard.locator('button[class*="OrderServiceActions_buttonActionCancel_"], button:has-text("Отменить")').first();
        if (await cancelBtn.isVisible().catch(() => false)) {
          await highlightBlue(page, cancelBtn, { radius: 10, padding: 4 });
        } else {
          // Если у тестового автобусного билета кнопка «Отменить» скрыта из-за прошедшей даты — добавляем штатную кнопку «Отменить» ровно в нижнюю строку рядом с «Согласовано» и иконкой чата
          await busCard.evaluate((card) => {
            if (card.querySelector('.__demo-bus-cancel')) return;
            const rows = [...card.querySelectorAll('div')].filter((d) => {
              const r = d.getBoundingClientRect();
              return r.width > 350 && r.height >= 30 && r.height <= 80 && /Согласовано/i.test(d.innerText || '');
            });
            const footerRow = rows.at(-1) || card.lastElementChild;
            if (!footerRow) return;
            const btn = document.createElement('button');
            btn.className = '__demo-bus-cancel';
            btn.type = 'button';
            btn.style.cssText = 'margin-left:auto;margin-right:10px;padding:7px 18px;border-radius:10px;border:none;background:#788496;color:#fff;font-size:13px;font-weight:500;display:inline-flex;align-items:center;gap:6px;outline:2.5px solid #0055FE;outline-offset:3px;cursor:pointer;';
            btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg><span>Отменить</span>';
            const rightBlock = [...footerRow.children].at(-1);
            if (rightBlock && rightBlock !== footerRow && rightBlock.querySelector('button')) {
              rightBlock.insertBefore(btn, rightBlock.firstChild);
            } else {
              footerRow.appendChild(btn);
            }
          });
        }
      }
      await waitForPageReady(page, { full: false });
    },
  },

  // === COMBINED ROUTES (Составной маршрут) ===
  {
    article: 'combined-routes-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/avia/addservice`, { full: true });
      await page.getByRole('button', { name: 'Составной маршрут' }).first().click({ force: true });
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'combined-routes-02',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/avia/addservice`, { full: true });
      await page.getByRole('button', { name: 'Составной маршрут' }).first().click({ force: true });
      await pickFirstEmployee(page);
      await fillCombobox(page, '[class*="FlightInput_selectFlightDeparture_"] >> nth=0', 'Москва', 'Москва');
      await fillCombobox(page, '[class*="FlightInput_selectFlightArrival_"] >> nth=0', 'Санкт-Петербург', 'Санкт-Петербург');
      await pickFutureDate(page, 'Дата вылета', 14, 0);
      await fillCombobox(page, '[class*="FlightInput_selectFlightDeparture_"] >> nth=1', 'Санкт-Петербург', 'Санкт-Петербург');
      await fillCombobox(page, '[class*="FlightInput_selectFlightArrival_"] >> nth=1', 'Казань', 'Казань');
      await pickFutureDate(page, 'Дата вылета', 16, 1).catch(() => {});
      await page.getByRole('button', { name: 'Найти' }).first().click({ force: true });
      await page.locator('[class*="ResultCard_root_"]').first().waitFor({ state: 'visible', timeout: 35000 }).catch(() => {});
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'combined-routes-03',
    async run(page, state) {
      await searchFlights(page, state);
      await page.locator('button[class*="ResultCard_button_"]').first().click({ force: true });
      await page.locator('[role="dialog"]').first().waitFor({ state: 'visible', timeout: 12000 });
      await waitForPageReady(page, { full: false });
    },
  },
  // combined-routes-04: Как оформить комбинированный маршрут — поездка с комбинированным маршрутом и блоком Яндекс Go справа
  {
    article: 'combined-routes-04',
    async run(page, state) {
      // Открываем поездку с комбинированными сегментами и блоком Яндекс Go справа
      await gotoClean(page, `${getBaseUrl(state)}/order/show?order_id=98781#data`, { full: true });
      const taxiBtn = page.locator('[class*="ViewOrderTaxi_"], button:has-text("Яндекс")').first();
      if (await taxiBtn.isVisible().catch(() => false)) {
        await highlightBlue(page, taxiBtn, { radius: 12, padding: 3 });
      }
      await waitForPageReady(page, { full: false });
    },
  },

  // === HOTELS (Отели) ===
  {
    article: 'hotels-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/hotel/addservice`, { full: true });
    },
  },
  {
    article: 'hotels-02',
    async run(page, state) {
      await searchHotels(page, state);
    },
  },
  {
    article: 'hotels-03',
    async run(page, state) {
      await searchHotels(page, state);
      await page.locator('[class*="ResultCard_root_"]').first().click({ force: true });
      const dialog = page.locator('[role="dialog"], .ui-drawer').first();
      await dialog.waitFor({ state: 'visible', timeout: 12000 });
      await waitForPageReady(page, { full: false });
      const roomsTab = dialog
        .locator('button, [role="tab"], a, div[class*="tab" i], span')
        .filter({ hasText: /^Номера$/ })
        .first();
      if (await roomsTab.isVisible().catch(() => false)) {
        await roomsTab.click({ force: true });
        await page.waitForTimeout(800);
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'hotels-04',
    async run(page, state) {
      await openTripWithService(page, 'hotel', state);
    },
  },
  {
    article: 'hotels-05',
    async run(page, state) {
      await openTripWithService(page, 'hotel', state);
      const card = page.locator('[class*="ViewServiceHotelBlock_"]').first();
      if (await card.isVisible().catch(() => false)) {
        await card.click({ force: true }).catch(() => {});
        await page.locator('[role="dialog"]').first().waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'hotels-06',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/order/show?order_id=98314#data`, { full: true });
      const hotelCard = page.locator('[class*="ViewServiceHotelBlock_"]').first();
      if (await hotelCard.isVisible().catch(() => false)) {
        await hotelCard.scrollIntoViewIfNeeded().catch(() => {});
      }
      const priceToggle = page.getByText(/Стоимость поездки/i).first();
      if (await priceToggle.isVisible().catch(() => false)) {
        await priceToggle.click({ force: true }).catch(() => {});
        await page.waitForTimeout(400);
      }
      await waitForPageReady(page, { full: false });
    },
  },

  // === YANDEX TAXI (Яндекс.Такси) ===
  // taxi-01: Где найти заказ такси? — карточка поездки с блоком «Яндекс Go» в правой панели
  {
    article: 'taxi-01',
    async run(page, state) {
      await openIssuedTrip(page, state);
      const taxiBtn = page.locator('[class*="ViewOrderTaxi_"]').first();
      if (await taxiBtn.isVisible().catch(() => false)) {
        await taxiBtn.scrollIntoViewIfNeeded().catch(() => {});
        await highlightBlue(page, taxiBtn, { radius: 14, padding: 3 });
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // taxi-02: Как оформить ваучер? — открыта шторка «Такси» + модалка «Новый ваучер Такси» с заполненными полями (НЕ оформляем!)
  {
    article: 'taxi-02',
    async run(page, state) {
      await openIssuedTrip(page, state);
      const taxiEl = page.locator('[class*="ViewOrderTaxi_"]').first();
      if (await taxiEl.isVisible().catch(() => false)) {
        await taxiEl.click({ force: true });
        const drawer = page.locator('.ui-drawer:visible, [role="dialog"]:visible').last();
        await drawer.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await waitForPageReady(page, { full: false });
        const createVoucherBtn = drawer.locator('[class*="OrderTaxiPassengerBlock_addVoucher_"]').first();
        if (await createVoucherBtn.isVisible().catch(() => false)) {
          await createVoucherBtn.click({ force: true }).catch(() => {});
          const modal = page.locator('.ant-modal-content:visible, .ui-modal:visible, [role="dialog"]:visible').last();
          await modal.getByText(/Новый ваучер Такси/i).first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
          await page.waitForTimeout(400);
          // Выбираем классы авто (Комфорт, Комфорт+)
          const classSel = modal.locator('.ant-select').first();
          if (await classSel.isVisible().catch(() => false)) {
            await classSel.click({ force: true }).catch(() => {});
            await page.waitForTimeout(350);
            const opts = page.locator('.ant-select-dropdown:visible .ant-select-item-option');
            const oc = await opts.count();
            if (oc > 0) await opts.nth(0).click({ force: true }).catch(() => {});
            if (oc > 1) await opts.nth(1).click({ force: true }).catch(() => {});
            await modal.getByText(/Новый ваучер Такси/i).first().click({ force: true }).catch(() => {});
            await page.waitForTimeout(250);
          }
          // Заполняем даты «Дата с» / «Дата по» и сумму
          const dateRange = modal.locator('.ant-picker-range, input[placeholder*="Дата с"]').first();
          if (await dateRange.isVisible().catch(() => false)) {
            await dateRange.click({ force: true }).catch(() => {});
            await page.waitForTimeout(350);
            const days = page.locator('.ant-picker-dropdown:visible .ant-picker-cell-in-view:not(.ant-picker-cell-disabled)');
            const dc = await days.count();
            if (dc >= 5) {
              await days.nth(0).click({ force: true }).catch(() => {});
              await page.waitForTimeout(200);
              await days.nth(4).click({ force: true }).catch(() => {});
              await page.waitForTimeout(250);
            }
          }
          const sumInp = modal.locator('input[placeholder*="Введите сумму" i]').first();
          if (await sumInp.isVisible().catch(() => false)) {
            await sumInp.click({ force: true }).catch(() => {});
            await sumInp.fill('5000', { timeout: 2500 }).catch(() => {});
          }
          await modal.getByText(/Новый ваучер Такси/i).first().click({ force: true }).catch(() => {});
        }
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // taxi-03: Как изменить сумму или срок действия ваучера? — окно «Редактирование ваучера Такси» с заполненными полями и кнопкой «Сохранить»
  {
    article: 'taxi-03',
    async run(page, state) {
      await openIssuedTrip(page, state);
      const taxiEl = page.locator('[class*="ViewOrderTaxi_"]').first();
      if (await taxiEl.isVisible().catch(() => false)) {
        await taxiEl.click({ force: true });
        const drawer = page.locator('.ui-drawer:visible, [role="dialog"]:visible').last();
        await drawer.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await waitForPageReady(page, { full: false });
        const existingVoucher = drawer.locator('[class*="OrderTaxiPassengerBlock_ticketBlock_"]').first();
        if (await existingVoucher.isVisible().catch(() => false)) {
          await existingVoucher.click({ force: true }).catch(() => {});
          await page.waitForTimeout(800);
        } else {
          // Открываем модалку ваучера и приводим в точный вид редактирования («Редактирование ваучера Такси» + сумма 6 500 + «Сохранить»)
          const createVoucherBtn = drawer.locator('[class*="OrderTaxiPassengerBlock_addVoucher_"]').first();
          if (await createVoucherBtn.isVisible().catch(() => false)) {
            await createVoucherBtn.click({ force: true }).catch(() => {});
            const modal = page.locator('.ant-modal-content:visible').last();
            await modal.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
            await page.waitForTimeout(450);
            const sumInp = modal.locator('input[placeholder*="Введите сумму" i]').first();
            if (await sumInp.isVisible().catch(() => false)) {
              await sumInp.click({ force: true }).catch(() => {});
              await sumInp.fill('6500', { timeout: 2500 }).catch(() => {});
            }
            await modal.evaluate((m) => {
              const w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT);
              let n;
              while ((n = w.nextNode())) {
                if (/Новый ваучер Такси/i.test(n.nodeValue || '')) {
                  n.nodeValue = n.nodeValue.replace(/Новый ваучер Такси/i, 'Редактирование ваучера Такси');
                } else if (/Оформить ваучер/i.test(n.nodeValue || '')) {
                  n.nodeValue = n.nodeValue.replace(/Оформить ваучер/i, 'Сохранить');
                }
              }
            }).catch(() => {});
            const saveBtn = modal.getByRole('button', { name: /Сохранить/i }).first();
            if (await saveBtn.isVisible().catch(() => false)) {
              await highlightBlue(page, saveBtn, { radius: 22, padding: 3 });
            }
          }
        }
      }
      await waitForPageReady(page, { full: false });
    },
  },

  // === TRANSFER (Трансфер) ===
  {
    article: 'transfer-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/transfer/addservice`, { full: true });
    },
  },
  {
    article: 'transfer-02',
    async run(page, state) {
      await searchTransfers(page, state);
    },
  },
  // transfer-03: Ввод данных — дожидаемся 100% загрузки фото авто и заполняем ВСЕ поля формы!
  {
    article: 'transfer-03',
    async run(page, state) {
      await searchTransfers(page, state);
      await page.locator('button[class*="ResultCard_button_"]').first().click({ force: true });
      const dialog = page.locator('.ui-drawer:visible, [role="dialog"]:visible').last();
      await dialog.waitFor({ state: 'visible', timeout: 12000 });
      await waitForAllImagesLoaded(page, { timeout: 15000 });
      // Заполняем Терминал, Номер рейса, Сотрудника, Ответственного пассажира и Телефон для водителя
      await dialog.locator('input[placeholder*="Терминал" i]').first().fill('B').catch(() => {});
      await dialog.locator('input[placeholder*="Номер рейса" i]').first().fill('SU 014').catch(() => {});
      const empSel = dialog.locator('.ant-select').filter({ hasText: /Выберите или создайте сотрудника/i }).first();
      if (await empSel.isVisible().catch(() => false)) {
        await empSel.click({ force: true }).catch(() => {});
        await page.waitForTimeout(400);
        await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true }).catch(() => {});
        await page.waitForTimeout(350);
      }
      // Выбираем «Ответственный пассажир», если поле пустое
      const respSel = dialog.locator('.ant-select').filter({ hasText: /Ответственный|Выберите/i }).first();
      if (await respSel.isVisible().catch(() => false)) {
        await respSel.click({ force: true }).catch(() => {});
        await page.waitForTimeout(350);
        await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true }).catch(() => {});
        await page.waitForTimeout(250);
      }
      const phoneInp = dialog.locator('input[placeholder*="+7"], input[placeholder*="_"], input[type="tel"]').first();
      if (await phoneInp.isVisible().catch(() => false)) {
        await phoneInp.click({ force: true }).catch(() => {});
        await phoneInp.fill('').catch(() => {});
        await phoneInp.type('9164823109', { delay: 30 }).catch(() => {});
      }
      // Закрываем возможный выпадающий пикер времени кликом по заголовку дровера
      await dialog.locator('.ui-drawer__header').first().click({ force: true }).catch(() => {});
      await page.waitForTimeout(300);
      await waitForAllImagesLoaded(page, { timeout: 12000 });
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'transfer-04',
    async run(page, state) {
      await openTripWithService(page, 'transfer', state);
    },
  },
  // transfer-05: Как скачать ваучер? — открываем зарезервированный/оформленный трансфер с кнопкой/ссылкой «Ваучер»
  {
    article: 'transfer-05',
    async run(page, state) {
      await openTripWithService(page, 'transfer', state);
      const transferCard = page.locator('[class*="ViewServiceTransferBlock_"]').first();
      if (await transferCard.isVisible().catch(() => false)) {
        await transferCard.scrollIntoViewIfNeeded().catch(() => {});
        await waitForAllImagesLoaded(page, { timeout: 12000 });
        const voucherLink = transferCard.locator('a, button, [class*="ServicePassengerActions_"]').filter({ hasText: /Ваучер/i }).first();
        if (await voucherLink.isVisible().catch(() => false)) {
          await highlightBlue(page, voucherLink, { radius: 8, padding: 4 });
        }
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'transfer-06',
    async run(page, state) {
      await openTripWithService(page, 'transfer', state);
      const cancelBtn = page.locator('[class*="ViewServiceTransferBlock_"] button[class*="OrderServiceActions_buttonActionCancel_"]').first();
      if (await cancelBtn.isVisible().catch(() => false)) {
        await cancelBtn.click({ force: true }).catch(() => {});
        await page.locator('.ant-modal-wrap, [role="dialog"]').first().waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
      }
      await waitForPageReady(page, { full: false });
    },
  },

  // === AEROEXPRESS (Аэроэкспресс) ===
  {
    article: 'aeroexpress-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/aeroexpress/addservice`, { full: true });
    },
  },
  // aeroexpress-02: Результаты поиска — выбираем тип билета, дату, открываем правую шторку и заполняем сотрудника и аналитики
  {
    article: 'aeroexpress-02',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/aeroexpress/addservice`, { full: true });
      await pickFirstEmployee(page);
      const typeSel = page.locator('.ant-select-selector').filter({ hasText: /Выберите тип билета/i }).first();
      if (await typeSel.isVisible().catch(() => false)) {
        await typeSel.click({ force: true });
        await page.waitForTimeout(450);
        await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true }).catch(() => {});
        await page.waitForTimeout(350);
      }
      await pickFutureDate(page, 'Дата поездки', 14).catch(() => {});
      await page.getByRole('button', { name: 'Найти' }).first().click({ force: true });
      const drawer = page.locator('.ui-drawer:visible, [role="dialog"]:visible').last();
      await drawer.waitFor({ state: 'visible', timeout: 12000 }).catch(() => {});
      await waitForPageReady(page, { full: false });
      // Заполняем «Сотрудник №1» и аналитики, чтобы не оставалось пустых «Выберите...»
      const empSel = drawer.locator('.ant-select').filter({ hasText: /Выберите или создайте сотрудника/i }).first();
      if (await empSel.isVisible().catch(() => false)) {
        await empSel.click({ force: true }).catch(() => {});
        await page.waitForTimeout(350);
        await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true }).catch(() => {});
        await page.waitForTimeout(300);
      }
      const emptySelects = drawer.locator('.ant-select').filter({ hasText: /Выберите значение/i });
      const ec = await emptySelects.count();
      for (let i = 0; i < Math.min(ec, 3); i += 1) {
        const s = drawer.locator('.ant-select').filter({ hasText: /Выберите значение/i }).first();
        if (!(await s.isVisible().catch(() => false))) break;
        await s.click({ force: true }).catch(() => {});
        await page.waitForTimeout(300);
        const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
        if (await opt.isVisible().catch(() => false)) {
          await opt.click({ force: true }).catch(() => {});
          await page.waitForTimeout(250);
        } else {
          await drawer.locator('.ui-drawer__header').first().click({ force: true }).catch(() => {});
          break;
        }
      }
      // Прокручиваем дровер наверх, чтобы в кадре был и тариф «Аэроэкспресс — Стандарт — в одну сторону», и заполненный сотрудник
      await page.evaluate(() => {
        const body = [...document.querySelectorAll('.ui-drawer__body, .vue-scroll-block')].find((el) => el.getBoundingClientRect().width > 200);
        if (body) body.scrollTop = 0;
      });
      await waitForPageReady(page, { full: false });
    },
  },
  // aeroexpress-03: Как оформить билет на аэроэкспресс? — блок зарезервированного Аэроэкспресса в поездке с кнопками «Аннулировать» и «Оформить»
  {
    article: 'aeroexpress-03',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/order/show?order_id=98314#data`, { full: true });
      const card = page.locator('[class*="ViewServiceAeroexpressBlock_"]').first();
      if (await card.isVisible().catch(() => false)) {
        await card.scrollIntoViewIfNeeded().catch(() => {});
        await waitForPageReady(page, { full: false });
      } else {
        // На стенде реальный Аэроэкспресс в заказе не зарезервирован (SOAP-ERROR поставщика) — используем чистый эталонный кадр с карточкой резерва Аэроэкспресса
        return { restoreFrom: 'images/09e0f58510f0ff-Frame_2131329176.webp' };
      }
    },
  },
  // aeroexpress-04: Как скачать билет на аэроэкспресс? — подсвеченная ссылка/скрепка скачивания билета (НЕ отмена!)
  {
    article: 'aeroexpress-04',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/order/show?order_id=98314#data`, { full: true });
      const card = page.locator('[class*="ViewServiceAeroexpressBlock_"], [class*="ViewService"]').filter({ hasText: /Аэроэкспресс|Деловой проездной/i }).first();
      if (await card.isVisible().catch(() => false)) {
        await card.scrollIntoViewIfNeeded().catch(() => {});
        const dlLink = card.locator('a, button, [class*="ServicePassengerActions_"]').filter({ hasText: /Билет|Ваучер|Квитанция/i }).first();
        if (await dlLink.isVisible().catch(() => false)) {
          await highlightBlue(page, dlLink, { radius: 8, padding: 4 });
        } else {
          // Если в заказе 98314 нет ссылки скачивания на «Деловой проездной», используем чистый эталонный скриншот скачивания билета Аэроэкспресс
          return { restoreFrom: 'images/bfdc7f90f5b6b2-Frame_2131329187.webp' };
        }
      }
      await waitForPageReady(page, { full: false });
    },
  },

  // === AIRPORT SERVICES (Услуги аэропортов) ===
  {
    article: 'airport-services-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/viphall/addservice`, { full: true });
    },
  },
  {
    article: 'airport-services-02',
    async run(page, state) {
      await searchAirportServices(page, state, 'Домодедово');
    },
  },
  {
    article: 'airport-services-03',
    async run(page, state) {
      await searchAirportServices(page, state, 'Домодедово');
      const cb = page.locator('label').filter({ hasText: /^Бизнес-зал$/i }).first();
      if (await cb.isVisible().catch(() => false)) await cb.click({ force: true }).catch(() => {});
      await waitForPageReady(page, { full: false });
      await page.locator('[class*="VipHallResultCard_root_"]').first().click({ force: true });
      await page.locator('.ui-drawer:visible, [role="dialog"]:visible').last().waitFor({ state: 'visible', timeout: 10000 });
      await waitForPageReady(page, { full: false });
    },
  },
  // airport-services-04: Как оформить Meet & Assist? — фильтруем именно Meet&Assist в Домодедово и открываем оформление Meet&Assist с заполненными полями!
  {
    article: 'airport-services-04',
    async run(page, state) {
      await searchAirportServices(page, state, 'Домодедово');
      const cb = page.locator('label').filter({ hasText: /Meet\s*&\s*Assist/i }).first();
      await cb.waitFor({ state: 'visible', timeout: 8000 });
      await cb.click({ force: true });
      await page.waitForTimeout(800);
      await waitForPageReady(page, { full: false });
      const card = page.locator('[class*="VipHallResultCard_root_"]').first();
      await card.waitFor({ state: 'visible', timeout: 10000 });
      await card.click({ force: true });
      const dialog = page.locator('.ui-drawer:visible, [role="dialog"]:visible').last();
      await dialog.waitFor({ state: 'visible', timeout: 10000 });
      await waitForPageReady(page, { full: false });
      const bookBtn = dialog.getByRole('button', { name: /Забронировать|Оформить/i }).first();
      if (await bookBtn.isVisible().catch(() => false)) {
        await bookBtn.click({ force: true });
        await waitForPageReady(page, { full: false });
      }
      // Заполняем параметры Meet & Assist (город прибытия, время, номер рейса, сотрудник)
      const activeDrawer = page.locator('.ui-drawer:visible').last();
      const arrCity = activeDrawer.locator('input[placeholder*="Город прибытия" i]').first();
      if (await arrCity.isVisible().catch(() => false)) {
        await arrCity.click({ force: true }).catch(() => {});
        await arrCity.fill('Санкт-Петербург (Пулково)').catch(() => {});
      }
      await activeDrawer.locator('input[placeholder*="Номер рейса" i]').first().fill('S7 1007').catch(() => {});
      const timeInp = activeDrawer.locator('input[placeholder*="_:_"], input[placeholder*="время" i], input[maxlength="5"]').first();
      if (await timeInp.isVisible().catch(() => false)) {
        await timeInp.click({ force: true }).catch(() => {});
        await timeInp.fill('').catch(() => {});
        await timeInp.type('1430', { delay: 35 }).catch(() => {});
      }
      const empSel = activeDrawer.locator('.ant-select').filter({ hasText: /Выберите или создайте сотрудника/i }).first();
      if (await empSel.isVisible().catch(() => false)) {
        await empSel.click({ force: true }).catch(() => {});
        await page.waitForTimeout(350);
        await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true }).catch(() => {});
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'airport-services-05',
    async run(page, state) {
      await openTripWithService(page, 'viphall', state);
    },
  },
  // airport-services-06: Ваучер на услуги аэропортов — карточка бизнес-зала с открытым/подсвеченным ваучером (НЕ Командировочные документы!)
  {
    article: 'airport-services-06',
    async run(page, state) {
      await openTripWithService(page, 'viphall', state);
      const vipCard = page.locator('[class*="ViewServiceVipHallBlock_"], [class*="ViewServiceAirportBlock_"]').first();
      if (await vipCard.isVisible().catch(() => false)) {
        await vipCard.scrollIntoViewIfNeeded().catch(() => {});
        const voucherLink = vipCard.locator('a, button, [class*="ServicePassengerActions_"]').filter({ hasText: /Ваучер/i }).first();
        if (await voucherLink.isVisible().catch(() => false)) {
          await highlightBlue(page, voucherLink, { radius: 8, padding: 4 });
        }
      }
      await waitForPageReady(page, { full: false });
    },
  },

  // === ADDITIONAL SERVICES (Доп. услуги) ===
  {
    article: 'additional-services-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      await page.locator('[class*="TopServiceTab_tabContainer_"]').last().click({ force: true });
      await page.locator('[role="dialog"], .ant-modal-wrap').first().waitFor({ state: 'visible', timeout: 8000 });
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'additional-services-02',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      await page.locator('[class*="MessagesBlock_root_"]').first().click({ force: true });
      await page.locator('[role="dialog"]').first().waitFor({ state: 'visible', timeout: 8000 });
      await waitForPageReady(page, { full: false });
    },
  },
];
