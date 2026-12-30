import {
  DEFAULT_COMPANY_ID,
  getBaseUrl,
  gotoClean,
  waitForPageReady,
  highlightBlue,
  closeDialogs,
  openCompanySettings,
  openOtherSettingDrawer,
  openCreateTripDrawer,
  scrollDrawerBody,
} from './helpers.mjs';

async function selectDrawerOption(page, selectIndex, optionRegex) {
  const sel = page.locator('.ui-drawer__body .ant-select').nth(selectIndex);
  if (!(await sel.isVisible().catch(() => false))) return false;
  await sel.click({ force: true }).catch(() => {});
  await page.waitForTimeout(350);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: optionRegex }).first();
  if (await opt.isVisible().catch(() => false)) {
    await opt.click({ force: true }).catch(() => {});
    await page.waitForTimeout(350);
    return true;
  }
  await page.locator('.ui-drawer__header').first().click({ force: true }).catch(() => {});
  return false;
}

function financeUrl(state, action) {
  const cid = state.companyId || DEFAULT_COMPANY_ID;
  return `${getBaseUrl(state)}/finance/finances?action=${action}&companyId=${cid}`;
}

export const ADMIN_FLOWS = [
  // === FINANCES (Финансы: 6 скриншотов) ===
  {
    article: 'finances-01',
    async run(page, state) {
      await gotoClean(page, financeUrl(state, 'invoices'), { full: true });
    },
  },
  {
    article: 'finances-02',
    async run(page, state) {
      // Вкладка «Счета» с заполненной таблицей счетов и открытым фильтром «Все счета / Неоплаченные / Просроченные»
      await gotoClean(page, financeUrl(state, 'invoices'), { full: true });
      const filterSelect = page.locator('[class*="FinanceInvoiceFilter_filterSelect_"] .ant-select-selector, .ant-select-selector').filter({ hasText: /Все счета/i }).first();
      if (await filterSelect.isVisible().catch(() => false)) {
        await filterSelect.click({ force: true }).catch(() => {});
        await page.waitForTimeout(450);
        await highlightBlue(page, filterSelect, { radius: 12, padding: 2 });
        const dropdown = page.locator('.ant-select-dropdown:visible').first();
        if (await dropdown.isVisible().catch(() => false)) {
          await highlightBlue(page, dropdown, { radius: 12, padding: 1 });
        }
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'finances-03',
    async run(page, state) {
      await gotoClean(page, financeUrl(state, 'acts'), { full: true });
    },
  },
  {
    article: 'finances-04',
    async run(page, state) {
      await gotoClean(page, financeUrl(state, 'reports'), { full: true });
      // Заполняем период и жмём «Сформировать»
      const formBtn = page.getByRole('button', { name: /Сформировать/i }).last();
      const dateInputs = page.locator('input[placeholder*="Дата"], .ant-picker input');
      if ((await dateInputs.count()) >= 2) {
        await dateInputs.nth(0).click({ force: true }).catch(() => {});
        await page.waitForTimeout(300);
        const firstDay = page.locator('.ant-picker-dropdown:visible .ant-picker-cell-in-view:not(.ant-picker-cell-disabled)').first();
        if (await firstDay.isVisible().catch(() => false)) await firstDay.click({ force: true }).catch(() => {});
        await page.waitForTimeout(250);
        const lastDay = page.locator('.ant-picker-dropdown:visible .ant-picker-cell-in-view:not(.ant-picker-cell-disabled)').last();
        if (await lastDay.isVisible().catch(() => false)) await lastDay.click({ force: true }).catch(() => {});
        await page.waitForTimeout(250);
      }
      if (await formBtn.isVisible().catch(() => false)) {
        await formBtn.click({ force: true }).catch(() => {});
        await waitForPageReady(page, { full: false });
      }
    },
  },
  {
    article: 'finances-05',
    async run(page, state) {
      await gotoClean(page, financeUrl(state, 'invoices'), { full: true });
      const btn = page.locator('[class*="FinanceNavigation_navItem_"]').filter({ hasText: /акт-сверки/i }).first();
      await btn.waitFor({ state: 'visible', timeout: 10000 });
      await btn.click({ force: true });
      await page.getByText(/Укажите период для формирования документа|Акт-сверки|Акт сверки/i).last().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'finances-06',
    async run(page, state) {
      await gotoClean(page, financeUrl(state, 'invoices'), { full: true });
      const btn = page.locator('[class*="FinanceNavigation_navItem_"]').filter({ hasText: /счёт на аванс|счет на аванс/i }).first();
      await btn.waitFor({ state: 'visible', timeout: 10000 });
      await btn.click({ force: true });
      await page.getByText(/Укажите желаемую сумму аванса|Счёт на аванс|Счет на аванс/i).last().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
      await waitForPageReady(page, { full: false });
    },
  },

  // === REPORTS (Отчеты / Аналитика /report/*: 7 скриншотов) ===
  {
    article: 'reports-01',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/report/transactions`, { full: true });
      // Заполняем диапазон «Дата с:» и «Дата по:» в .ant-picker-range и обводим фирменным синим Trivio (#0055FE)
      const rangePicker = page.locator('.ant-picker-range').first();
      if (await rangePicker.isVisible().catch(() => false)) {
        await rangePicker.click({ force: true }).catch(() => {});
        await page.waitForTimeout(400);
        const days = page.locator('.ant-picker-dropdown:visible .ant-picker-panel').first().locator('.ant-picker-cell-in-view:not(.ant-picker-cell-disabled)');
        const cnt = await days.count();
        if (cnt >= 15) {
          await days.nth(0).click({ force: true }).catch(() => {});
          await page.waitForTimeout(250);
          await days.nth(14).click({ force: true }).catch(() => {});
          await page.waitForTimeout(350);
        }
        // Снимаем возможную красную рамку валидации и ставим точную синюю обводку #0055FE
        await rangePicker.evaluate((el) => {
          el.classList.remove('ant-picker-status-error');
          el.style.setProperty('border-color', '#0055FE', 'important');
          el.style.setProperty('box-shadow', '0 0 0 2px rgba(0, 85, 254, 0.18)', 'important');
          el.style.setProperty('outline', '2.5px solid #0055FE', 'important');
          el.style.setProperty('outline-offset', '2px', 'important');
          el.style.setProperty('border-radius', '14px', 'important');
        }).catch(() => {});
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'reports-02',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/report/common`, { full: true });
    },
  },
  {
    article: 'reports-03',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/report/common`, { full: true });
      const link = page.locator('a[href*="#sumByServiceType"]').first();
      if (await link.isVisible().catch(() => false)) {
        await link.click({ force: true });
      } else {
        await page.evaluate(() => window.scrollTo(0, 900));
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'reports-04',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/report/common`, { full: true });
      const link = page.locator('a[href*="#averageDepthDynamic"]').first();
      if (await link.isVisible().catch(() => false)) {
        await link.click({ force: true });
      } else {
        await page.evaluate(() => window.scrollTo(0, 1950));
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'reports-05',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/report/common`, { full: true });
      const link = page.locator('a[href*="#transactionTypeRatioDynamic"]').first();
      if (await link.isVisible().catch(() => false)) {
        await link.click({ force: true });
      } else {
        await page.evaluate(() => window.scrollTo(0, 2650));
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'reports-06',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/report/common`, { full: true });
      const link = page.locator('a[href*="#travelPolicyDynamics"]').first();
      if (await link.isVisible().catch(() => false)) {
        await link.click({ force: true });
      } else {
        await page.evaluate(() => window.scrollTo(0, 3350));
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'reports-07',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/report/common`, { full: true });
      const link = page.locator('a[href*="#carbonFootprintPeriods"]').first();
      if (await link.isVisible().catch(() => false)) {
        await link.click({ force: true });
      } else {
        await page.evaluate(() => window.scrollTo(0, 4200));
      }
      await waitForPageReady(page, { full: false });
    },
  },

  // === EMPLOYEES (Сотрудники: 5 скриншотов) ===
  {
    article: 'employees-01',
    async run(page, state) {
      await openCompanySettings(page, 'personal', state);
    },
  },
  // employees-02: 2-й слайд «Как искать сотрудника» — открытый фильтр «С доступом и без / С доступом»
  {
    article: 'employees-02',
    async run(page, state) {
      await openCompanySettings(page, 'personal', state);
      const accessFilter = page.locator('.ant-select-selector').filter({ hasText: /С доступом и без/i }).first();
      if (await accessFilter.isVisible().catch(() => false)) {
        await accessFilter.click({ force: true }).catch(() => {});
        await page.waitForTimeout(450);
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // employees-03: «Как создать карточку сотрудника» — попап «Новый сотрудник» с заполненными полями
  {
    article: 'employees-03',
    async run(page, state) {
      await openCompanySettings(page, 'personal', state);
      // Синяя круглая кнопка 👤+ именно внутри раздела Сотрудники (не «Создать поездку» в шапке!)
      const addEmpBtn = page.locator('button[class*="CompanyEditPersonalIndex_circleButton_"].ui-button_typePrimary_yxPge, button[class*="CompanyEditPersonalIndex_circle"]').first();
      await addEmpBtn.waitFor({ state: 'visible', timeout: 10000 });
      await addEmpBtn.click({ force: true });
      const drawer = page.locator('.ui-drawer:visible').last();
      await drawer.waitFor({ state: 'visible', timeout: 10000 });
      await waitForPageReady(page, { full: false });

      // Заполняем все основные поля нового сотрудника реалистичными данными (с короткими таймаутами)
      const tryFill = async (sel, val) => {
        const el = drawer.locator(sel).first();
        if (await el.isVisible().catch(() => false)) {
          await el.fill(val, { timeout: 2500 }).catch(() => {});
        }
      };
      await tryFill('input[placeholder="Фамилия"]', 'Орлов');
      await tryFill('input[placeholder="Имя"]', 'Дмитрий');
      await tryFill('input[placeholder="Отчество"]', 'Сергеевич');
      await tryFill('input[placeholder*="Фамилия на латинице" i]', 'ORLOV');
      await tryFill('input[placeholder*="Имя на латинице" i]', 'DMITRII');
      const dobInp = drawer.locator('input[placeholder="дд.мм.гггг"]').first();
      if (await dobInp.isVisible().catch(() => false)) {
        await dobInp.click({ force: true, timeout: 2500 }).catch(() => {});
        await dobInp.fill('14.05.1991', { timeout: 2500 }).catch(() => {});
        await page.keyboard.press('Enter').catch(() => {});
      }
      await tryFill('input[placeholder*="example@" i], input[type="email"]', 'd.orlov@vectortech.ru');
      const phoneInp = drawer.locator('input[placeholder*="_"], input[type="tel"]').first();
      if (await phoneInp.isVisible().catch(() => false)) {
        await phoneInp.click({ force: true, timeout: 2500 }).catch(() => {});
        await phoneInp.type('9165554218', { delay: 20, timeout: 4000 }).catch(() => {});
      }
      // Выбираем Отдел, Пол = Мужской, Гражданство = Российская Федерация
      const pickSelect = async (filterRe, optRe) => {
        const sel = drawer.locator('.ant-select').filter({ hasText: filterRe }).first();
        if (await sel.isVisible().catch(() => false)) {
          await sel.click({ force: true, timeout: 2500 }).catch(() => {});
          await page.waitForTimeout(300);
          const opt = optRe
            ? page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: optRe }).first()
            : page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
          if (await opt.isVisible().catch(() => false)) {
            await opt.click({ force: true, timeout: 2500 }).catch(() => {});
            await page.waitForTimeout(250);
          } else {
            await drawer.locator('.ui-drawer__header').first().click({ force: true }).catch(() => {});
          }
        }
      };
      await pickSelect(/Выберите отдел/i, null);
      await pickSelect(/не выбран/i, /Мужской/i);
      await pickSelect(/не выбрано/i, /Российская Федерация|Россия/i);
      await tryFill('input[placeholder*="Табельный" i]', 'VT-0418');
      await tryFill('input[placeholder*="Должность" i]', 'Руководитель проектов');
      await drawer.locator('.ui-drawer__header').first().click({ force: true }).catch(() => {});
      await waitForPageReady(page, { full: false });
    },
  },
  // employees-04: «Как подгружать данные о сотрудниках» — обводка круглой иконки импорта/выгрузки
  {
    article: 'employees-04',
    async run(page, state) {
      await openCompanySettings(page, 'personal', state);
      const importBtn = page.locator('button[class*="CompanyEditPersonalIndex_smallCircle"]').first();
      if (await importBtn.isVisible().catch(() => false)) {
        await highlightBlue(page, importBtn, { radius: 999, padding: 4, borderWidth: 3 });
        // Добавляем наглядную подсказку рядом с обведённой иконкой импорта/выгрузки
        await importBtn.hover().catch(() => {});
        await page.waitForTimeout(500);
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // employees-05: «Мильные карты» — профиль сотрудника (чистое имя!) прокручен к блокам бонусных карт авиакомпаний и РЖД
  {
    article: 'employees-05',
    async run(page, state) {
      await openCompanySettings(page, 'personal', state);
      const firstEmp = page.locator('[class*="CompanyEditListItem_"], [class*="UserListItem"]').filter({ hasText: /Соколов|Смирнова|Петрова/ }).first();
      if (await firstEmp.isVisible().catch(() => false)) {
        await firstEmp.click({ force: true });
        await page.locator('.ui-drawer:visible').last().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await waitForPageReady(page, { full: false });
        // Прокручиваем дровер так, чтобы «Бонусные карты авиакомпаний» и «Бонусные карты ЖД» были в центре кадра
        await page.evaluate(() => {
          const body = [...document.querySelectorAll('.ui-drawer__body, .vue-scroll-block')].find(
            (el) => el.getBoundingClientRect().width > 200 && el.scrollHeight > el.clientHeight + 20
          );
          const bonusEl = [...document.querySelectorAll('.ui-drawer *')].find(
            (el) => el.children.length === 0 && /Бонусные карты авиакомпаний/i.test((el.textContent || '').trim())
          );
          if (body && bonusEl) {
            const bRect = body.getBoundingClientRect();
            const tRect = bonusEl.getBoundingClientRect();
            body.scrollTop = Math.max(0, body.scrollTop + (tRect.top - bRect.top) - 220);
          } else if (body) {
            body.scrollTop = Math.round(body.scrollHeight * 0.45);
          }
        });
        await page.waitForTimeout(450);
        await waitForPageReady(page, { full: false });
      }
    },
  },

  // === DEPARTMENTS (Отделы: 3 скриншота) ===
  {
    article: 'departments-01',
    async run(page, state) {
      await openCompanySettings(page, 'employee', state);
    },
  },
  {
    article: 'departments-02',
    async run(page, state) {
      await openCompanySettings(page, 'employee', state);
      const createBtn = page.getByRole('button', { name: /^Создать$/ }).first();
      await createBtn.waitFor({ state: 'visible', timeout: 8000 });
      await createBtn.click({ force: true });
      await page.locator('[role="dialog"], .ui-drawer').first().waitFor({ state: 'visible', timeout: 8000 });
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'departments-03',
    async run(page, state) {
      await openCompanySettings(page, 'employee', state);
      const firstDept = page.locator('[class*="CompanyEditListItem_"], div[role="button"], li, div').filter({ hasText: /Отдел продаж/ }).last();
      if (await firstDept.isVisible().catch(() => false)) {
        await firstDept.click({ force: true });
        await page.locator('[role="dialog"], .ui-drawer').first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
      } else {
        await page.getByRole('button', { name: /^Создать$/ }).first().click({ force: true });
        await page.locator('[role="dialog"], .ui-drawer').first().waitFor({ state: 'visible', timeout: 8000 });
      }
      await scrollDrawerBody(page, { top: 260 });
      await waitForPageReady(page, { full: false });
    },
  },

  // === ANALYTICS / COST CENTERS (Аналитики в «Моей компании»: 5 скриншотов) ===
  {
    article: 'analytics-01',
    async run(page, state) {
      await openCompanySettings(page, 'analytics', state);
    },
  },
  // analytics-02: Центры затрат — полностью заполненная форма (Категория=Центр затрат, Тип=Список, Обязательность=Да, Активность=Да + значения)
  {
    article: 'analytics-02',
    async run(page, state) {
      await openCompanySettings(page, 'analytics', state);
      const createBtn = page.getByRole('button', { name: /^Создать$/ }).first();
      if (await createBtn.isVisible().catch(() => false)) {
        await createBtn.click({ force: true });
        await page.getByText(/Создание аналитики/i).first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await waitForPageReady(page, { full: false });

        const titleInput = page.locator('.ui-drawer__body input[placeholder*="название" i]').first();
        if (await titleInput.isVisible().catch(() => false)) {
          await titleInput.fill('Проект / Центр затрат').catch(() => {});
        }
        await selectDrawerOption(page, 0, /Центр затрат/i);
        await selectDrawerOption(page, 1, /Список/i);
        await selectDrawerOption(page, 2, /^Да$/i);
        await selectDrawerOption(page, 3, /^Да$/i);

        // Заполняем 3 значения центра затрат и выбираем руководителей
        const addVal = page.locator('.ui-drawer__body').getByText(/^добавить$/i).first();
        if (await addVal.isVisible().catch(() => false)) {
          await addVal.click({ force: true }).catch(() => {});
          await page.waitForTimeout(250);
          await addVal.click({ force: true }).catch(() => {});
          await page.waitForTimeout(250);
        }
        const valInputs = page.locator('.ui-drawer__body input[placeholder*="значение" i]');
        const sampleVals = ['Корпоративные продажи (РФ)', 'Внедрение ERP-платформы', 'Региональный маркетинг'];
        const vCnt = await valInputs.count();
        for (let i = 0; i < Math.min(vCnt, sampleVals.length); i += 1) {
          await valInputs.nth(i).fill(sampleVals[i]).catch(() => {});
        }
        // Выбираем руководителя для первого значения
        const headSel = page.locator('.ui-drawer__body .ant-select').nth(4);
        if (await headSel.isVisible().catch(() => false)) {
          await headSel.click({ force: true }).catch(() => {});
          await page.waitForTimeout(350);
          await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click({ force: true }).catch(() => {});
          await page.waitForTimeout(250);
        }
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // analytics-03: Структурные аналитики — полностью заполненная форма (Категория=Структурная, Тип=Список, Обязательность=Да, Активность=Да + значения)
  {
    article: 'analytics-03',
    async run(page, state) {
      await openCompanySettings(page, 'analytics', state);
      const createBtn = page.getByRole('button', { name: /^Создать$/ }).first();
      if (await createBtn.isVisible().catch(() => false)) {
        await createBtn.click({ force: true });
        await page.getByText(/Создание аналитики/i).first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await waitForPageReady(page, { full: false });

        const titleInput = page.locator('.ui-drawer__body input[placeholder*="название" i]').first();
        if (await titleInput.isVisible().catch(() => false)) {
          await titleInput.fill('Филиал / Бизнес-юнит').catch(() => {});
        }
        await selectDrawerOption(page, 0, /Структур/i);
        await selectDrawerOption(page, 1, /Список/i);
        await selectDrawerOption(page, 2, /^Да$/i);
        await selectDrawerOption(page, 3, /^Да$/i);

        const addVal = page.locator('.ui-drawer__body').getByText(/^добавить$/i).first();
        if (await addVal.isVisible().catch(() => false)) {
          await addVal.click({ force: true }).catch(() => {});
          await page.waitForTimeout(250);
          await addVal.click({ force: true }).catch(() => {});
          await page.waitForTimeout(250);
        }
        const valInputs = page.locator('.ui-drawer__body input[placeholder*="значение" i]');
        const sampleVals = ['Центральный офис (Москва)', 'Северо-Западный филиал (СПб)', 'Уральский филиал (Екатеринбург)'];
        const vCnt = await valInputs.count();
        for (let i = 0; i < Math.min(vCnt, sampleVals.length); i += 1) {
          await valInputs.nth(i).fill(sampleVals[i]).catch(() => {});
        }
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // analytics-04: Многоступенчатые аналитики — открываем 1-й уровень и кликаем иконку ветвления (↳) для 2-го уровня!
  {
    article: 'analytics-04',
    async run(page, state) {
      await openCompanySettings(page, 'analytics', state);
      const existingItem = page.locator('[class*="CompanyEditListItem_"], [class*="AnalyticsList"]').filter({ hasText: /Направление|Проект/i }).first();
      if (await existingItem.isVisible().catch(() => false)) {
        await existingItem.click({ force: true });
        await page.locator('.ui-drawer:visible').last().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
        await waitForPageReady(page, { full: false });
        // Кликаем иконку ветвления (многоступенчатой аналитики) в первой строке значений
        const branchBtn = page.locator('.ui-drawer__body button:has(svg)').last();
        const rowBtns = page.locator('.ui-drawer__body [class*="child" i], .ui-drawer__body [class*="sub" i], .ui-drawer__body [class*="branch" i], .ui-drawer__body [class*="tree" i]');
        if (await rowBtns.first().isVisible().catch(() => false)) {
          await rowBtns.first().click({ force: true }).catch(() => {});
          await page.waitForTimeout(700);
        } else if (await branchBtn.isVisible().catch(() => false)) {
          await branchBtn.click({ force: true }).catch(() => {});
          await page.waitForTimeout(700);
        }
        // Заполняем название и значения 2-го уровня, если открылся второй дровер
        const topDrawer = page.locator('.ui-drawer:visible').last();
        const titleInp = topDrawer.locator('input[placeholder*="название" i]').first();
        if (await titleInp.isVisible().catch(() => false)) {
          const v = await titleInp.inputValue().catch(() => '');
          if (!v.trim()) await titleInp.fill('Регион / Субпроект', { timeout: 2500 }).catch(() => {});
        }
        const valInps = topDrawer.locator('input[placeholder*="значение" i]');
        const samples = ['Москва и МО', 'Северо-Западный округ'];
        const vc = await valInps.count();
        for (let i = 0; i < Math.min(vc, samples.length); i += 1) {
          const cur = await valInps.nth(i).inputValue().catch(() => '');
          if (!cur.trim()) await valInps.nth(i).fill(samples[i], { timeout: 2500 }).catch(() => {});
        }
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // analytics-05: Заполнение центров затрат при создании поездки
  {
    article: 'analytics-05',
    async run(page, state) {
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      await openCreateTripDrawer(page, state);
      const drawer = page.locator('.ui-drawer:visible').last();
      const nameInp = drawer.locator('input[placeholder*="название поездки" i]').first();
      if (await nameInp.isVisible().catch(() => false)) {
        await nameInp.fill('Переговоры с ключевым клиентом (Санкт-Петербург)').catch(() => {});
      }
      // Выбираем значения в выпадашках Центров затрат, чтобы поля не были пустыми
      const selects = drawer.locator('.ant-select');
      const sCnt = await selects.count();
      for (let i = 2; i < Math.min(sCnt, 5); i += 1) {
        const txt = await selects.nth(i).innerText().catch(() => '');
        if (/Выберите значение/i.test(txt)) {
          await selects.nth(i).click({ force: true }).catch(() => {});
          await page.waitForTimeout(300);
          const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
          if (await opt.isVisible().catch(() => false)) {
            await opt.click({ force: true }).catch(() => {});
            await page.waitForTimeout(250);
          } else {
            await drawer.locator('.ui-drawer__header').first().click({ force: true }).catch(() => {});
          }
        }
      }
      await scrollDrawerBody(page, { ratio: 0.35 });
      await waitForPageReady(page, { full: false });
    },
  },

  // === APPROVAL WORKFLOWS (Схемы согласования: 6 скриншотов) ===
  {
    article: 'approval-workflows-01',
    async run(page, state) {
      await openCompanySettings(page, 'approve', state);
    },
  },
  {
    article: 'approval-workflows-02',
    async run(page, state) {
      await openCompanySettings(page, 'approve', state);
      const createBtn = page.getByRole('button', { name: /^Создать$/ }).first();
      await createBtn.waitFor({ state: 'visible', timeout: 8000 });
      await createBtn.click({ force: true });
      const drawer = page.locator('.ui-drawer:visible').last();
      await drawer.waitFor({ state: 'visible', timeout: 8000 });
      await waitForPageReady(page, { full: false });
      const nameInp = drawer.locator('input[placeholder*="название схемы" i]').first();
      if (await nameInp.isVisible().catch(() => false)) {
        await nameInp.fill('Стандартная схема согласования поездок').catch(() => {});
      }
      // Перетаскиваем участника «Руководитель отдела» в 1-й шаг, чтобы колонка не была пустой
      const roleCard = drawer.getByText(/Руководитель отдела/i).first();
      const dropZone = drawer.getByText(/Перенесите сюда участника/i).first();
      if ((await roleCard.isVisible().catch(() => false)) && (await dropZone.isVisible().catch(() => false))) {
        await roleCard.dragTo(dropZone).catch(() => {});
        await page.waitForTimeout(450);
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // approval-workflows-03: Редактирование схемы — блок «Предварительное согласование поездки»
  {
    article: 'approval-workflows-03',
    async run(page, state) {
      await openCompanySettings(page, 'approve', state);
      // Открываем существующую схему для редактирования (если клик не открыл дровер — создаём и заполняем)
      const firstScheme = page.locator('[class*="CompanyEditListItem_"], [class*="ApproveList"]').filter({ hasText: /Стандартная схема/i }).first();
      let opened = false;
      if (await firstScheme.isVisible().catch(() => false)) {
        await firstScheme.click({ force: true });
        opened = await page.locator('.ui-drawer:visible').last().waitFor({ state: 'visible', timeout: 5000 }).then(() => true).catch(() => false);
      }
      if (!opened) {
        await page.getByRole('button', { name: /^Создать$/ }).first().click({ force: true });
        await page.locator('.ui-drawer:visible').last().waitFor({ state: 'visible', timeout: 8000 });
      }
      const drawer = page.locator('.ui-drawer:visible').last();
      await waitForPageReady(page, { full: false });
      // Заполняем название, включаем «Предварительное согласование поездки», настраиваем географический контроль и шаг 1
      const nameInp = drawer.locator('input[placeholder*="название схемы" i]').first();
      if (await nameInp.isVisible().catch(() => false)) {
        const val = await nameInp.inputValue().catch(() => '');
        if (!val.trim()) await nameInp.fill('Стандартная схема (предварительное согласование)').catch(() => {});
      }
      const preSwitch = drawer.locator('button[class*="ui-switch_root_"]').first();
      if (await preSwitch.isVisible().catch(() => false)) {
        const checked = await preSwitch.getAttribute('aria-checked').catch(() => 'false');
        if (checked !== 'true') {
          await preSwitch.click({ force: true }).catch(() => {});
          await page.waitForTimeout(500);
        }
      }
      const geoRadio = drawer.getByText(/Контролировать все пункты и периоды поездки/i).first();
      if (await geoRadio.isVisible().catch(() => false)) {
        await geoRadio.click({ force: true }).catch(() => {});
        await page.waitForTimeout(300);
      }
      const roleCard = drawer.getByText(/Руководитель отдела/i).first();
      const dropZone = drawer.getByText(/Перенесите сюда участника/i).first();
      if ((await roleCard.isVisible().catch(() => false)) && (await dropZone.isVisible().catch(() => false))) {
        await roleCard.dragTo(dropZone).catch(() => {});
        await page.waitForTimeout(450);
      }
      // Уводим курсор и скрываем случайный hover-тултип, чтобы не перекрывал радиокнопки
      await page.mouse.move(700, 20).catch(() => {});
      await page.evaluate(() => {
        document.querySelectorAll('.ant-tooltip, .ant-popover, [role="tooltip"]').forEach((el) => {
          el.style.setProperty('display', 'none', 'important');
        });
      }).catch(() => {});
      await page.waitForTimeout(250);
      await waitForPageReady(page, { full: false });
    },
  },
  // approval-workflows-04: Редактирование схемы — «Согласование фактических расходов» (2 шага + «Только с нарушениями политики» + участники)
  {
    article: 'approval-workflows-04',
    async run(page, state) {
      await openCompanySettings(page, 'approve', state);
      const schemeItem = page.locator('[class*="CompanyEditListItem_"], [class*="ApproveList"]').filter({ hasText: /При нарушении тревел-политики|Стандартная схема/i }).first();
      let opened = false;
      if (await schemeItem.isVisible().catch(() => false)) {
        await schemeItem.click({ force: true });
        opened = await page.locator('.ui-drawer:visible').last().waitFor({ state: 'visible', timeout: 5000 }).then(() => true).catch(() => false);
      }
      if (!opened) {
        await page.getByRole('button', { name: /^Создать$/ }).first().click({ force: true });
        await page.locator('.ui-drawer:visible').last().waitFor({ state: 'visible', timeout: 8000 });
      }
      const drawer = page.locator('.ui-drawer:visible').last();
      await waitForPageReady(page, { full: false });
      const nameInp = drawer.locator('input[placeholder*="название схемы" i]').first();
      if (await nameInp.isVisible().catch(() => false)) {
        const val = await nameInp.inputValue().catch(() => '');
        if (!val.trim()) await nameInp.fill('Согласование фактических расходов (2 шага)').catch(() => {});
      }
      // Перетаскиваем участников в 1-й шаг и добавляем 2-й шаг «Только с нарушениями политики»
      const role1 = drawer.getByText(/Руководитель отдела/i).first();
      const drop1 = drawer.getByText(/Перенесите сюда участника/i).first();
      if ((await role1.isVisible().catch(() => false)) && (await drop1.isVisible().catch(() => false))) {
        await role1.dragTo(drop1).catch(() => {});
        await page.waitForTimeout(450);
      }
      const addStep = drawer.locator('[class*="CompanyEditApproveDrawer_buttonAddStep_"]:visible, button:has-text("Добавить ещё один шаг")').first();
      if (await addStep.isVisible().catch(() => false)) {
        await addStep.click({ force: true }).catch(() => {});
        await page.waitForTimeout(450);
      }
      const policyOnly = drawer.getByText(/Только с нарушениями политики/i).last();
      if (await policyOnly.isVisible().catch(() => false)) {
        await policyOnly.click({ force: true }).catch(() => {});
        await page.waitForTimeout(300);
      }
      const role2 = drawer.getByText(/Направление бизнеса|Проект/i).first();
      const drop2 = drawer.getByText(/Перенесите сюда участника/i).last();
      if ((await role2.isVisible().catch(() => false)) && (await drop2.isVisible().catch(() => false))) {
        await role2.dragTo(drop2).catch(() => {});
        await page.waitForTimeout(450);
      }
      await waitForPageReady(page, { full: false });
    },
  },
  {
    article: 'approval-workflows-05',
    async run(page, state) {
      await openCompanySettings(page, 'expenseApprove', state);
    },
  },
  {
    article: 'approval-workflows-06',
    async run(page, state) {
      await openCompanySettings(page, 'expenseApprove', state);
      const createBtn = page.getByRole('button', { name: /^Создать$/ }).first();
      await createBtn.waitFor({ state: 'visible', timeout: 8000 });
      await createBtn.click({ force: true });
      const drawer = page.locator('.ui-drawer:visible').last();
      await drawer.waitFor({ state: 'visible', timeout: 8000 });
      await waitForPageReady(page, { full: false });
      const nameInp = drawer.locator('input[placeholder*="название схемы" i]').first();
      if (await nameInp.isVisible().catch(() => false)) {
        await nameInp.fill('Проверка авансовых отчётов (руководитель → бухгалтерия)').catch(() => {});
      }
      const roleCard = drawer.getByText(/Руководитель отдела/i).first();
      const dropZone = drawer.getByText(/Перенесите сюда участника/i).first();
      if ((await roleCard.isVisible().catch(() => false)) && (await dropZone.isVisible().catch(() => false))) {
        await roleCard.dragTo(dropZone).catch(() => {});
        await page.waitForTimeout(450);
      }
      await waitForPageReady(page, { full: false });
    },
  },

  // === AUTOMATIC PER DIEM CALCULATION (Автоматический расчет суточных: 2 скриншота) ===
  {
    article: 'automatic-per-diem-calculation-01',
    async run(page, state) {
      await openCompanySettings(page, 'dailyAllowance', state);
    },
  },
  {
    article: 'automatic-per-diem-calculation-02',
    async run(page, state) {
      await openCompanySettings(page, 'dailyAllowance', state);
      const createBtn = page.getByRole('button', { name: /^Создать$/ }).first();
      if (await createBtn.isVisible().catch(() => false)) {
        await createBtn.click({ force: true });
        await page.getByText(/Создание суточных|Суточные/i).last().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
      }
      await waitForPageReady(page, { full: false });
    },
  },

  // === OTHER SETTINGS (Другие настройки: 9 скриншотов) ===
  {
    article: 'other-settings-01',
    async run(page, state) {
      await closeDialogs(page);
      await openCompanySettings(page, 'other', state);
    },
  },
  {
    article: 'other-settings-02',
    async run(page, state) {
      await closeDialogs(page);
      await openOtherSettingDrawer(page, /Email уведомления/i, state);
      await page.getByText(/Уведомления для контактного лица/i).first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
      await waitForPageReady(page, { full: false });
    },
  },
  // other-settings-03: Настройки формы предварительного согласования (именно этот попап!)
  {
    article: 'other-settings-03',
    async run(page, state) {
      await closeDialogs(page);
      await openOtherSettingDrawer(page, /Настройка формы предварительного согласования/i, state);
      await page.getByText(/Настройка формы предварительного согласования поездок/i).first().waitFor({ state: 'visible', timeout: 8000 });
      await waitForPageReady(page, { full: false });
    },
  },
  // other-settings-04: Справочник организаций (включено обязательное поле + реалистичные названия компаний)
  {
    article: 'other-settings-04',
    async run(page, state) {
      await closeDialogs(page);
      await openOtherSettingDrawer(page, /Настройка формы предварительного согласования/i, state);
      await page.getByText(/Справочник организаций/i).first().waitFor({ state: 'visible', timeout: 8000 });
      const sw = page.locator('.ui-drawer:visible button[class*="ui-switch_root_"]').nth(0);
      if (await sw.isVisible().catch(() => false)) {
        const checked = await sw.getAttribute('aria-checked').catch(() => 'false');
        if (checked !== 'true') await sw.click({ force: true }).catch(() => {});
        await page.waitForTimeout(400);
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // other-settings-05: Способ оплаты (слайд 1 — Способ оплаты транспорта, включён, реалистичные значения)
  {
    article: 'other-settings-05',
    async run(page, state) {
      await closeDialogs(page);
      await openOtherSettingDrawer(page, /Настройка формы предварительного согласования/i, state);
      await page.getByText(/Способ оплаты транспорта/i).first().waitFor({ state: 'visible', timeout: 8000 });
      const sw = page.locator('.ui-drawer:visible button[class*="ui-switch_root_"]').nth(1);
      if (await sw.isVisible().catch(() => false)) {
        const checked = await sw.getAttribute('aria-checked').catch(() => 'false');
        if (checked !== 'true') await sw.click({ force: true }).catch(() => {});
        await page.waitForTimeout(450);
      }
      const h = page.locator('.ui-drawer:visible').getByText(/Способ оплаты транспорта/i).first();
      await scrollDrawerBody(page, { toLocator: h, top: 220 });
      await waitForPageReady(page, { full: false });
    },
  },
  // other-settings-06: Способ оплаты (слайд 2 — Способ оплаты проживания, включён, реалистичные значения)
  {
    article: 'other-settings-06',
    async run(page, state) {
      await closeDialogs(page);
      await openOtherSettingDrawer(page, /Настройка формы предварительного согласования/i, state);
      await page.getByText(/Способ оплаты проживания/i).first().waitFor({ state: 'visible', timeout: 8000 });
      const sw = page.locator('.ui-drawer:visible button[class*="ui-switch_root_"]').nth(2);
      if (await sw.isVisible().catch(() => false)) {
        const checked = await sw.getAttribute('aria-checked').catch(() => 'false');
        if (checked !== 'true') await sw.click({ force: true }).catch(() => {});
        await page.waitForTimeout(450);
      }
      await scrollDrawerBody(page, { ratio: 0.55 });
      await waitForPageReady(page, { full: false });
    },
  },
  // other-settings-07: Работа в выходные (слайд 1 — активированный блок «Работа в выходные» + причины + компенсация)
  {
    article: 'other-settings-07',
    async run(page, state) {
      await closeDialogs(page);
      await openOtherSettingDrawer(page, /Настройка формы предварительного согласования/i, state);
      await page.getByText(/Работа в выходные/i).first().waitFor({ state: 'visible', timeout: 8000 });
      const sw = page.locator('.ui-drawer:visible button[class*="ui-switch_root_"]').nth(3);
      if (await sw.isVisible().catch(() => false)) {
        const checked = await sw.getAttribute('aria-checked').catch(() => 'false');
        if (checked !== 'true') await sw.click({ force: true }).catch(() => {});
        await page.waitForTimeout(450);
      }
      await scrollDrawerBody(page, { toBottom: true });
      await waitForPageReady(page, { full: false });
    },
  },
  // other-settings-08: Выбор организации / оплаты при создании поездки (с заполненной формой)
  {
    article: 'other-settings-08',
    async run(page, state) {
      await closeDialogs(page);
      await gotoClean(page, `${getBaseUrl(state)}/desktop/info`, { full: true });
      await openCreateTripDrawer(page, state);
      const drawer = page.locator('.ui-drawer:visible').last();
      const nameInp = drawer.locator('input[placeholder*="название поездки" i]').first();
      if (await nameInp.isVisible().catch(() => false)) {
        await nameInp.fill('Выездная встреча с заказчиком').catch(() => {});
      }
      const sel = drawer.locator('.ant-select-selector:visible').nth(2);
      if (await sel.isVisible().catch(() => false)) {
        await sel.click({ force: true }).catch(() => {});
        await page.waitForTimeout(400);
      }
      await waitForPageReady(page, { full: false });
    },
  },
  // other-settings-09: Настройка авансовых отчётов (справочник статей расходов)
  {
    article: 'other-settings-09',
    async run(page, state) {
      await closeDialogs(page);
      await openOtherSettingDrawer(page, /Настройка авансовых отчетов/i, state);
      await page.getByText(/Настройка авансовых отчетов/i).first().waitFor({ state: 'visible', timeout: 8000 });
      await waitForPageReady(page, { full: false });
    },
  },

  // === INTEGRATIONS (Интеграции 1С: Шаг 1 и Шаг 2 — токен после активации) ===
  {
    article: 'integrations-01',
    async run(page, state) {
      await closeDialogs(page);
      await openOtherSettingDrawer(page, /^Интеграции$/i, state);
    },
  },
  // integrations-02: Шаг 2 — Активированная интеграция с заполненным токеном в синей рамке #0055FE
  {
    article: 'integrations-02',
    async run(page, state) {
      await closeDialogs(page);
      await openOtherSettingDrawer(page, /^Интеграции$/i, state);
      await page.getByText(/Настройки подключения/i).first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
      // Показываем активированное состояние (дата + кнопка «отключить интеграцию» + поле «токен» с 32-символьным hex-токеном в синей рамке) без мутации реального стенда
      await page.evaluate(() => {
        const drawer = [...document.querySelectorAll('.ui-drawer')].pop();
        if (!drawer) return;
        // 1. Дата начала загрузки
        const dateInp = drawer.querySelector('input[placeholder*="Дата" i], .ant-picker input');
        if (dateInp) {
          dateInp.value = '03.10.2026';
          dateInp.dispatchEvent(new Event('input', { bubbles: true }));
        }
        // 2. Переводим кнопку «активировать интеграцию» -> «отключить интеграцию» (серая)
        const actBtn = [...drawer.querySelectorAll('button')].find((b) => /активировать интеграцию/i.test(b.innerText || ''));
        if (actBtn) {
          actBtn.style.backgroundColor = '#a7b0bd';
          actBtn.style.borderColor = '#a7b0bd';
          actBtn.style.color = '#ffffff';
          const walker = document.createTreeWalker(actBtn, NodeFilter.SHOW_TEXT);
          let tn;
          while ((tn = walker.nextNode())) {
            if (/активировать интеграцию/i.test(tn.nodeValue || '')) {
              tn.nodeValue = tn.nodeValue.replace(/активировать интеграцию/i, 'отключить интеграцию');
            }
          }
          // 3. Добавляем блок токена сразу под строкой с датой и кнопкой, оформленный один-в-один как на референсе
          const row = actBtn.parentElement;
          if (row && !drawer.querySelector('#__demo-token-box')) {
            const tokenBox = document.createElement('div');
            tokenBox.id = '__demo-token-box';
            tokenBox.style.cssText = [
              'margin-top: 16px',
              'display: flex',
              'align-items: center',
              'justify-content: space-between',
              'padding: 14px 20px',
              'background: #ffffff',
              'border: 3px solid #0055FE',
              'border-radius: 14px',
              'box-sizing: border-box',
              'width: 100%',
            ].join(';');
            tokenBox.innerHTML =
              '<span style="color:#9ca3af;font-size:14px;font-weight:400;">токен</span>' +
              '<span style="color:#374151;font-size:18px;font-weight:700;letter-spacing:0.3px;font-family:inherit;">8f6e7e63a38c3f7d1da292e673082f0b</span>';
            row.insertAdjacentElement('afterend', tokenBox);
          }
        }
      });
      await waitForPageReady(page, { full: false });
    },
  },
];
