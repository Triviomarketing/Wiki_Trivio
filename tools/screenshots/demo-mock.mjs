// Playwright-перехватчик API core.cloud.trivio.ru для подмены демо-данных при съёмке скриншотов
// Гибридный подход:
//   - BI / Аналитика / Рабочий стол / Заказы / Лояльность / Отчёты — отдаём консистентный демо-датасет
//   - Компания / Сотрудники / Отделы / Политики / Согласования / Профиль — делаем route.fetch() и
//     аккуратно патчим реальный ответ, сохраняя все служебные флаги и права фронтенда Trivio.

import {
  DEMO_COMPANY,
  DEMO_COMPANY_ID,
  DEMO_CURRENT_USER_ID,
  DEMO_DEPARTMENTS,
  DEMO_USERS,
  DEMO_USERS_BY_ID,
  DEMO_TRAVEL_POLICIES,
  DEMO_APPROVAL_SCHEMES_TRIP,
  DEMO_APPROVAL_SCHEMES_EXPENSE,
  DEMO_DAILY_ALLOWANCES,
  DEMO_OFFICE_ADDRESSES,
  DEMO_CARDS,
  DEMO_ORDERS,
  DEMO_FINANCE_REPORT,
  DEMO_INVOICES_DOCS,
  DEMO_AEROEXPRESS_MENU,
  DEMO_ACCOUNTING_DOCS,
  DEMO_TRACKER_CITIES,
  DEMO_FUTURE_TRIPS,
  DEMO_LOYALTY,
  TEXT_REPLACEMENTS,
  buildBiResult,
  fullName,
  shortName,
} from './demo-data.mjs';

const BASE_OK = {
  result: true,
  error: '',
  error_code: '',
  locale: 'ru_RU',
  currency_code: 'RUB',
};

function wrapRpc(id, resultPayload) {
  return {
    id,
    result: {
      ...BASE_OK,
      ...resultPayload,
    },
  };
}

const EXACT_STRING_REPLACEMENTS = new Map([
  ['Один', 'Максим'],
  ['Тор', 'Андрей'],
  ['Егор', 'Алексей'],
  ['аналитики', 'Направление бизнеса'],
]);

function sanitizeStringsDeep(value) {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (EXACT_STRING_REPLACEMENTS.has(trimmed)) {
      return EXACT_STRING_REPLACEMENTS.get(trimmed);
    }
    let out = value;
    for (const [from, to] of TEXT_REPLACEMENTS) {
      if (out.includes(from)) out = out.split(from).join(to);
    }
    return out;
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeStringsDeep);
  }
  if (value && typeof value === 'object') {
    const res = {};
    for (const [k, v] of Object.entries(value)) {
      res[k] = sanitizeStringsDeep(v);
    }
    return res;
  }
  return value;
}

function patchUserObj(orig, demo) {
  if (!orig || typeof orig !== 'object') return { ...demo };
  const merged = { ...orig };
  const isPrivate = Boolean(orig.user_is_private_order) || (orig.user_company_id && Number(orig.user_company_id) !== DEMO_COMPANY_ID);
  const fields = [
    ...(isPrivate ? [] : ['user_company_id', 'company_name']),
    'user_login',
    'user_email',
    'user_first_name',
    'user_middle_name',
    'user_last_name',
    'user_first_name_lat',
    'user_last_name_lat',
    'user_sex',
    'user_phone',
    'user_birthdate',
    'user_position',
    ...(isPrivate ? [] : ['department_id', 'department_name', 'user_employee_groups']),
  ];
  for (const f of fields) {
    if (demo[f] !== undefined) merged[f] = demo[f];
  }
  return merged;
}

function cloneWithTemplate(template, overrides) {
  if (!template || typeof template !== 'object') return { ...overrides };
  return { ...template, ...overrides };
}

function buildDemoBusVariant(
  variantId = 'demo-bus-1',
  dateStr = '2027-01-05',
  depTime = '08:30',
  arrTime = '11:45',
  cost = 1150,
  carrier = 'ООО «Автолайн-Транс»',
  busModel = 'Yutong ZK6122H9',
  raceNumber = '№ 412'
) {
  const tariffs = [
    {
      isMain: true,
      ageFrom: 0,
      ageTo: 120,
      tariffPrice: cost,
      fee: 0,
      clientFee: 0,
      total: cost,
      feeTotal: 0,
      isShownClientFee: false,
      services: [],
    },
  ];
  return {
    variantId,
    departure_date: `${dateStr} ${depTime}:00`,
    arrival_date: `${dateStr} ${arrTime}:00`,
    from: 'Москва, Автовокзал Саларьево',
    to: 'Тула, Автовокзал Центральный',
    from_address: 'Киевское ш., 23-й км, д. 1',
    to_address: 'пр-т Ленина, д. 94',
    carrier,
    bus_model: busModel,
    race_number: raceNumber,
    race_name: 'Москва — Тула',
    cost,
    fee: 0,
    freePlaces: 24,
    possibleSelectPlace: true,
    isRefundable: true,
    isExchangeable: false,
    tariffs,
    compatibleVariants: [],
    segments: [
      {
        segment_id: `${variantId}-seg-1`,
        departure_date: `${dateStr} ${depTime}:00`,
        arrival_date: `${dateStr} ${arrTime}:00`,
        departureTimeZone: '+03:00',
        arrivalTimeZone: '+03:00',
        line: raceNumber,
        departure: {
          city_name: 'Москва',
          station_name: 'Автовокзал Саларьево',
          address: 'Киевское ш., 23-й км, д. 1',
        },
        arrival: {
          city_name: 'Тула',
          station_name: 'Автовокзал Центральный',
          address: 'пр-т Ленина, д. 94',
        },
        marketing_carrier: { name: carrier },
        operating_carrier: { name: carrier },
        services: [],
        pickups: [],
        dropoffs: [],
        seats: [],
        scheme: null,
      },
    ],
  };
}

