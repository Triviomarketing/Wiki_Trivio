import {
  getBaseUrl,
  gotoClean,
  waitForPageReady,
  waitForNoErrorToasts,
  waitForMapReady,
  waitForAllImagesLoaded,
  switchTripMode,
  acceptLeisureTermsIfPresent,
  scrollDrawerBody,
  fillCombobox,
  pickFutureDate,
} from './helpers.mjs';

async function fillNewTravelerForm(page) {
  const drawer = page.locator('.ui-drawer:visible').last();
  const tryFill = async (sel, val) => {
    const el = drawer.locator(sel).first();
    if (await el.isVisible().catch(() => false)) {
      await el.fill(val, { timeout: 2500 }).catch(() => {});
    }
  };
  await tryFill('input[placeholder="Фамилия"]', 'Соколова');
  await tryFill('input[placeholder="Имя"]', 'Анна');
  await tryFill('input[placeholder="Отчество"]', 'Викторовна');
  await tryFill('input[placeholder*="Фамилия на латинице" i]', 'SOKOLOVA');
  await tryFill('input[placeholder*="Имя на латинице" i]', 'ANNA');
  await tryFill('input[placeholder="дд.мм.гггг"]', '22.08.1990');
  await tryFill('input[placeholder*="example@" i], input[type="email"]', 'a.sokolova@vectortech.ru');
  const phoneInp = drawer.locator('input[placeholder*="_"], input[type="tel"]').first();
  if (await phoneInp.isVisible().catch(() => false)) {
    await phoneInp.click({ force: true, timeout: 2500 }).catch(() => {});
    await phoneInp.type('9164823110', { delay: 20, timeout: 4000 }).catch(() => {});
  }
  const polSel = drawer.locator('.ant-select').filter({ hasText: /не выбран/i }).first();
  if (await polSel.isVisible().catch(() => false)) {
    await polSel.click({ force: true, timeout: 2500 }).catch(() => {});
    await page.waitForTimeout(300);
    const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Женский/i }).first();
    if (await opt.isVisible().catch(() => false)) await opt.click({ force: true, timeout: 2500 }).catch(() => {});
    await page.waitForTimeout(250);
  }
  const citSel = drawer.locator('.ant-select').filter({ hasText: /не выбрано|Гражданство/i }).first();
  if (await citSel.isVisible().catch(() => false)) {
    await citSel.click({ force: true, timeout: 2500 }).catch(() => {});
    await page.waitForTimeout(300);
    const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /Российская Федерация|Россия/i }).first();
    if (await opt.isVisible().catch(() => false)) await opt.click({ force: true, timeout: 2500 }).catch(() => {});
    await page.waitForTimeout(250);
  }
}

async function enterLeisureMode(page, state) {
  await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
  await switchTripMode(page, 'leisure', state);
  await acceptLeisureTermsIfPresent(page);
  await waitForNoErrorToasts(page, { timeout: 4000 });
}

async function openLeisureTravelersPage(page, state) {
  await enterLeisureMode(page, state);
  const link = page.getByRole('link', { name: /Путешественники|Моя компания/i }).first();
  if (await link.isVisible().catch(() => false)) {
    await link.click({ force: true });
    await waitForPageReady(page, { full: true });
    await acceptLeisureTermsIfPresent(page);
  }
}

async function openLeisureProfileDrawer(page, state) {
  await enterLeisureMode(page, state);
  await page.locator('[class*="UserProfileMenu_userLogo_"]').first().click({ force: true });
  await page.getByRole('button', { name: /Открыть профиль/i }).first().click({ force: true });
  await page.locator('.ui-drawer:visible, [role="dialog"]:visible').last().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  await waitForPageReady(page, { full: false });
}

