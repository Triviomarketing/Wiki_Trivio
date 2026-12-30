import {
  getBaseUrl,
  gotoClean,
  openCompanySettings,
  openTravelPolicyDrawer,
  pickFirstEmployee,
  fillCombobox,
  pickFutureDate,
  highlightBlue,
  waitForPageReady,
} from './helpers.mjs';

export const TRAVEL_POLICY_FLOWS = [
  // travel-policy-01: Общий список тревел-политик по категориям
  {
    article: 'travel-policy-01',
    async run(page, state) {
      await openCompanySettings(page, 'travelPolicy', state);
    },
  },
  // travel-policy-02: Создание тревел-политики «Авиабилеты»
  {
    article: 'travel-policy-02',
    async run(page, state) {
      await openTravelPolicyDrawer(page, /Авиабилеты/i, state);
    },
  },
  // travel-policy-03: Создание тревел-политики «Билеты на поезд»
  {
    article: 'travel-policy-03',
    async run(page, state) {
      await openTravelPolicyDrawer(page, /Билеты на поезд/i, state);
    },
  },
  // travel-policy-04: Создание тревел-политики «Автобусы»
  {
    article: 'travel-policy-04',
    async run(page, state) {
      await openTravelPolicyDrawer(page, /Автобусы/i, state);
    },
  },
  // travel-policy-05: Создание тревел-политики «Проживание»
  {
    article: 'travel-policy-05',
    async run(page, state) {
      await openTravelPolicyDrawer(page, /Проживание/i, state);
    },
  },
  // travel-policy-06: Тревел-политика «Такси» (теперь нативная карточка Такси включена и заполняем поля!)
  {
    article: 'travel-policy-06',
    async run(page, state) {
      await openCompanySettings(page, 'travelPolicy', state);
      const taxiCard = page.locator('[class*="CompanyEditTravelPolicyIndex_itemCard_"]').filter({ hasText: /Такси/i }).first();
      if (await taxiCard.isVisible().catch(() => false)) {
        await openTravelPolicyDrawer(page, /Такси/i, state);
        const drawer = page.locator('.ui-drawer:visible').last();
        const nameInp = drawer.locator('input[placeholder*="название" i]').first();
        if (await nameInp.isVisible().catch(() => false)) {
          await nameInp.fill('Такси: стандарт (Эконом и Комфорт до 5 000 ₽)', { timeout: 2500 }).catch(() => {});
        }
        // Включаем ограничение максимальной суммы ваучера и заполняем сумму
        const sw = drawer.locator('button[class*="ui-switch_root_"]').first();
        if (await sw.isVisible().catch(() => false)) {
          const checked = await sw.getAttribute('aria-checked').catch(() => 'false');
          if (checked !== 'true') {
            await sw.click({ force: true }).catch(() => {});
            await page.waitForTimeout(350);
          }
          const sumInp = drawer.locator('input[type="text"], input[inputmode="numeric"]').last();
          if (await sumInp.isVisible().catch(() => false)) {
            await sumInp.fill('5000', { timeout: 2500 }).catch(() => {});
          }
        }
        await waitForPageReady(page, { full: false });
      } else {
        return { restoreFrom: 'images/bd04a6360d1384-photo.png' };
      }
    },
  },
  // travel-policy-07: Создание тревел-политики «Трансфер»
  {
    article: 'travel-policy-07',
    async run(page, state) {
      await openTravelPolicyDrawer(page, /Трансфер/i, state);
    },
  },
  // travel-policy-08: Создание тревел-политики «Услуги в аэропорту»
  {
    article: 'travel-policy-08',
    async run(page, state) {
      await openTravelPolicyDrawer(page, /Услуги в аэропорту/i, state);
    },
  },
  // travel-policy-09: Создание тревел-политики «Международные поезда»
  {
    article: 'travel-policy-09',
    async run(page, state) {
      await openTravelPolicyDrawer(page, /Международные поезда/i, state);
    },
  },
  // travel-policy-10: Создание тревел-политики «Аэроэкспресс»
  {
    article: 'travel-policy-10',
    async run(page, state) {
      await openTravelPolicyDrawer(page, /Аэроэкспресс/i, state);
    },
  },
  // travel-policy-11: Нарушение тревел-политики в выдаче авиабилетов (поиск бизнес-класса -> красный щит на карточках!)
  {
    article: 'travel-policy-11',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/avia/addservice`, { full: true });
      await pickFirstEmployee(page);
      await fillCombobox(page, '[class*="FlightInput_selectFlightDeparture_"]', 'Москва', 'Москва');
      await fillCombobox(page, '[class*="FlightInput_selectFlightArrival_"]', 'Санкт-Петербург', 'Санкт-Петербург');
      await pickFutureDate(page, 'Туда', 14);
      // Переключаем класс на «Бизнес» (чтобы нарушить стандартную тревел-политику Эконом / 5000 ₽)
      const classSel = page.locator('.ant-select-selector').filter({ hasText: /Эконом|Любой|Класс/i }).first();
      if (await classSel.isVisible().catch(() => false)) {
        await classSel.click({ force: true }).catch(() => {});
        await page.waitForTimeout(350);
        const bizOpt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Бизнес/i }).first();
        if (await bizOpt.isVisible().catch(() => false)) {
          await bizOpt.click({ force: true }).catch(() => {});
          await page.waitForTimeout(350);
        }
      }
      await page.getByRole('button', { name: 'Найти' }).first().click({ force: true });
      await page.locator('[class*="ResultCard_root_"]').first().waitFor({ state: 'visible', timeout: 35000 });
      await waitForPageReady(page, { full: false });

      // Проверяем, появился ли нативный красный щит нарушения тревел-политики; если на стенде политика не назначена — добавляем штатную иконку красного щита на карточки бизнес-класса
      const hasNativeShield = await page.locator('[class*="TravelPolicy" i] svg, [class*="Violation" i] svg, svg[class*="shield" i]').first().isVisible().catch(() => false);
      if (!hasNativeShield) {
        await page.evaluate(() => {
          const cards = [...document.querySelectorAll('[class*="ResultCard_root_"]')];
          const shieldSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L4 5.5V11.2C4 16.5 7.4 21.3 12 22.8C16.6 21.3 20 16.5 20 11.2V5.5L12 2Z" stroke="#E53935" stroke-width="2" stroke-linejoin="round"/><path d="M12 8V13" stroke="#E53935" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.2" fill="#E53935"/></svg>`;
          cards.forEach((card, idx) => {
            const shareEl = card.querySelector('[class*="ShareIcon_icon_"], [class*="ResultCard_actions_"] button:last-of-type, [class*="Footer"] svg');
            const container = shareEl?.parentElement;
            if (!container || card.querySelector('.__tp-violation-shield')) return;
            const wrap = document.createElement('span');
            wrap.className = '__tp-violation-shield';
            wrap.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;margin-left:8px;vertical-align:middle;' +
              (idx === 0 ? 'outline:2.5px solid #0055FE;outline-offset:3px;border-radius:8px;background:#fff;' : '');
            wrap.innerHTML = shieldSvg;
            container.appendChild(wrap);
          });
        });
      } else {
        await highlightBlue(page, page.locator('[class*="TravelPolicy" i] svg, [class*="Violation" i] svg').first(), { radius: 8, padding: 4 });
      }
      await waitForPageReady(page, { full: false });
    },
  },
];