function patchCompanyObject(company) {
  if (!company || typeof company !== 'object') return company;
  const out = { ...company };
  for (const [k, v] of Object.entries(DEMO_COMPANY)) {
    if (k in out || k.startsWith('company_')) {
      out[k] = v;
    }
  }
  // Дополнительные возможные имена полей договора/баланса в getCompany
  if ('company_contract_num' in out) out.company_contract_num = DEMO_COMPANY.company_contract_number;
  if ('contract_number' in out) out.contract_number = DEMO_COMPANY.company_contract_number;
  if ('company_dogovor' in out) out.company_dogovor = DEMO_COMPANY.company_contract_number;
  if ('company_balance_debt' in out) out.company_balance_debt = 0;
  if ('company_debt_sum' in out) out.company_debt_sum = 0;
  if ('company_credit_sum' in out) out.company_credit_sum = DEMO_COMPANY.company_balance_limit;
  if ('company_limit' in out) out.company_limit = DEMO_COMPANY.company_balance_limit;
  if ('company_max_sum' in out) out.company_max_sum = DEMO_COMPANY.company_contract_sum;
  if ('company_curator' in out && typeof out.company_curator === 'string') {
    out.company_curator = DEMO_COMPANY.company_curator_name;
  }
  return sanitizeStringsDeep(out);
}