async function searchLeisureHotels(page, state) {
  await enterLeisureMode(page, state);
  await gotoClean(page, `${getBaseUrl(state)}/hotel/addservice`, { full: true });
  await acceptLeisureTermsIfPresent(page);
  // В режиме «Отпуск» индекс 0 — селект компании, индекс 1 — поле города (не завязываемся на текст плейсхолдера, т.к. он исчезает при вводе)
  await fillCombobox(page, '.ant-select__borderedBlock >> nth=1', 'Москва', 'Москва');
  await pickFutureDate(page, 'Дата заезда', 14);
  await pickFutureDate(page, 'Дата выезда', 16);
  // В режиме «Отпуск» обязательно выбрать «Гражданство гостя» (в командировке оно подставляется из профиля сотрудника)
  const countrySel = page.locator('[class*="Search_selectCountry_"]').first();
  if (await countrySel.isVisible().catch(() => false)) {
    await fillCombobox(page, '[class*="Search_selectCountry_"]', 'Россия', /Россия|Российская/i).catch(() => {});
  }
  await page.getByRole('button', { name: 'Найти' }).first().click({ force: true });
  await page.locator('[class*="ResultCard_root_"]').first().waitFor({ state: 'visible', timeout: 35000 });
  await waitForPageReady(page, { full: false });
}