// Синтетический ответ без похода на реальный бэкенд (для пустых/битых/BI методов)
function trySynthesizeRpc(endpoint, reqObj) {
  const method = reqObj?.method || reqObj?.id || '';
  const id = reqObj?.id ?? method;
  const params = reqObj?.params || {};

  // 1. Все методы Аналитики (businessintelligence/json)
  if (endpoint.includes('businessintelligence')) {
    const biRes = buildBiResult(method, params);
    if (biRes) return wrapRpc(id, biRes);
  }

  // 2. Рабочий стол (desktop/json)
  if (endpoint.includes('desktop')) {
    if (method === 'getAcceptationCount') {
      return wrapRpc(id, {
        data: [
          { linkType: 0, acceptationCount: 3 },
          { linkType: 1, acceptationCount: 2 },
        ],
      });
    }
    if (method === 'getGeneralTrackInfo') {
      return wrapRpc(id, {
        hasResults: true,
        dateCode: 'today',
        numberOfPassengers: 4,
        numberOfCities: 3,
        numberOfCancelledFlights: 0,
        numberOfDelayedFlights: 1,
        numberOfTrackedFlights: 4,
      });
    }
    if (method === 'getAllFutureTripCities') {
      return wrapRpc(id, {
        tripsList: DEMO_TRACKER_CITIES,
      });
    }
    if (method === 'getFutureTrips') {
      return wrapRpc(id, DEMO_FUTURE_TRIPS);
    }
    if (method === 'getServiceDeadline') {
      return wrapRpc(id, {
        data: [
          {
            service_id: 109412,
            order_id: 99412,
            type: 4,
            company_name: DEMO_COMPANY.company_name,
            deadline_date: '2026-12-30 18:00:00',
            passengers: [{ passengerName: 'Кузнецова Е. С.' }, { passengerName: 'Лебедев С. П.' }],
          },
          {
            service_id: 109413,
            order_id: 99412,
            type: 2,
            company_name: DEMO_COMPANY.company_name,
            deadline_date: '2026-12-31 12:00:00',
            passengers: [{ passengerName: 'Кузнецова Е. С.' }],
          },
        ],
      });
    }
    if (method === 'getRequestCancel') {
      return wrapRpc(id, {
        data: [
          {
            order_id: 99210,
            service_id: 109211,
            company_name: DEMO_COMPANY.company_name,
            type: 2,
            request_cancel_date: '2026-12-27 11:20:00',
          },
          {
            order_id: 99144,
            service_id: 109144,
            company_name: DEMO_COMPANY.company_name,
            type: 4,
            request_cancel_date: '2026-12-26 16:45:00',
          },
        ],
      });
    }
  }

  // 3. Новости (news/json)
  if (endpoint.includes('news') && method === 'getLastNews') {
    return wrapRpc(id, {
      lastNews: {
        news_id: 47,
        news_subject: 'Обновление аналитики и выгрузки авансовых отчётов',
        news_text:
          '<p>В разделе «Аналитика» добавлена детализация расходов по отделам и центрам затрат, а также экспорт отчёта по услугам в Excel и PDF.</p>',
        news_created_at: '2026-12-20 10:00:00',
        news_updated_at: '2026-12-20 10:00:00',
        news_published_at: '2026-12-20 10:15:00',
        point_of_sale_name: 'Trivio',
        read: true,
        isPublished: true,
      },
      lastReadNewsDate: '2026-12-21 09:00:00',
    });
  }

  // 4. Заказы / Поездки (order/json)
  if (endpoint.includes('order')) {
    if (method === 'getOrdersFiltersCount') {
      return wrapRpc(id, {
        approval_in_progress_count: 3,
        approval_required_count: 4,
        advance_report_not_submitted_count: 6,
      });
    }
    if (method === 'getOrders') {
      const search = String(params?.search || params?.query || '').trim().toLowerCase();
      let list = DEMO_ORDERS;
      if (search) {
        list = DEMO_ORDERS.filter((o) => JSON.stringify(o).toLowerCase().includes(search));
      }
      return wrapRpc(id, {
        orders: list,
        total: list.length,
        count: list.length,
      });
    }
  }

  // 5. Финансы — счета, закрывающие документы, статусы фильтров и отчёт по движению средств
  if (endpoint.includes('company')) {
    if (method === 'getCompanyInvoicesDocsPages') {
      const f = String(params?.filter || '').trim();
      let list = DEMO_INVOICES_DOCS;
      if (f && f !== 'all') {
        list = DEMO_INVOICES_DOCS.filter((d) => d.status_name === f);
      }
      return wrapRpc(id, {
        exists: false,
        nextChunkFromDate: '',
        page: Number(params?.page) || 1,
        totalPages: 1,
        invoicesDocs: list,
        availableFilters: ['unpaid', 'paidTimeout', 'overpaid'],
      });
    }
    if (method === 'getCompanyAccountingDocsPages') {
      return wrapRpc(id, {
        exists: false,
        nextChunkFromDate: '',
        page: Number(params?.page) || 1,
        totalPages: 1,
        accounting_docs: DEMO_ACCOUNTING_DOCS,
        availableFilters: ['new'],
      });
    }
  }
  if (endpoint.includes('payment')) {
    if (method === 'report') {
      return wrapRpc(id, DEMO_FINANCE_REPORT);
    }
    if (method === 'getAllowedPaymentDocsStatuses') {
      const docType = String(params?.type || params?.docType || 'invoice').toLowerCase();
      const statusList = docType.includes('account')
        ? [{ name: 'new' }]
        : [{ name: 'unpaid' }, { name: 'paidTimeout' }, { name: 'overpaid' }];
      return wrapRpc(id, { statusList });
    }
  }

  // 5d. Автобусы: getPlaces для синтетических рейсов (когда тестовый поставщик вернул 0 рейсов)
  if (endpoint.includes('bus') && method === 'getPlaces' && String(params?.variantId || '').startsWith('demo-bus-')) {
    const vid = String(params.variantId);
    const vInfo = buildDemoBusVariant(vid);
    const seats = [];
    const rows = [];
    const busySet = new Set([2, 5, 6, 9, 14, 15, 22, 27]);
    for (let r = 0; r < 10; r += 1) {
      const baseNum = r * 4 + 1;
      const makeSeat = (n) => {
        const seatObj = {
          seat_id: `seat-${n}`,
          seat_number: String(n),
          selectable: !busySet.has(n),
          select_fee: 0,
          width: 1,
          height: 1,
          type: 0,
          gender: '',
          tariffs: vInfo.tariffs,
        };
        seats.push(seatObj);
        return seatObj;
      };
      const aisle = { seat_id: null, seat_number: 'a', selectable: false, select_fee: 0, width: 1, height: 1, type: 0, gender: '', tariffs: [] };
      rows.push({
        seats: [makeSeat(baseNum), makeSeat(baseNum + 1), aisle, makeSeat(baseNum + 2), makeSeat(baseNum + 3)],
      });
    }
    return wrapRpc(id, {
      variantId: vid,
      supplierVatIncluded: true,
      showFullTariffInfo: true,
      directions: [
        {
          variantId: vid,
          legType: 'outbound',
          possibleSelectPlace: true,
          isRefundable: true,
          isExchangeable: false,
          tariffs: vInfo.tariffs,
          returnCauses: [],
          scheme: { rows, upperRows: [], hasGenderSeats: false },
          segments: [
            {
              ...vInfo.segments[0],
              seats,
              scheme: { rows, upperRows: [], hasGenderSeats: false },
            },
          ],
        },
      ],
    });
  }

  // 5b. Тревел-политики (отдаём сразу синтетически, чтобы не зависеть от таймаутов стенда)
  if (endpoint.includes('travelpolicy') && method === 'getTravelPolicyList') {
    return wrapRpc(id, {
      travelPolicy: DEMO_TRAVEL_POLICIES,
    });
  }

  // 5c. Аэроэкспресс: на тестовом стенде getWwwMenu / getItemMenu падают с SOAP-ERROR (api.aeroexpress.ru:48000)
  if (endpoint.includes('aeroexpress')) {
    if (method === 'getWwwMenu') {
      return wrapRpc(id, {
        itemsMenu: DEMO_AEROEXPRESS_MENU,
      });
    }
    if (method === 'getItemMenu') {
      const mid = Number(params?.menuId || 0);
      const found = DEMO_AEROEXPRESS_MENU.find((x) => x.id === mid) || DEMO_AEROEXPRESS_MENU[0];
      return wrapRpc(id, {
        itemsMenu: [{ ...found, date: params?.date || '2027-01-12' }],
      });
    }
  }

  // 6. Лояльность / Бонусы
  if (endpoint.includes('loyaltyprocessing') && method === 'getBalance') {
    return wrapRpc(id, {
      currencyId: 1,
      currentBalance: DEMO_LOYALTY.currentBalance,
    });
  }
  if (endpoint.includes('loyaltycoordinatorcabinet')) {
    if (method === 'getCompanyBalanceSummary') {
      return wrapRpc(id, {
        isActive: true,
        balanceSummary: {
          currencyId: 1,
          currentBalance: DEMO_LOYALTY.currentBalance,
          totalPointsAccrued: DEMO_LOYALTY.totalPointsAccrued,
          totalPointsTransferredToColleagues: DEMO_LOYALTY.totalPointsTransferredToColleagues,
          totalPointsAnnulatedByExpirationDate: DEMO_LOYALTY.totalPointsAnnulatedByExpirationDate,
        },
      });
    }
    if (method === 'getLoyaltyCompanyListLite') {
      return wrapRpc(id, {
        companies: [
          {
            company_id: DEMO_COMPANY_ID,
            company_parent_id: 614,
            company_active: true,
            company_display_name: DEMO_COMPANY.company_name,
            company_has_travelpolicy: true,
            company_show_fee_on_search: true,
          },
        ],
      });
    }
    if (method === 'getCompanyOperationsList') {
      return wrapRpc(id, {
        dailyOperations: DEMO_LOYALTY.dailyOperations,
      });
    }
    if (method === 'getEmployeeBalances') {
      return wrapRpc(id, {
        totalCount: DEMO_USERS.length,
        page: 1,
        limit: 30,
        employees: DEMO_USERS.map((u) => ({
          userId: u.user_id,
          fullName: fullName(u),
          isActive: true,
          pointBalance: u._loyaltyPoints,
          actions: [
            { code: 'ACCRUE', label: 'Начислить', description: 'Начислить баллы сотруднику' },
          ],
        })),
      });
    }
    if (method === 'getFutureAccrualsSummary') {
      return wrapRpc(id, {
        summary: {
          currencyId: 1,
          currentBalance: DEMO_LOYALTY.currentBalance,
          totalToAccrue: 9450,
          accrueThisMonth: 4820,
        },
      });
    }
  }

  return null;
}

// Патчинг реального ответа сервера (сохраняет все внутренние поля схемы Trivio)
function patchLiveRpcResponse(endpoint, reqObj, resObj) {
  if (!resObj || typeof resObj !== 'object' || !resObj.result || typeof resObj.result !== 'object') {
    return resObj;
  }
  const method = reqObj?.method || resObj?.id || '';
  const r = { ...resObj.result };

  // 1. getCommonData — авторизованный пользователь и его компания
  if (method === 'getCommonData' && r.data && typeof r.data === 'object') {
    const data = { ...r.data };
    if (data.sessionUser) {
      const me = DEMO_USERS_BY_ID.get(DEMO_CURRENT_USER_ID);
      data.sessionUser = patchUserObj(data.sessionUser, me);
    }
    if (data.sessionUserCompany && Number(data.sessionUserCompany.company_id) === DEMO_COMPANY_ID) {
      data.sessionUserCompany = patchCompanyObject(data.sessionUserCompany);
    }
    if (data.company && Number(data.company.company_id) === DEMO_COMPANY_ID) {
      data.company = patchCompanyObject(data.company);
    }
    if (data.config && typeof data.config === 'object') {
      data.config = {
        ...data.config,
        currentCurrencySymbol: '₽',
        mapVendor: 'yandex3',
        isRussia: true,
      };
    }
    // Активируем Яндекс Такси в списке активных сервисов компании, чтобы виджет Яндекс Go отображался в карточке поездки
    if (data.activeServicesInCompany && typeof data.activeServicesInCompany === 'object') {
      data.activeServicesInCompany = {
        ...data.activeServicesInCompany,
        YANDEX_TAXI: true,
        yandex_taxi: true,
        taxi: true,
      };
    }
    if (data.companyActiveServices && typeof data.companyActiveServices === 'object') {
      data.companyActiveServices = {
        ...data.companyActiveServices,
        YANDEX_TAXI: true,
        yandex_taxi: true,
        taxi: true,
      };
    }
    const rubCurrency = {
      currency_id: 1,
      currency_code: 'RUB',
      currency_symbol: '₽',
      currency_string: '₽',
      currency_name: 'Российский рубль',
      currency_title: 'Российский рубль',
      title: 'Российский рубль',
      label: 'Российский рубль',
      name: 'Российский рубль',
      code: 'RUB',
    };
    if (!Array.isArray(data.currencies) || data.currencies.length === 0) {
      data.currencies = [rubCurrency];
    } else {
      data.currencies = data.currencies.map((c) =>
        String(c?.currency_code).toUpperCase() === 'RUB' || Number(c?.currency_id) === 1
          ? { ...rubCurrency, ...c, currency_symbol: '₽', currency_string: '₽', currency_name: 'Российский рубль', currency_title: 'Российский рубль', title: 'Российский рубль', name: 'Российский рубль' }
          : c
      );
    }
    if (typeof data.balance === 'number') {
      data.balance = DEMO_COMPANY.company_balance;
    } else if (data.balance && typeof data.balance === 'object') {
      data.balance = { ...data.balance, balance: DEMO_COMPANY.company_balance, sum: DEMO_COMPANY.company_balance };
    }
    if (Array.isArray(data.companies)) {
      data.companies = data.companies.map((c) =>
        Number(c?.company_id) === DEMO_COMPANY_ID ? patchCompanyObject(c) : sanitizeStringsDeep(c)
      );
    }
    return { ...resObj, result: sanitizeStringsDeep({ ...r, data }) };
  }

  // 2b. getServicesByCompanyId — включаем Яндекс Такси (TYPE_TABLE_YANDEX_TAXI = 27) в компании и POS
  if (method === 'getServicesByCompanyId') {
    const ensureTaxiEnabled = (arr) => {
      const list = Array.isArray(arr) ? arr.map((x) => ({ ...x })) : [];
      const existing = list.find((x) => Number(x.services_types_id) === 27);
      if (existing) {
        existing.enable = 1;
      } else {
        list.push({ services_types_id: 27, enable: 1 });
      }
      return list;
    };
    r.services = ensureTaxiEnabled(r.services);
    r.pointOfSaleServices = ensureTaxiEnabled(r.pointOfSaleServices);
    return { ...resObj, result: r };
  }

  // 2c. Автобусы: если тестовый поставщик вернул 0 рейсов — отдаём реалистичные рейсы в штатной схеме Trivio
  if (endpoint.includes('bus') && method === 'search') {
    const dirs = Array.isArray(r.directions) ? r.directions : [];
    const hasVariants = dirs.length > 0 && dirs.some((d) => Array.isArray(d?.variants) && d.variants.length > 0);
    if (!hasVariants) {
      const segReq = reqObj?.params?.segments?.segment?.[0] || {};
      const dateStr = String(segReq.date || '2027-01-05').slice(0, 10);
      const variants = [
        buildDemoBusVariant('demo-bus-1', dateStr, '08:30', '11:45', 1150, 'ООО «Автолайн-Транс»', 'Yutong ZK6122H9', '№ 412'),
        buildDemoBusVariant('demo-bus-2', dateStr, '10:15', '13:20', 1290, 'ИП Сафронов В.А.', 'Mercedes-Benz Tourismo', '№ 418'),
        buildDemoBusVariant('demo-bus-3', dateStr, '13:00', '16:15', 1080, 'АО «Мострансавто»', 'ЛиАЗ Круиз', '№ 424'),
        buildDemoBusVariant('demo-bus-4', dateStr, '16:40', '19:50', 1350, 'ООО «ТулаАвтоЭкспресс»', 'Higer KLQ6129Q', '№ 430'),
      ];
      return {
        ...resObj,
        result: {
          ...BASE_OK,
          ...r,
          result: true,
          error: '',
          error_code: '',
          roundTripTravelPolicyByPairs: false,
          directions: [{ variants }],
        },
      };
    }
  }

  // 2. getCompany — карточка компании, реквизиты, договор, баланс, лимит
  if (method === 'getCompany') {
    r.company_parent_name = DEMO_COMPANY.company_parent_name;
    if (r.company) {
      r.company = patchCompanyObject(r.company);
    }
    return { ...resObj, result: sanitizeStringsDeep(r) };
  }

  // 3. Сотрудники: getUserList, searchUsersByParams, getUser
  if (method === 'getUserList' && Array.isArray(r.users)) {
    const template = r.users[0] || {};
    const search = String(reqObj?.params?.search || reqObj?.params?.query || '').trim().toLowerCase();
    const roleFilter = String(reqObj?.params?.role || '').trim();
    const page = Math.max(1, Number(reqObj?.params?.page) || 1);
    const limit = Math.max(1, Number(reqObj?.params?.limit) || 10);

    let users = DEMO_USERS.map((u) => ({
      ...template,
      ...u,
    }));
    if (search) {
      users = users.filter((u) =>
        `${u.user_last_name} ${u.user_first_name} ${u.user_middle_name} ${u.user_email} ${u.user_position}`
          .toLowerCase()
          .includes(search)
      );
    }
    if (roleFilter) {
      const rf = roleFilter.toLowerCase();
      users = users.filter((u) => {
        if (rf.includes('plus')) return u._demoRole === 'main_coord_plus';
        if (rf.includes('main')) return u._demoRole === 'main_coord';
        if (rf.includes('coord')) return u._demoRole === 'coord';
        if (rf.includes('emp')) return u._demoRole === 'employee';
        return true;
      });
    }
    const totalUsers = users.length;
    const paged = users.slice((page - 1) * limit, page * limit);
    return {
      ...resObj,
      result: { ...r, users: paged, totalUsers, totalCount: totalUsers, count: totalUsers },
    };
  }

  if (method === 'searchUsersByParams' && Array.isArray(r.users)) {
    const search = String(reqObj?.params?.search || reqObj?.params?.query || reqObj?.params?.fio || '')
      .trim()
      .toLowerCase();
    let users = DEMO_USERS.map((u) => ({
      user_id: u.user_id,
      user_first_name: u.user_first_name,
      user_middle_name: u.user_middle_name,
      user_last_name: u.user_last_name,
      user_birthdate: u.user_birthdate,
      company_id: DEMO_COMPANY_ID,
      company_name: DEMO_COMPANY.company_name,
      department_id: u.department_id,
      department_name: u.department_name,
      user_employee_groups: u.user_employee_groups,
    }));
    if (search) {
      users = users.filter((u) =>
        `${u.user_last_name} ${u.user_first_name} ${u.user_middle_name}`.toLowerCase().includes(search)
      );
    }
    return { ...resObj, result: { ...r, users } };
  }

  if ((method === 'getUser' || endpoint.includes('user')) && r.user) {
    const targetId = Number(r.user.user_id || reqObj?.params?.user_id || reqObj?.params?.id);
    const demo = DEMO_USERS_BY_ID.get(targetId) || DEMO_USERS_BY_ID.get(DEMO_CURRENT_USER_ID);
    const patchedUser = sanitizeStringsDeep(patchUserObj(r.user, demo));
    // Исправляем тестовую страну «Австралия» и тестовые номера документов
    if (patchedUser.user_country_id === 14 || patchedUser.country_name === 'Австралия') {
      patchedUser.user_country_id = 157;
      patchedUser.country_name = 'Российская Федерация';
    }
    if (!patchedUser.user_city && !patchedUser.base_city) {
      patchedUser.user_city = 'Москва';
    }
    return { ...resObj, result: sanitizeStringsDeep({ ...r, user: patchedUser }) };
  }

  // 4. Отделы: groupsList
  if (method === 'groupsList') {
    const groupTemplate = Array.isArray(r.groups) && r.groups[0] ? r.groups[0] : {};
    const userTemplate = Array.isArray(r.users) && r.users[0] ? r.users[0] : {};
    const headIds = new Set(DEMO_DEPARTMENTS.map((d) => d.employee_group_head_user));
    const heads = DEMO_USERS.filter((u) => headIds.has(u.user_id)).map((u) => ({
      ...userTemplate,
      ...u,
    }));
    return {
      ...resObj,
      result: {
        ...r,
        groups: DEMO_DEPARTMENTS.map((d) => cloneWithTemplate(groupTemplate, d)),
        users: heads,
      },
    };
  }

  // 5. Тревел-политики: getTravelPolicyList
  if (method === 'getTravelPolicyList' && Array.isArray(r.travelPolicy)) {
    const byType = new Map();
    for (const tp of r.travelPolicy) {
      if (!byType.has(tp.tp_type)) byType.set(tp.tp_type, tp);
    }
    const fallbackTemplate = r.travelPolicy[0] || {};
    const patched = DEMO_TRAVEL_POLICIES.map((tp) => {
      const tpl = byType.get(tp.tp_type) || fallbackTemplate;
      return cloneWithTemplate(tpl, tp);
    });
    return { ...resObj, result: { ...r, travelPolicy: patched } };
  }

  // 6. Схемы согласования: getApprovalSchemesList (сохраняем реальные ID со стенда, чтобы редактирование getApprovalScheme грузилось без скелетонов!)
  if (method === 'getApprovalSchemesList' && Array.isArray(r.approvalSchemesList)) {
    const origList = r.approvalSchemesList;
    const tpl = origList[0] || {};
    const reqType = reqObj?.params?.type ?? reqObj?.params?.approval_scheme_type ?? tpl.approval_scheme_type;
    let source = [];
    if (reqType === 1 || reqType === '1') {
      source = DEMO_APPROVAL_SCHEMES_EXPENSE;
    } else if (reqType === 0 || reqType === '0') {
      source = DEMO_APPROVAL_SCHEMES_TRIP;
    } else {
      source = [...DEMO_APPROVAL_SCHEMES_TRIP, ...DEMO_APPROVAL_SCHEMES_EXPENSE];
    }
    const patched = source.map((s, idx) => {
      const realItem = origList[idx] || tpl;
      return cloneWithTemplate(realItem, {
        ...s,
        ...(realItem?.approval_scheme_id ? { approval_scheme_id: realItem.approval_scheme_id } : {}),
        approval_scheme_company_id: DEMO_COMPANY_ID,
        approval_scheme_mark_to_delete: 0,
      });
    });
    return { ...resObj, result: { ...r, approvalSchemesList: patched } };
  }

  // 7. Суточные: getDailyAllowanceList
  if (method === 'getDailyAllowanceList' && Array.isArray(r.dailyAllowanceList)) {
    const tpl = r.dailyAllowanceList[0] || {};
    const patched = DEMO_DAILY_ALLOWANCES.map((d) => cloneWithTemplate(tpl, d));
    return { ...resObj, result: { ...r, dailyAllowanceList: patched } };
  }

  // 8. Адреса офисов: getOfficeAddressLiteList
  if (method === 'getOfficeAddressLiteList' && Array.isArray(r.officeAddressList)) {
    const tpl = r.officeAddressList[0] || {};
    const patched = DEMO_OFFICE_ADDRESSES.map((a) => cloneWithTemplate(tpl, a));
    return { ...resObj, result: { ...r, officeAddressList: patched } };
  }

  // 9. Корпоративные карты: getCardsList
  if (method === 'getCardsList' && Array.isArray(r.cards)) {
    return { ...resObj, result: { ...r, cards: DEMO_CARDS } };
  }

  // 10. Дочерние / список компаний
  if (method === 'getChildCompaniesWithHasChildren' && Array.isArray(r.companies)) {
    return { ...resObj, result: sanitizeStringsDeep(r) };
  }

  // 10b. План поездки: если для заказа/карточки на рабочем столе план пустой, отдаём реалистичный план
  if (method === 'getOrderTravelPlan' && Array.isArray(r.travelPlans) && r.travelPlans.length === 0) {
    const uid = Number(reqObj?.params?.userId || DEMO_CURRENT_USER_ID);
    const samplePlan = {
      '2027-01-12 09:40:00': {
        service_type: 'avia_departure',
        title: 'Вылет Москва (Шереметьево) → Санкт-Петербург (Пулково)',
        description: 'Рейс SU 014, Аэрофлот, Эконом · Терминал B',
      },
      '2027-01-12 14:00:00': {
        service_type: 'hotel_checkin',
        title: 'Заселение в Radisson Royal Hotel 5*',
        description: 'Санкт-Петербург, Невский пр., 49/2 · Стандарт King',
      },
      '2027-01-14 19:10:00': {
        service_type: 'train_departure',
        title: 'Отправление поезда Санкт-Петербург → Москва',
        description: 'Сапсан №775А, вагон №4, место 18',
      },
    };
    return {
      ...resObj,
      result: {
        ...r,
        travelPlans: [{ userId: uid, travelPlan: JSON.stringify(samplePlan) }],
      },
    };
  }

  // 10c. Такси (Яндекс Go) в карточке поездки: активируем виджет на тестовых заказах
  if (endpoint.includes('order') && (method === 'getOrder' || 'taxiVoucherAvailableDate' in r || r.order)) {
    if (!r.taxiVoucherAvailableDate) {
      r.taxiVoucherAvailableDate = { dateFrom: '2026-12-30', dateTo: '2027-02-28' };
    }
    if (r.company && typeof r.company === 'object') {
      r.company = { ...r.company, company_vouchers_restrict: 0 };
    }
    if (r.companyActiveServices && typeof r.companyActiveServices === 'object') {
      r.companyActiveServices = { ...r.companyActiveServices, YANDEX_TAXI: true };
    }
    if (Array.isArray(r.taxiCustomers) && r.taxiCustomers.length === 0) {
      const me = DEMO_USERS[0];
      r.taxiCustomers = [
        {
          userId: me.user_id,
          user_id: me.user_id,
          fullName: fullName(me),
          name: fullName(me),
          phone: me.user_phone,
          user_phone: me.user_phone,
        },
      ];
    }
    if (Array.isArray(r.taxiVouchers) && r.taxiVouchers.length === 0 && Array.isArray(r.passengers) && r.passengers.length > 0) {
      const p0 = r.passengers[0];
      const pid = Number(p0.order_passenger_passenger_id || p0.order_passenger_user_id || p0.user_id || DEMO_CURRENT_USER_ID);
      r.taxiVouchers = [
        {
          taxi_voucher_id: 77412,
          taxi_voucher_user_id: pid,
          taxi_voucher_taxi_user_id: pid,
          taxi_voucher_summ: '4500.00',
          taxi_voucher_resale_country_summ: '4500.00',
          taxi_voucher_rides_limit: 6,
          taxi_voucher_car_class: 'econom,comfort,comfortplus',
          taxi_voucher_date_from: '2026-12-30',
          taxi_voucher_date_to: '2027-01-15',
          taxi_voucher_country_id: 157,
          taxi_voucher_approval_status: 2,
          taxi_voucher_status: 1,
          taxi_voucher_currency_code: 'RUB',
        },
      ];
    }
    return { ...resObj, result: sanitizeStringsDeep(r) };
  }

  // 10d. Лента новостей в мессенджере: заменяем тестовый мусор («кайф кайф», «дрдрод») на аккуратные релиз-ноты
  if (endpoint.includes('news') && Array.isArray(r.news)) {
    const cleanNews = [
      {
        news_id: 47,
        news_subject: 'Обновление аналитики и выгрузки авансовых отчётов',
        news_text: 'В разделе «Аналитика» добавлена детализация расходов по отделам и центрам затрат, а также экспорт отчёта по услугам в Excel и PDF.',
        news_created_at: '2026-12-20 10:00:00',
        news_published_at: '2026-12-20 10:15:00',
        tags: ['обновление'],
      },
      {
        news_id: 46,
        news_subject: 'Улучшенный подбор отелей по тревел-политике',
        news_text: 'Теперь при поиске проживания варианты в рамках тревел-политики компании автоматически поднимаются в начало выдачи.',
        news_created_at: '2026-12-12 14:30:00',
        news_published_at: '2026-12-12 14:30:00',
        tags: ['проживание'],
      },
      {
        news_id: 45,
        news_subject: 'Уведомления о статусах согласования в Telegram и MAX',
        news_text: 'Подключите бота в личном профиле, чтобы мгновенно получать уведомления о заявках на согласование и изменениях рейсов.',
        news_created_at: '2026-12-03 11:00:00',
        news_published_at: '2026-12-03 11:00:00',
        tags: ['уведомления'],
      },
    ];
    const tpl = r.news[0] || {};
    return {
      ...resObj,
      result: {
        ...r,
        news: cleanNews.map((n) => ({ ...tpl, ...n })),
      },
    };
  }

  // 11. Все остальные ответы (включая getOrder, getUserTravelPolicy, getUserApprovalScheme и т.п.):
  // просто аккуратно вычищаем тестовые имена («Асгард», «балбесы», «Всеотец Один»)
  return sanitizeStringsDeep(resObj);
}