export const VACATION_FLOWS = [
  // vacation-mode-01: Переключение в режим «Отпуск» (список поездок в режиме отдыха)
  {
    article: 'vacation-mode-01',
    async run(page, state) {
      await enterLeisureMode(page, state);
      await gotoClean(page, `${getBaseUrl(state)}/order/index`, { full: true });
      await acceptLeisureTermsIfPresent(page);
    },
  },
  // vacation-mode-02: Страница «Путешественники» в режиме «Отпуск»
  {
    article: 'vacation-mode-02',
    async run(page, state) {
      await openLeisureTravelersPage(page, state);
    },
  },
  // vacation-mode-03: Дровер «Новый путешественник» — основные данные (заполнены!)
  {
    article: 'vacation-mode-03',
    async run(page, state) {
      await openLeisureTravelersPage(page, state);
      const createBtn = page.locator('button[class*="CompanyEditPersonal"]').first();
      if (await createBtn.isVisible().catch(() => false)) {
        await createBtn.click({ force: true });
        await page.getByText(/Новый путешественник|Новый сотрудник/i).first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await waitForPageReady(page, { full: false });
        await fillNewTravelerForm(page);
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // vacation-mode-04: Дровер «Добавление документов» (паспорт РФ / загранпаспорт)
  {
    article: 'vacation-mode-04',
    async run(page, state) {
      await openLeisureTravelersPage(page, state);
      const createBtn = page.locator('button[class*="CompanyEditPersonal"]').first();
      if (await createBtn.isVisible().catch(() => false)) {
        await createBtn.click({ force: true });
        await page.getByText(/Новый путешественник|Новый сотрудник/i).first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await waitForPageReady(page, { full: false });
        await fillNewTravelerForm(page);
        await scrollDrawerBody(page, { toBottom: true });
        // Кликаем именно «+ добавить» в строке «Документы»
        const docRowAdd = page.locator('.ui-drawer:visible div').filter({ hasText: /^Документы/ }).locator('button, a, span').filter({ hasText: /добавить/i }).first();
        if (await docRowAdd.isVisible().catch(() => false)) {
          await docRowAdd.click({ force: true }).catch(() => {});
        } else {
          await page.locator('.ui-drawer:visible').getByText(/^\+?\s*добавить$/i).first().click({ force: true }).catch(() => {});
        }
        await page.waitForTimeout(800);
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // vacation-mode-05: Дровер «Новый путешественник» — секция «Документы» и «Бонусные карты» (с заполненными данными)
  {
    article: 'vacation-mode-05',
    async run(page, state) {
      await openLeisureTravelersPage(page, state);
      const createBtn = page.locator('button[class*="CompanyEditPersonal"]').first();
      if (await createBtn.isVisible().catch(() => false)) {
        await createBtn.click({ force: true });
        await page.getByText(/Новый путешественник|Новый сотрудник/i).first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await waitForPageReady(page, { full: false });
        await fillNewTravelerForm(page);
        await scrollDrawerBody(page, { toBottom: true });
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // vacation-mode-06: Редактирование профиля путешественника (открываем форму редактирования по иконке карандаша)
  {
    article: 'vacation-mode-06',
    async run(page, state) {
      await openLeisureProfileDrawer(page, state);
      const drawer = page.locator('.ui-drawer:visible').last();
      const editBtn = drawer.locator('[class*="UserViewBlock"] button, button[title*="Редактировать" i], button:has-text("Редактировать")').first();
      if (await editBtn.isVisible().catch(() => false)) {
        await editBtn.click({ force: true }).catch(() => {});
        await page.waitForTimeout(700);
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // vacation-mode-07: Добавление банковской карты в режиме «Отпуск» (убираем жёлтый баннер «Тестовый режим» и дожидаемся формы карты)
  {
    article: 'vacation-mode-07',
    async run(page, state) {
      await openLeisureProfileDrawer(page, state);
      await scrollDrawerBody(page, { toBottom: true });
      const drawer = page.locator('.ui-drawer:visible, [role="dialog"]:visible').last();
      const addCard = drawer.getByText(/добавить/i).last();
      if (await addCard.isVisible().catch(() => false)) {
        await addCard.click({ force: true }).catch(() => {});
        await page.waitForTimeout(2500);
      }
      // Скрываем жёлтый баннер «Тестовый режим» внутри CloudPayments iframe, чтобы осталась только чистая нативная форма добавления карты
      for (const frame of page.frames()) {
        await frame.evaluate(() => {
          document.querySelectorAll('div, section, aside, p').forEach((el) => {
            if (/Тестовый режим/i.test(el.innerText || '') && el.getBoundingClientRect().height < 160) {
              el.style.setProperty('display', 'none', 'important');
            }
          });
        }).catch(() => {});
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // vacation-mode-09: Профиль со списком платёжных карт и кнопкой удаления
  {
    article: 'vacation-mode-09',
    async run(page, state) {
      await openLeisureProfileDrawer(page, state);
      await scrollDrawerBody(page, { toBottom: true });
      await waitForPageReady(page, { full: false });
    },
  },
  // vacation-mode-10: Форма поиска проживания в режиме «Отпуск» (заполнена!)
  {
    article: 'vacation-mode-10',
    async run(page, state) {
      await enterLeisureMode(page, state);
      await gotoClean(page, `${getBaseUrl(state)}/hotel/addservice`, { full: true });
      await acceptLeisureTermsIfPresent(page);
      await fillCombobox(page, '.ant-select__borderedBlock >> nth=1', 'Москва', 'Москва').catch(() => {});
      await pickFutureDate(page, 'Дата заезда', 14).catch(() => {});
      await pickFutureDate(page, 'Дата выезда', 16).catch(() => {});
      const countrySel = page.locator('[class*="Search_selectCountry_"]').first();
      if (await countrySel.isVisible().catch(() => false)) {
        await fillCombobox(page, '[class*="Search_selectCountry_"]', 'Россия', /Россия|Российская/i).catch(() => {});
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // vacation-mode-11: Выдача отелей с картой в режиме «Отпуск»
  {
    article: 'vacation-mode-11',
    async run(page, state) {
      await searchLeisureHotels(page, state);
      await waitForMapReady(page, { timeout: 15000 });
      await waitForAllImagesLoaded(page, { timeout: 12000 });
    },
  },
  // vacation-mode-12: Шторка отеля на вкладке «Номера» в режиме «Отпуск» (дожидаемся полной загрузки номеров без скелетонов!)
  {
    article: 'vacation-mode-12',
    async run(page, state) {
      await searchLeisureHotels(page, state);
      const onlineCb = page.locator('label').filter({ hasText: /онлайн подтверждение/i }).first();
      if (await onlineCb.isVisible().catch(() => false)) {
        await onlineCb.click({ force: true }).catch(() => {});
        await page.waitForTimeout(800);
      }
      const hotelCard = page.locator('[class*="ResultCard_root_"]').filter({ hasText: /DoubleTree|Лотте|Radisson|Marriott|Novotel/i }).first();
      if (await hotelCard.isVisible().catch(() => false)) {
        await hotelCard.click({ force: true });
      } else {
        await page.locator('[class*="ResultCard_root_"]').first().click({ force: true });
      }
      await page.getByText(/^Номера$/).first().waitFor({ state: 'visible', timeout: 12000 }).catch(() => {});
      const roomsTab = page.locator('button, [role="tab"], a, span').filter({ hasText: /^Номера$/ }).first();
      if (await roomsTab.isVisible().catch(() => false)) await roomsTab.click({ force: true });
      // Ждём появления реальных кнопок «Забронировать» на карточках номеров (чтобы не снять скелетоны!)
      await page.locator('.ui-drawer:visible button:has-text("Забронировать")').first().waitFor({ state: 'visible', timeout: 25000 }).catch(() => {});
      await waitForAllImagesLoaded(page, { timeout: 12000 });
      await waitForPageReady(page, { full: false });
    },
  },
  // vacation-mode-13: Шторка «Оформление услуги» (клик по активной кнопке «Забронировать», НЕ бронируем!)
  {
    article: 'vacation-mode-13',
    async run(page, state) {
      await searchLeisureHotels(page, state);
      const onlineCb = page.locator('label').filter({ hasText: /онлайн подтверждение/i }).first();
      if (await onlineCb.isVisible().catch(() => false)) {
        await onlineCb.click({ force: true }).catch(() => {});
        await page.waitForTimeout(800);
      }
      const hotelCard = page.locator('[class*="ResultCard_root_"]').filter({ hasText: /DoubleTree|Лотте|Radisson|Marriott|Novotel/i }).first();
      if (await hotelCard.isVisible().catch(() => false)) {
        await hotelCard.click({ force: true });
      } else {
        await page.locator('[class*="ResultCard_root_"]').first().click({ force: true });
      }
      await page.getByText(/^Номера$/).first().waitFor({ state: 'visible', timeout: 12000 }).catch(() => {});
      const roomsTab = page.locator('button, [role="tab"], a, span').filter({ hasText: /^Номера$/ }).first();
      if (await roomsTab.isVisible().catch(() => false)) {
        await roomsTab.click({ force: true });
      }
      const bookBtn = page.locator('.ui-drawer:visible button:not([disabled])').filter({ hasText: /Забронировать/i }).first();
      await bookBtn.waitFor({ state: 'visible', timeout: 25000 }).catch(() => {});
      if (await bookBtn.isVisible().catch(() => false)) {
        await bookBtn.click({ force: true });
        await page.waitForTimeout(1500);
      }
      await waitForAllImagesLoaded(page, { timeout: 12000 });
      await waitForPageReady(page, { full: false });
    },
  },
  // vacation-mode-14: Карточка поездки / фильтры поездок в режиме «Отпуск»
  {
    article: 'vacation-mode-14',
    async run(page, state) {
      await enterLeisureMode(page, state);
      await gotoClean(page, `${getBaseUrl(state)}/order/index`, { full: true });
      await acceptLeisureTermsIfPresent(page);
      // Открываем панель фильтров/поездок или первую карточку поездки
      const filterBtn = page.locator('button[class*="OrderListFilter"], [class*="OrderList"] button').last();
      const selectBtn = page.locator('.ant-select-selector').filter({ hasText: /Все поездки/i }).first();
      if (await selectBtn.isVisible().catch(() => false)) {
        await selectBtn.click({ force: true }).catch(() => {});
        await page.waitForTimeout(400);
      } else if (await filterBtn.isVisible().catch(() => false)) {
        await filterBtn.click({ force: true }).catch(() => {});
        await page.waitForTimeout(400);
      }
      await waitForPageReady(page, { full: false });
    },
  },
];