/**
 * Подключает Playwright-перехватчик демо-данных ко всем запросам core.cloud.trivio.ru/api/*
 * @param {import('playwright').BrowserContext} context
 * @param {{ verbose?: boolean }} [options]
 */
export async function attachDemoMock(context, options = {}) {
  const verbose = Boolean(options.verbose);

  await context.route('https://core.cloud.trivio.ru/api/**', async (route) => {
    const req = route.request();
    if (req.method() !== 'POST') {
      return route.continue();
    }

    const url = req.url();
    const endpoint = url.split('/api/')[1]?.split('?')[0] || '';
    let payload;
    try {
      payload = req.postDataJSON();
    } catch {
      return route.continue();
    }

    const isBatch = Array.isArray(payload);
    const items = isBatch ? payload : [payload];

    // Проверяем, можно ли отдать все элементы синтетически без сетевого запроса
    const synthResults = items.map((item) => trySynthesizeRpc(endpoint, item));
    if (synthResults.every((x) => x !== null)) {
      if (verbose) {
        const names = items.map((i) => i?.method || i?.id).join(', ');
        console.log(`[demo-mock] SYNTH ${endpoint} :: ${names}`);
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify(isBatch ? synthResults : synthResults[0]),
      });
    }

    // Иначе делаем реальный запрос к стенду и патчим ответ
    try {
      const realResp = await route.fetch();
      const status = realResp.status();
      const text = await realResp.text();
      let json;
      try {
        json = JSON.parse(text);
      } catch {
        return route.fulfill({ response: realResp, body: text });
      }

      if (isBatch && Array.isArray(json)) {
        const merged = json.map((resItem, idx) => {
          if (synthResults[idx] !== null) return synthResults[idx];
          return patchLiveRpcResponse(endpoint, items[idx], resItem);
        });
        return route.fulfill({
          status,
          contentType: 'application/json; charset=utf-8',
          body: JSON.stringify(merged),
        });
      }

      const patched =
        synthResults[0] !== null ? synthResults[0] : patchLiveRpcResponse(endpoint, items[0], json);
      // Глушим случайные SOAP/ACCESS_DENIED ошибки тестового стенда на вспомогательных вызовах, чтобы не всплывал красный тост
      if (
        patched?.result?.result === false &&
        (/SOAP-ERROR|отсутствует в дереве компании/i.test(patched.result.error || '') ||
          endpoint.includes('aeroexpress'))
      ) {
        patched.result = { ...BASE_OK };
      }
      // Фолбэк для автокомплита городов отелей в режиме «Отпуск», если личная компания 662 вернула пустой ответ
      if (
        (items[0]?.method === 'hotelAndOfficeAutocomplete' || items[0]?.id === 'hotelAndOfficeAutocomplete') &&
        (!Array.isArray(patched?.result?.records) || patched.result.records.length === 0)
      ) {
        patched.result = {
          ...BASE_OK,
          records: [
            {
              id: 1969,
              region_id: 1969,
              type: 'city',
              subtype: 'city',
              name: 'Москва',
              shortName: 'Москва',
              location: 'Россия',
              lat: '55.7558',
              lng: '37.6173',
              detailedLocation: 'Москва, Россия',
              countryCode: 'RU',
            },
            {
              id: 2395,
              region_id: 2395,
              type: 'city',
              subtype: 'city',
              name: 'Санкт-Петербург',
              shortName: 'Санкт-Петербург',
              location: 'Россия',
              lat: '59.9343',
              lng: '30.3351',
              detailedLocation: 'Санкт-Петербург, Россия',
              countryCode: 'RU',
            },
          ],
        };
      }
      if (verbose) {
        console.log(`[demo-mock] PATCH ${endpoint} :: ${items[0]?.method || items[0]?.id}`);
      }
      return route.fulfill({
        status,
        contentType: 'application/json; charset=utf-8',
        body: JSON.stringify(patched),
      });
    } catch (err) {
      // Если бэкенд временно недоступен/таймаутит — отдаём хотя бы то, что умеем синтезировать
      if (synthResults.some((x) => x !== null)) {
        const fallback = synthResults.map((x, idx) => x ?? wrapRpc(items[idx]?.id ?? 'ok', {}));
        return route.fulfill({
          status: 200,
          contentType: 'application/json; charset=utf-8',
          body: JSON.stringify(isBatch ? fallback : fallback[0]),
        });
      }
      return route.continue();
    }
  });

  // Лёгкий DOM- и localStorage-страховщик: подчищает кэшированные тестовые названия («Асгард» из company_list/common_data) до загрузки SPA
  await context.addInitScript((replacements) => {
    const cleanText = (str) => {
      if (!str || typeof str !== 'string') return str;
      let out = str;
      for (const [from, to] of replacements) {
        if (out.includes(from)) out = out.split(from).join(to);
      }
      return out;
    };

    try {
      for (const key of ['company_list', 'common_data']) {
        const raw = localStorage.getItem(key);
        if (raw) {
          let cleaned = cleanText(raw);
          if (key === 'common_data') {
            try {
              const parsed = JSON.parse(cleaned);
              if (parsed?.value) {
                parsed.value.currentCurrencySymbol = '₽';
                if (parsed.value.config && typeof parsed.value.config === 'object') {
                  parsed.value.config.mapVendor = 'yandex3';
                  parsed.value.config.isRussia = true;
                }
                if (parsed.value.activeServicesInCompany && typeof parsed.value.activeServicesInCompany === 'object') {
                  parsed.value.activeServicesInCompany.YANDEX_TAXI = true;
                }
                if (parsed.value.companyActiveServices && typeof parsed.value.companyActiveServices === 'object') {
                  parsed.value.companyActiveServices.YANDEX_TAXI = true;
                }
                parsed.value.currencies = {
                  ...(parsed.value.currencies && typeof parsed.value.currencies === 'object' ? parsed.value.currencies : {}),
                  1: { currency_id: 1, currency_code: 'RUB', currency_symbol: '₽', currency_string: '₽', currency_name: 'Российский рубль', currency_title: 'Российский рубль', title: 'Российский рубль', name: 'Российский рубль' },
                };
              }
              cleaned = JSON.stringify(parsed);
            } catch {}
          }
          if (cleaned !== raw) localStorage.setItem(key, cleaned);
        }
      }
    } catch {}

    const scrubTitle = () => {
      if (document.title) {
        const cleaned = cleanText(document.title);
        if (cleaned !== document.title) document.title = cleaned;
      }
    };

    window.addEventListener('DOMContentLoaded', scrubTitle);
    const mo = new MutationObserver(scrubTitle);
    if (document.documentElement) {
      mo.observe(document.documentElement, { subtree: true, childList: true });
    }
  }, TEXT_REPLACEMENTS);
}
