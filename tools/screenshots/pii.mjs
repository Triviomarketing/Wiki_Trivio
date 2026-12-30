import fs from 'node:fs';

// === Реалистичные вымышленные профили (initials = Фамилия[0] + Имя[0]) ===
const FAKE_PEOPLE = [
  { first: 'Александр', last: 'Смирнов', middle: 'Сергеевич', initials: 'СА', email: 'a.smirnov@vector-demo.ru', phone: '+7 (999) 101-10-01' },
  { first: 'Елена', last: 'Волкова', middle: 'Андреевна', initials: 'ВЕ', email: 'e.volkova@vector-demo.ru', phone: '+7 (999) 101-10-02' },
  { first: 'Дмитрий', last: 'Соколов', middle: 'Игоревич', initials: 'СД', email: 'd.sokolov@vector-demo.ru', phone: '+7 (999) 101-10-03' },
  { first: 'Анна', last: 'Морозова', middle: 'Дмитриевна', initials: 'МА', email: 'a.morozova@vector-demo.ru', phone: '+7 (999) 101-10-04' },
  { first: 'Сергей', last: 'Новиков', middle: 'Алексеевич', initials: 'НС', email: 's.novikov@vector-demo.ru', phone: '+7 (999) 101-10-05' },
  { first: 'Ольга', last: 'Петрова', middle: 'Викторовна', initials: 'ПО', email: 'o.petrova@vector-demo.ru', phone: '+7 (999) 101-10-06' },
  { first: 'Михаил', last: 'Козлов', middle: 'Олегович', initials: 'КМ', email: 'm.kozlov@vector-demo.ru', phone: '+7 (999) 101-10-07' },
  { first: 'Наталья', last: 'Лебедева', middle: 'Павловна', initials: 'ЛН', email: 'n.lebedeva@vector-demo.ru', phone: '+7 (999) 101-10-08' },
  { first: 'Андрей', last: 'Фёдоров', middle: 'Николаевич', initials: 'ФА', email: 'a.fedorov@vector-demo.ru', phone: '+7 (999) 101-10-09' },
  { first: 'Мария', last: 'Кузнецова', middle: 'Ивановна', initials: 'КМ', email: 'm.kuznetsova@vector-demo.ru', phone: '+7 (999) 101-10-10' },
];

const FAKE_COMPANIES = [
  'ООО «Вектор»',
  'ООО «Горизонт»',
  'АО «СеверТех»',
  'ООО «Альтаир Групп»',
];

const FAKE_DEPARTMENTS = [
  'Отдел развития',
  'Коммерческий департамент',
  'Финансовый отдел',
  'Проектный офис',
];

// Случайный ненулевой сдвиг даты в диапазоне [-5 .. +5] дней (без 0)
const DATE_SHIFTS = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];

function randomDateShift() {
  return DATE_SHIFTS[Math.floor(Math.random() * DATE_SHIFTS.length)];
}

function shiftIsoDateString(str, shiftDays = randomDateShift()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(.*)$/.exec(str);
  if (!m) return str;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return str;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  dt.setUTCDate(dt.getUTCDate() + shiftDays);
  const ny = dt.getUTCFullYear();
  const nmo = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const nd = String(dt.getUTCDate()).padStart(2, '0');
  return `${ny}-${nmo}-${nd}${m[4]}`;
}

// Auth-эндпоинты и сторонние карты не перехватываем
const SKIP_URL_RE = /(\/(auth|login|logout|oauth|token|refresh|session|2fa|otp|sso|keycloak|openid)\b|api\.mapbox\.com)/i;

class FakeMapper {
  constructor() {
    this.map = new Map();
    this.counters = {
      person: 0,
      company: 0,
      dept: 0,
      trip: 10400,
      order: 50200,
      doc: 451000,
      pnr: 0,
      money: 0,
      small: 0,
    };
  }

  getPerson(seedKey) {
    const key = `person:${String(seedKey || '').toLowerCase()}`;
    if (!this.map.has(key)) {
      const p = FAKE_PEOPLE[this.counters.person % FAKE_PEOPLE.length];
      this.counters.person += 1;
      this.map.set(key, p);
    }
    return this.map.get(key);
  }

  getCompany(orig) {
    const key = `company:${String(orig).toLowerCase()}`;
    if (!this.map.has(key)) {
      const c = FAKE_COMPANIES[this.counters.company % FAKE_COMPANIES.length];
      this.counters.company += 1;
      this.map.set(key, c);
    }
    return this.map.get(key);
  }

  getDept(orig) {
    const key = `dept:${String(orig).toLowerCase()}`;
    if (!this.map.has(key)) {
      const d = FAKE_DEPARTMENTS[this.counters.dept % FAKE_DEPARTMENTS.length];
      this.counters.dept += 1;
      this.map.set(key, d);
    }
    return this.map.get(key);
  }

  getMoney(orig) {
    const pool = [148500, 42300, 18900, 76400, 312000, 9500, 54200, 228000];
    const key = `money:${orig}`;
    if (!this.map.has(key)) {
      const val = pool[this.counters.money % pool.length];
      this.counters.money += 1;
      this.map.set(key, val);
    }
    const fake = this.map.get(key);
    return typeof orig === 'number' ? fake : String(fake);
  }

  getSmallCount(orig) {
    const pool = [4, 7, 2, 5, 3, 6, 8];
    const key = `small:${orig}`;
    if (!this.map.has(key)) {
      const val = pool[this.counters.small % pool.length];
      this.counters.small += 1;
      this.map.set(key, val);
    }
    const fake = this.map.get(key);
    return typeof orig === 'number' ? fake : String(fake);
  }

  getNumberLike(kind, orig) {
    const str = String(orig);
    const key = `${kind}:${str}`;
    if (this.map.has(key)) return this.map.get(key);

    let fake;
    if (kind === 'trip') {
      this.counters.trip += 1;
      fake = /^\d+$/.test(str) ? String(this.counters.trip) : `TRV-${this.counters.trip}`;
    } else if (kind === 'order') {
      this.counters.order += 1;
      fake = /^\d+$/.test(str) ? String(this.counters.order) : `ORD-${this.counters.order}`;
    } else if (kind === 'pnr') {
      const pool = ['K7M4XP', 'R9T2VN', 'B4W8QL', 'M2H6ZD', 'N5C9YF', 'P8J3KR'];
      fake = pool[this.counters.pnr % pool.length];
      this.counters.pnr += 1;
    } else if (kind === 'ticket') {
      this.counters.doc += 1;
      fake = `555-${this.counters.doc}019`;
    } else if (kind === 'passport') {
      this.counters.doc += 1;
      fake = `4509 ${this.counters.doc}`;
    } else {
      this.counters.doc += 1;
      fake = String(this.counters.doc);
    }

    this.map.set(key, typeof orig === 'number' ? Number(fake.replace(/\D/g, '')) || this.counters.trip : fake);
    return this.map.get(key);
  }
}

const FIRST_NAME_KEYS = new Set(['firstname', 'first_name', 'givenname', 'fname', 'name_ru', 'name_en']);
const LAST_NAME_KEYS = new Set(['lastname', 'last_name', 'surname', 'familyname', 'lname', 'surname_ru', 'surname_en']);
const MIDDLE_NAME_KEYS = new Set(['middlename', 'middle_name', 'patronymic', 'patronymic_ru', 'secondname', 'second_name']);
const FULL_NAME_KEYS = new Set([
  'fullname', 'full_name', 'fio', 'displayname', 'display_name',
  'username', 'user_name', 'employeename', 'employee_name',
  'passengername', 'passenger_name', 'managername', 'manager_name',
  'authorname', 'author_name', 'approvername', 'approver_name',
  'creatorname', 'creator_name', 'contactname', 'contact_name',
  'travellername', 'travelername', 'shortfio', 'fio_short', 'curator', 'curator_name',
]);
const EMAIL_KEYS = new Set(['email', 'mail', 'useremail', 'user_email', 'workemail', 'work_email', 'contactemail', 'contact_email']);
const PHONE_KEYS = new Set(['phone', 'phonenumber', 'phone_number', 'mobile', 'mobilephone', 'mobile_phone', 'telephone', 'tel', 'contactphone']);
const COMPANY_KEYS = new Set([
  'companyname', 'company_name', 'order_company_name', 'organizationname', 'organization_name',
  'legalname', 'legal_name', 'clientname', 'client_name', 'employername',
  'counterpartyname', 'counterparty_name', 'orgname', 'org_name', 'company_title', 'legal_entity',
]);
const DEPT_KEYS = new Set(['departmentname', 'department_name', 'subdivisionname', 'divisionname']);
const TRIP_NUM_KEYS = new Set(['tripnumber', 'trip_number', 'tripcode', 'trip_code', 'business_trip_number']);
const ORDER_NUM_KEYS = new Set([
  'ordernumber', 'order_number', 'bookingnumber', 'booking_number',
  'requestnumber', 'request_number', 'invoicenumber', 'invoice_number',
  'reservationnumber', 'reservation_number', 'contractnumber', 'contract_number',
]);
const PNR_KEYS = new Set(['pnr', 'locator', 'bookingcode', 'booking_code', 'reservationcode', 'gds_locator']);
const TICKET_KEYS = new Set(['ticketnumber', 'ticket_number', 'eticket', 'blanknumber', 'blank_number']);
const PASSPORT_KEYS = new Set(['passport', 'passportnumber', 'passport_number', 'documentnumber', 'document_number', 'docnumber', 'doc_number', 'snils']);
const INN_KEYS = new Set(['inn', 'kpp', 'ogrn', 'bik', 'bankaccount', 'bank_account', 'corraccount', 'cardnumber', 'card_number', 'pan']);
const LOYALTY_KEYS = new Set(['bonuscard', 'bonus_card', 'loyaltynumber', 'loyalty_number', 'milescard', 'miles_card', 'frequentflyer']);
const BIRTH_KEYS = new Set(['birthdate', 'birth_date', 'birthday', 'dob', 'dateofbirth', 'date_of_birth']);
const AVATAR_KEYS = new Set(['avatar', 'avatarurl', 'avatar_url', 'photo', 'photourl', 'photo_url', 'userphoto', 'user_photo']);
const MONEY_KEYS = new Set([
  'balance', 'deposit', 'creditlimit', 'credit_limit', 'debt', 'overdraft',
  'amount', 'totalamount', 'total_amount', 'sum', 'totalsum', 'total_sum',
  'currentco2footprintgrams', 'previousco2footprintgrams',
]);
const COUNT_KEYS = new Set([
  'numberofpassengers', 'numberoftrackedflights', 'numberofdelayedflights',
  'numberofcancelledflights', 'numberofcities', 'acceptationcount',
  'waitingservicescount', 'blockedservicescount', 'countwaiting',
  'countwaitingall', 'countwaitingmy',
  'currentaverageorderdepth', 'previousaverageorderdepth',
]);
const PERCENT_KEYS = new Set([
  'currentreturnpercent', 'previousreturnpercent',
  'currentwithintravelpolitics', 'previouswithintravelpolitics',
]);
const DATE_KEYS = new Set([
  'deadline_date', 'request_cancel_date', 'trip_end_date', 'trip_start_date',
  'start_date', 'end_date', 'departure_date', 'arrival_date',
]);

function isPersonObject(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  const lk = Object.keys(obj).map((k) => k.toLowerCase());
  return lk.some((k) =>
    FIRST_NAME_KEYS.has(k) || LAST_NAME_KEYS.has(k) || EMAIL_KEYS.has(k) ||
    PHONE_KEYS.has(k) || PASSPORT_KEYS.has(k) || BIRTH_KEYS.has(k)
  );
}

function sanitizeJsonValue(val, mapper, parentIsPerson = false, personCtx = null) {
  if (val === null || val === undefined) return val;
  if (Array.isArray(val)) return val.map((item) => sanitizeJsonValue(item, mapper, false, null));
  if (typeof val !== 'object') return val;

  const looksLikePerson = parentIsPerson || isPersonObject(val);
  let activePerson = personCtx;
  if (looksLikePerson && !activePerson) {
    const seed =
      val.id || val.userId || val.user_id || val.employeeId || val.email ||
      `${val.lastName || val.last_name || val.surname || ''}:${val.firstName || val.first_name || val.name || ''}`;
    activePerson = mapper.getPerson(seed || Math.random());
  }

  const objDateShift = randomDateShift();
  const out = {};
  for (const [k, v] of Object.entries(val)) {
    const lk = k.toLowerCase();

    if (typeof v === 'string' || typeof v === 'number') {
      const strVal = String(v).trim();
      if (!strVal) {
        out[k] = v;
        continue;
      }

      // Не трогаем публичные контакты самой поддержки Trivio
      if (/^(support|corp)@trivio\.ru$/i.test(strVal) || strVal.includes('023-59-00')) {
        out[k] = v;
        continue;
      }

      if (FIRST_NAME_KEYS.has(lk) || (looksLikePerson && lk === 'name')) {
        out[k] = (activePerson || mapper.getPerson(strVal)).first;
        continue;
      }
      if (LAST_NAME_KEYS.has(lk)) {
        out[k] = (activePerson || mapper.getPerson(strVal)).last;
        continue;
      }
      if (MIDDLE_NAME_KEYS.has(lk)) {
        out[k] = (activePerson || mapper.getPerson(strVal)).middle;
        continue;
      }
      if (FULL_NAME_KEYS.has(lk)) {
        const p = activePerson || mapper.getPerson(strVal);
        const words = strVal.split(/\s+/).length;
        out[k] = words >= 3 ? `${p.last} ${p.first} ${p.middle}` : `${p.last} ${p.first}`;
        continue;
      }
      if (EMAIL_KEYS.has(lk)) {
        out[k] = (activePerson || mapper.getPerson(strVal)).email;
        continue;
      }
      if (PHONE_KEYS.has(lk)) {
        out[k] = (activePerson || mapper.getPerson(strVal)).phone;
        continue;
      }
      if (COMPANY_KEYS.has(lk)) {
        out[k] = mapper.getCompany(strVal);
        continue;
      }
      if (DEPT_KEYS.has(lk)) {
        out[k] = mapper.getDept(strVal);
        continue;
      }
      if (TRIP_NUM_KEYS.has(lk)) {
        out[k] = mapper.getNumberLike('trip', v);
        continue;
      }
      if (ORDER_NUM_KEYS.has(lk)) {
        out[k] = mapper.getNumberLike('order', v);
        continue;
      }
      if (PNR_KEYS.has(lk)) {
        out[k] = mapper.getNumberLike('pnr', v);
        continue;
      }
      if (TICKET_KEYS.has(lk)) {
        out[k] = mapper.getNumberLike('ticket', v);
        continue;
      }
      if (PASSPORT_KEYS.has(lk)) {
        out[k] = mapper.getNumberLike('passport', v);
        continue;
      }
      if (INN_KEYS.has(lk)) {
        out[k] = lk === 'kpp' ? '770101001' : lk === 'bik' ? '044525225' : lk.includes('card') || lk === 'pan' ? '•••• 4242' : '7701234567';
        continue;
      }
      if (LOYALTY_KEYS.has(lk)) {
        out[k] = 'SU-000123456';
        continue;
      }
      if (BIRTH_KEYS.has(lk)) {
        out[k] = /^\d{4}-\d{2}-\d{2}/.test(strVal) ? '1990-05-15' : '15.05.1990';
        continue;
      }
      if (AVATAR_KEYS.has(lk)) {
        out[k] = null;
        continue;
      }
      if (MONEY_KEYS.has(lk) && Number(strVal) !== 0) {
        out[k] = mapper.getMoney(v);
        continue;
      }
      if (COUNT_KEYS.has(lk) && Number(strVal) > 0) {
        out[k] = mapper.getSmallCount(v);
        continue;
      }
      if (PERCENT_KEYS.has(lk) && Number(strVal) > 0) {
        out[k] = lk.includes('politics') ? 92 : 8;
        continue;
      }
      if (DATE_KEYS.has(lk) && typeof v === 'string') {
        out[k] = shiftIsoDateString(v, objDateShift);
        continue;
      }

      if (typeof v === 'string' && v.includes('@') && /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(v)) {
        out[k] = v.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, (m) =>
          /^(support|corp)@trivio\.ru$/i.test(m) ? m : 'demo@vector-demo.ru'
        );
        continue;
      }
    }

    out[k] = sanitizeJsonValue(v, mapper, false, null);
  }

  return out;
}

/**
 * Локальные правила замен (файл pii-custom.json в .gitignore, никогда не уходит в git).
 */
export function loadCustomPiiRules(filePath = 'pii-custom.json') {
  if (!fs.existsSync(filePath)) {
    return { exact: {}, blurSelectors: [], replaceNumbers: true };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return {
      exact: parsed.exact || {},
      blurSelectors: Array.isArray(parsed.blurSelectors) ? parsed.blurSelectors : [],
      replaceNumbers: parsed.replaceNumbers !== false,
    };
  } catch {
    return { exact: {}, blurSelectors: [], replaceNumbers: true };
  }
}

/**
 * Уровень 1: перехват API-ответов на лету и замена ПД до отрисовки страницы.
 */
export async function attachPiiApiInterceptor(context, { enabled = true } = {}) {
  let isEnabled = enabled;
  const mapper = new FakeMapper();

  await context.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    const rType = req.resourceType();

    if (!isEnabled || (rType !== 'fetch' && rType !== 'xhr') || SKIP_URL_RE.test(url)) {
      return route.continue();
    }

    try {
      const response = await route.fetch();
      const ct = response.headers()['content-type'] || '';
      if (!ct.includes('application/json')) {
        return route.fulfill({ response });
      }

      const rawText = await response.text();
      let parsed;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        return route.fulfill({ response, body: rawText });
      }

      const sanitized = sanitizeJsonValue(parsed, mapper);
      return route.fulfill({
        response,
        body: JSON.stringify(sanitized),
      });
    } catch {
      return route.continue();
    }
  });

  return {
    setEnabled(val) {
      isEnabled = Boolean(val);
    },
    isEnabled() {
      return isEnabled;
    },
  };
}

/**
 * Скрывает только общий скроллбар окна страницы (внутренние скроллбары платформы остаются).
 */
export async function hideScrollbars(page) {
  await page.addStyleTag({
    content: `
      html, body {
        scrollbar-width: none !important;
        -ms-overflow-style: none !important;
      }
      html::-webkit-scrollbar, body::-webkit-scrollbar {
        display: none !important;
        width: 0 !important;
        height: 0 !important;
      }
    `,
  }).catch(() => {});
}

/**
 * Уровень 2: точечная DOM-подмена по реальным Vue CSS Module селекторам Trivio,
 * синхронизация инициалов аватарок с ФИО, сдвиг дат на +3 календарных дня
 * и полная подмена всех цифр, балансов, процентов и номеров.
 */
export async function sanitizeDomPii(page, customRules = loadCustomPiiRules()) {
  await page.evaluate(({ exact, blurSelectors, replaceNumbers }) => {
    const exactEntries = Object.entries(exact || {})
      .filter(([from]) => from && from.trim().length > 0 && !from.startsWith('Замените_на_'))
      .sort((a, b) => b[0].length - a[0].length);

    // Инициалы строго = Фамилия[0] + Имя[0]
    const people = [
      { full: 'Смирнов Александр Сергеевич', short: 'Смирнов Александр', first: 'Александр', initials: 'СА' },
      { full: 'Волкова Елена Андреевна', short: 'Волкова Елена', first: 'Елена', initials: 'ВЕ' },
      { full: 'Соколов Дмитрий Игоревич', short: 'Соколов Дмитрий', first: 'Дмитрий', initials: 'СД' },
      { full: 'Морозова Анна Дмитриевна', short: 'Морозова Анна', first: 'Анна', initials: 'МА' },
      { full: 'Новиков Сергей Алексеевич', short: 'Новиков Сергей', first: 'Сергей', initials: 'НС' },
      { full: 'Петрова Ольга Викторовна', short: 'Петрова Ольга', first: 'Ольга', initials: 'ПО' },
      { full: 'Козлов Михаил Олегович', short: 'Козлов Михаил', first: 'Михаил', initials: 'КМ' },
      { full: 'Лебедева Наталья Павловна', short: 'Лебедева Наталья', first: 'Наталья', initials: 'ЛН' },
    ];
    const currentUser = people[0]; // Смирнов Александр Сергеевич -> СА
    const fakeCompany = 'ООО «Вектор»';
    const fakeManager = 'Кузнецов Максим';

    const fakeMoneyExact = [
      '4 250 000,00', '148 500,00', '42 300,00', '18 900,00',
      '76 400,00', '9 500,00', '54 200,00', '312 000,00', '1 840 000,00',
    ];
    const fakeMoneyInt = ['4 250 000', '148 500', '42 300', '18 900', '76 400', '9 500', '312 000'];
    const fakeMoneyShort = ['1.4 млн', '820 тыс.', '450 тыс.', '210 тыс.', '2.3 млн'];
    const fakePercents = ['+5.4%', '+3.2%', '+7.8%', '-1.5%', '92%', '14%'];

    // Начинаем с index 1 для других сотрудников, чтобы 0 всегда был текущий юзер (СА)
    let personIdx = 1;
    let moneyIdx = 0;
    let intMoneyIdx = 0;
    let shortMoneyIdx = 0;
    let pctIdx = 0;
    let idCounter = 10401;
    let docCounter = 21501;
    const seen = new Map();

    const mapOnce = (prefix, key, factory) => {
      const k = `${prefix}:${String(key).trim().toLowerCase()}`;
      if (!seen.has(k)) seen.set(k, factory());
      return seen.get(k);
    };

    const getFakePerson = (orig) => {
      const norm = String(orig || '').trim().toLowerCase();
      if (!norm) return currentUser;
      return mapOnce('person', norm, () => {
        const p = people[personIdx % people.length];
        personIdx += 1;
        return p;
      });
    };

    const setAvatarEl = (avatarEl, person) => {
      if (!avatarEl) return;
      const img = avatarEl.querySelector('img');
      if (img) {
        img.style.filter = 'blur(8px)';
      } else {
        avatarEl.textContent = person.initials;
      }
      avatarEl.dataset.piiSynced = '1';
    };

    const replaceFirstTextNode = (el, newText) => {
      if (!el) return;
      for (const ch of el.childNodes) {
        if (ch.nodeType === 3 && ch.nodeValue && ch.nodeValue.trim()) {
          ch.nodeValue = newText;
          return;
        }
      }
      el.textContent = newText;
    };

    // === Хелпер случайного сдвига реальных календарных дат в диапазоне [-5 .. +5] (без 0) ===
    const MONTHS_GEN = [
      'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
      'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
    ];
    const MONTHS_SHORT = [
      'янв', 'фев', 'мар', 'апр', 'мая', 'июн',
      'июл', 'авг', 'сен', 'окт', 'ноя', 'дек',
    ];
    const SHIFTS = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
    const pickShift = (key) => mapOnce('dshift', key, () => SHIFTS[Math.floor(Math.random() * SHIFTS.length)]);

    const shiftCalendarDate = (year, monthIndex0, day, shiftDays) => {
      const dt = new Date(year, monthIndex0, day);
      if (Number.isNaN(dt.getTime())) return null;
      dt.setDate(dt.getDate() + shiftDays);
      return dt;
    };

    const formatDdMmYyyy = (dt) => {
      const nd = String(dt.getDate()).padStart(2, '0');
      const nmo = String(dt.getMonth() + 1).padStart(2, '0');
      return `${nd}.${nmo}.${dt.getFullYear()}`;
    };

    // Диапазоны дат «18.01.2027 - 20.01.2027» сдвигаем одним общим случайным сдвигом, чтобы начало всегда оставалось раньше конца
    const rangeRe = /\b([0-3]\d)\.([0-1]\d)\.(20\d{2})(\s*[-–—]\s*)([0-3]\d)\.([0-1]\d)\.(20\d{2})\b/g;
    const ddmmyyyyRe = /\b([0-3]\d)\.([0-1]\d)\.(20\d{2})\b/g;
    const verbalDateRe = /\b([1-9]|[12]\d|3[01])([\s\u00a0\u202f]+)(января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря|янв\.?|фев\.?|мар\.?|апр\.?|июн\.?|июл\.?|авг\.?|сен\.?|окт\.?|ноя\.?|дек\.?)(?:([\s\u00a0\u202f]+)(20\d{2}))?\b/gi;

    const shiftDatesInText = (text) => {
      const replacedRanges = [];
      let out = text.replace(rangeRe, (m, d1, m1, y1, sep, d2, m2, y2) => {
        const shift = pickShift(m);
        const dt1 = shiftCalendarDate(Number(y1), Number(m1) - 1, Number(d1), shift);
        const dt2 = shiftCalendarDate(Number(y2), Number(m2) - 1, Number(d2), shift);
        if (!dt1 || !dt2) return m;
        const idx = replacedRanges.push(`${formatDdMmYyyy(dt1)}${sep}${formatDdMmYyyy(dt2)}`) - 1;
        return `\u0000RANGE_${idx}\u0000`;
      });

      out = out.replace(ddmmyyyyRe, (m, dd, mm, yyyy) => {
        const d = Number(dd);
        const mo = Number(mm);
        const y = Number(yyyy);
        if (mo < 1 || mo > 12 || d < 1 || d > 31) return m;
        const shifted = shiftCalendarDate(y, mo - 1, d, pickShift(m));
        if (!shifted) return m;
        return formatDdMmYyyy(shifted);
      });

      out = out.replace(/\u0000RANGE_(\d+)\u0000/g, (_, idx) => replacedRanges[Number(idx)]);

      out = out.replace(verbalDateRe, (m, dd, sp1, monRaw, sp2, yyyy) => {
        const d = Number(dd);
        const low = monRaw.toLowerCase().replace(/\.$/, '');
        let mIdx = MONTHS_GEN.indexOf(low);
        const isShort = mIdx === -1;
        if (isShort) mIdx = MONTHS_SHORT.indexOf(low);
        if (mIdx === -1 || d < 1 || d > 31) return m;
        const baseYear = yyyy ? Number(yyyy) : new Date().getFullYear();
        const shifted = shiftCalendarDate(baseYear, mIdx, d, pickShift(m));
        if (!shifted) return m;
        const newMon = isShort ? MONTHS_SHORT[shifted.getMonth()] : MONTHS_GEN[shifted.getMonth()];
        const dot = monRaw.endsWith('.') ? '.' : '';
        return yyyy
          ? `${shifted.getDate()}${sp1}${newMon}${dot}${sp2}${shifted.getFullYear()}`
          : `${shifted.getDate()}${sp1}${newMon}${dot}`;
      });

      return out;
    };

    // === A. Точечные селекторы Trivio ===

    // 1. Текущий пользователь: приветствие, аватар в шапке, карточка в меню профиля
    document.querySelectorAll('[class*="DesktopHeaderInfo_title_"]').forEach((el) => {
      if (/привет/i.test(el.textContent || '')) {
        el.textContent = `👋 Привет, ${currentUser.first}!`;
      }
    });
    document.querySelectorAll('[class*="UserProfileMenu_userLogo_"] [class*="UserAvatar_userAvatar_"], [class*="TopMenuWeb_userActions_"] [class*="UserAvatar_userAvatar_"]').forEach((av) => {
      setAvatarEl(av, currentUser);
    });
    document.querySelectorAll('[class*="UserProfileMenuPanel_profilePanel_"]').forEach((panel) => {
      const nameEl = panel.querySelector('[class*="UserProfileMenuPanel_profileIdentity_"] .text-bold');
      if (nameEl) replaceFirstTextNode(nameEl, currentUser.full);
      panel.querySelectorAll('[class*="UserAvatar_userAvatar_"]').forEach((av) => setAvatarEl(av, currentUser));
    });

    // 2. Карточка профиля (может быть свой или чужой сотрудник — синхронизируем аватарку с ФИО)
    document.querySelectorAll('[class*="UserProfile_viewBlock_"]').forEach((block) => {
      const nameEl = block.querySelector('[class*="UserViewBlock_userFullName_"]');
      const orig = (nameEl?.textContent || '').trim();
      const person = orig ? getFakePerson(orig) : currentUser;
      if (nameEl) replaceFirstTextNode(nameEl, person.full);
      block.querySelectorAll('[class*="UserAvatar_userAvatar_"]').forEach((av) => setAvatarEl(av, person));
    });

    // 3. Карточки актуальных поездок на рабочем столе (ФИО + кружок-аватарка вместе!)
    document.querySelectorAll('[class*="IndexAdditionalTripCard_userBlock_"]').forEach((block) => {
      const nameEl = block.querySelector('.text-bold');
      const orig = (nameEl?.textContent || '').trim();
      if (!orig) return;
      const person = getFakePerson(orig);
      const fake = orig.split(/\s+/).length >= 3 ? person.full : person.short;
      replaceFirstTextNode(nameEl, fake);
      block.querySelectorAll('[class*="UserAvatar_userAvatar_"]').forEach((av) => setAvatarEl(av, person));
    });

    // 4. Списки пассажиров в /order/index (каждый аватар + ФИО синхронно!)
    document.querySelectorAll('[class*="UserListTrim_usersList_"]').forEach((wrap) => {
      const avatars = [...wrap.querySelectorAll('[class*="UserAvatar_userAvatar_"]')];
      const matchedPeople = [];
      const walker = document.createTreeWalker(wrap, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        if (n.parentElement?.closest?.('[class*="UserAvatar_userAvatar_"]')) continue;
        const t = (n.nodeValue || '').trim();
        if (!t || t.length <= 2) continue;
        if (/^[А-ЯЁ][а-яё]+\s+[А-ЯЁ][а-яё]+/.test(t)) {
          const p = getFakePerson(t);
          matchedPeople.push(p);
          n.nodeValue = t.split(/\s+/).length >= 3 ? p.full : p.short;
        }
      }
      avatars.forEach((av, i) => {
        const p = matchedPeople[i] || getFakePerson(`av-${i}`);
        setAvatarEl(av, p);
      });
    });

    // 5. Пассажиры в карточке услуги и создатель поездки
    document.querySelectorAll('[class*="OrderServicePassengers_passengerBlock_"], [class*="ServicePassengerHeader_labelHeader_"]').forEach((block) => {
      const nameEl = block.querySelector('[class*="ServicePassengerHeader_userName_"], .text-bold');
      const orig = (nameEl?.textContent || '').trim();
      if (!orig) return;
      const p = getFakePerson(orig);
      replaceFirstTextNode(nameEl, orig.split(/\s+/).length >= 3 ? p.full : p.short);
      block.querySelectorAll('[class*="UserAvatar_userAvatar_"]').forEach((av) => setAvatarEl(av, p));
    });
    document.querySelectorAll('[class*="OrderInfoContactBlock_orderInfo_"] span[title]').forEach((el) => {
      const orig = (el.textContent || '').trim();
      if (!orig || orig.length < 3) return;
      const p = getFakePerson(orig);
      const fake = orig.split(/\s+/).length >= 3 ? p.full : p.short;
      replaceFirstTextNode(el, fake);
      el.setAttribute('title', fake);
    });

    // 6. Сотрудники в мониторинге вылетов
    document.querySelectorAll('[class*="AviaTrackerSegment_columnTitle_"]').forEach((el) => {
      const t = (el.textContent || '').trim();
      if (/^[А-ЯЁ][а-яё]{2,}\s+[А-ЯЁ][а-яё]{2,}$/.test(t)) {
        el.textContent = getFakePerson(t).short;
      }
    });

    // 7. Карточки сотрудников в /company/edit (#personal, #employee) — синхронизируем имя + аватарку
    document.querySelectorAll('[class*="CompanyEditListItem_blockItem_"]').forEach((item) => {
      let itemPerson = null;
      const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        if (n.parentElement?.closest?.('[class*="UserAvatar_userAvatar_"]')) continue;
        let t = n.nodeValue || '';
        if (/руководитель:\s*[А-ЯЁ]/i.test(t)) {
          n.nodeValue = t.replace(/(руководитель:\s*)([А-ЯЁ][а-яё]+(?:\s+[А-ЯЁ][а-яё]+){1,2})/gi, (_, pref, name) => {
            const p = getFakePerson(name);
            return `${pref}${p.short}`;
          });
        } else if (/^[А-ЯЁ][а-яё]{2,}\s+[А-ЯЁ][а-яё]{2,}/.test(t.trim())) {
          const p = getFakePerson(t.trim());
          itemPerson = p;
          n.nodeValue = t.trim().split(/\s+/).length >= 3 ? p.full : p.short;
        }
      }
      if (itemPerson) {
        item.querySelectorAll('[class*="UserAvatar_userAvatar_"]').forEach((av) => setAvatarEl(av, itemPerson));
      }
    });

    // Остальные несинхронизированные аватарки (фоллбэк)
    document.querySelectorAll('[class*="UserAvatar_userAvatar_"]').forEach((av) => {
      if (av.dataset.piiSynced === '1') return;
      const t = (av.textContent || '').trim();
      if (/^[А-ЯЁA-Z]{1,2}$/.test(t)) {
        setAvatarEl(av, getFakePerson(`init:${t}`));
      } else {
        const img = av.querySelector('img');
        if (img) img.style.filter = 'blur(8px)';
      }
    });

    // 8. Сервис-менеджер и куратор договора
    document.querySelectorAll('[class*="UserProfileMenuPanel_contactText_"]').forEach((el) => {
      const t = (el.textContent || '').trim();
      if (/^[А-ЯЁ][а-яё]+\s+[А-ЯЁ][а-яё]+/.test(t)) el.textContent = fakeManager;
    });
    document.querySelectorAll('[class*="CompanyEditAsideBar_info_row_"]').forEach((el) => {
      if (/куратор:/i.test(el.textContent || '')) el.textContent = `куратор: ${fakeManager}`;
    });

    // 9. Название компании во всех местах
    const companySelectors = [
      '[class*="DesktopHeaderInfo_selectCompany_"] [class*="ui-tree-select_selectionItem_"]',
      '[class*="UserProfileMenuPanel_companyName_"]',
      '[class*="OrderSearchBlock_header_"] .text-bold',
      '[class*="OrderInfoContactBlock_companyLink_"]',
      '[class*="IndexAdditionalTripCard_userBlock_"] .text-color-secondary-dark',
      '[class*="SelectCompany_selectItem_"]',
      '[class*="CompanyEditLeftMenu_companyName_"]',
    ];
    for (const sel of companySelectors) {
      document.querySelectorAll(sel).forEach((el) => {
        const txt = (el.textContent || '').trim();
        if (txt && !/^#\d+/.test(txt)) replaceFirstTextNode(el, fakeCompany);
      });
    }

    // 10. Финансовые виджеты дашборда и финансов (даже если ₽ в отдельном span!)
    if (replaceNumbers) {
      document.querySelectorAll('[class*="DesktopFinanceInfo_title_"]').forEach((el) => {
        const raw = (el.textContent || '').trim();
        if (!/\d/.test(raw)) return;
        const cur = /(₽|руб\.?|RUB|USD|EUR|\$|€)/i.exec(raw)?.[1] || '₽';
        if (/млн|тыс/i.test(raw)) {
          el.textContent = `${mapOnce('dfshort', raw, () => fakeMoneyShort[shortMoneyIdx++ % fakeMoneyShort.length])} ${cur}`;
        } else {
          el.textContent = `${mapOnce('dfexact', raw, () => fakeMoneyExact[moneyIdx++ % fakeMoneyExact.length])} ${cur}`;
        }
      });

      document.querySelectorAll('[class*="DesktopFinanceInfo_additionalTitle_"]').forEach((el) => {
        if (/[+-]?\d/.test(el.textContent || '')) {
          el.textContent = mapOnce('pct', el.textContent, () => fakePercents[pctIdx++ % fakePercents.length]);
        }
      });

      // Счётчики на виджетах дашборда и отчётов (включая числа в отдельных span без валюты)
      const countSelectors = [
        '[class*="TableCommonWidget_count_"]',
        '[class*="TrackerWidgetWrapper_"] [class*="count" i]',
        '[class*="Desktop"] [class*="count" i]',
        '[class*="Desktop"] [class*="value" i]',
        '[class*="Desktop"] [class*="number" i]',
      ];
      for (const sel of countSelectors) {
        document.querySelectorAll(sel).forEach((el) => {
          const raw = (el.textContent || '').trim();
          if (/^\d{1,3}$/.test(raw) && Number(raw) > 0) {
            el.textContent = mapOnce('cnt', `${sel}:${raw}`, () => String(2 + (idCounter++ % 7)));
          }
        });
      }
    }

    // 11. Паспорта, даты рождения, мильные карты
    document.querySelectorAll('[class*="UserViewBlock_userAdditionalInfo_"]').forEach((el) => {
      el.textContent = (el.textContent || '').replace(/\d{2}\.\d{2}\.\d{4}\s*\(\d+\s*(?:год|года|лет)\)/gi, '15.05.1990 (36 лет)');
    });
    document.querySelectorAll('[class*="UserInfoBlockCell_userBlockInfo_"]').forEach((el) => {
      let t = el.textContent || '';
      t = t.replace(/\b\d{4}[\s\u00a0\u202f]+\d{6}\b/g, '4509 123456');
      t = t.replace(/\b\d{2}[\s\u00a0\u202f]+\d{7}\b/g, '72 1234567');
      t = t.replace(/\b\d{8,12}\b/g, '8900123456');
      el.textContent = t;
    });

    // Блюр кастомных селекторов
    for (const sel of ['img[alt*="avatar" i]', '[class*="avatar" i] img', '[data-testid*="avatar" i] img', ...(blurSelectors || [])]) {
      try {
        document.querySelectorAll(sel).forEach((el) => {
          el.style.filter = 'blur(8px)';
        });
      } catch {}
    }

    // === B. Глобальный проход по всем текстовым узлам (контакты, ФИО, даты, деньги, цифры с \u00a0 и \u202f) ===
    const SP = '[\\s\\u00a0\\u202f]';
    const emailRe = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const phoneRe = new RegExp(`(?:\\+7|8)${SP}*[\\-()]*${SP}*(?:\\d${SP}*[\\-()]*){10}\\b`, 'g');
    const cardRe = new RegExp(`\\b(?:\\d{4}${SP}*-?){3}\\d{4}\\b`, 'g');
    const hexTokenRe = /\b[0-9a-f]{32}\b/gi;
    const ticketRe = /\b\d{3}-\d{10}\b/g;
    const shortMoneyRe = new RegExp(`(-?\\d+(?:[.,]\\d+)?${SP}*(?:млн|тыс\\.?))(${SP}*(?:₽|руб\\.?|RUB|USD|EUR|\\$|€))?`, 'gi');
    const exactMoneyRe = new RegExp(`(-?\\d{1,3}(?:${SP}\\d{3})+(?:[.,]\\d{1,2})?|-?\\d+(?:[.,]\\d{2}))(${SP}*(?:₽|руб\\.?|RUB|USD|EUR|\\$|€))`, 'gi');
    const bareFormattedNumRe = new RegExp(`(?<![\\d.,])-?\\d{1,3}(?:${SP}\\d{3})+(?:[.,]\\d{1,2})?(?![\\d.,])`, 'g');
    const bareDecimalMoneyRe = /(?<![\d.,])-?\d{2,6},\d{2}(?![\d.,])/g;
    const percentRe = /([+-]?\d+(?:[.,]\d+)?%)/g;
    const docNumRe = new RegExp(`((?:Счет|УПД|Акт[^№]{0,30}|Договор|Заказ|Поездка)${SP}*№${SP}*)(\\d{3,10})\\b`, 'gi');
    const hashNumRe = new RegExp(`([№#]${SP}*)(\\d{3,10})\\b`, 'g');
    const serviceCodeRe = /\b([A-Z]{2}-\d{3,6})\b/g;
    const bookingSlashRe = /(Код бронирования:\s*)(\d{3,8}\s*\/\s*\d{4,10})/gi;
    const longDigitsRe = /\b\d{6,14}\b/g;
    const fio3Re = /\b[А-ЯЁ][а-яё]{2,}\s+[А-ЯЁ][а-яё]{2,}\s+[А-ЯЁ][а-яё]{2,}(?:вич|вна|ич|на)\b/g;
    const fioInitRe = /\b[А-ЯЁ][а-яё]{2,}\s+[А-ЯЁ]\.\s?[А-ЯЁ]\./g;

    const sanitizeString = (str) => {
      if (!str || !str.trim()) return str;
      let text = str;

      // 1) Пользовательские точные замены из pii-custom.json
      for (const [from, to] of exactEntries) {
        const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        text = text.replace(new RegExp(escaped, 'gi'), to);
      }

      // 2) Контакты (публичную поддержку Trivio не трогаем)
      text = text.replace(emailRe, (m) => (/^(support|corp)@trivio\.ru$/i.test(m) ? m : 'a.smirnov@vector-demo.ru'));
      text = text.replace(phoneRe, (m) => (m.includes('023-59-00') || m.includes('0235900') ? m : '+7 (999) 101-10-01'));
      text = text.replace(cardRe, '•••• •••• •••• 4242');
      text = text.replace(hexTokenRe, 'demo0000111122223333444455556666');
      text = text.replace(ticketRe, '555-4510010019');

      // 3) ФИО (3 слова с отчеством или «Фамилия И.О.»)
      text = text.replace(fio3Re, (m) => getFakePerson(m).full);
      text = text.replace(fioInitRe, (m) => {
        const p = getFakePerson(m);
        return `${p.short.split(' ')[0]} ${p.initials[1]}.${p.initials[0]}.`;
      });

      // 4) Сдвиг реальных календарных дат (+3 дня)
      text = shiftDatesInText(text);

      // 5) Все деньги, балансы, проценты, номера поездок/счетов/документов и форматированные числа
      if (replaceNumbers) {
        text = text.replace(shortMoneyRe, (_, num, cur) => {
          const fake = mapOnce('smoney', num, () => fakeMoneyShort[shortMoneyIdx++ % fakeMoneyShort.length]);
          return `${fake}${cur || ''}`;
        });
        text = text.replace(exactMoneyRe, (_, num, cur) => {
          if (/^0(?:[.,]00)?$/.test(num.replace(/[\s\u00a0\u202f]/g, ''))) return `${num}${cur}`;
          const fake = mapOnce('money', num, () => fakeMoneyExact[moneyIdx++ % fakeMoneyExact.length]);
          return `${fake}${cur}`;
        });
        // Форматированные числа с разделителем тысяч даже БЕЗ ₽ в том же текстовом узле (напр. 8 536 976,30 или 20 000 000)
        text = text.replace(bareFormattedNumRe, (num) => {
          if (num.includes(',') || num.includes('.')) {
            return mapOnce('bmoney', num, () => fakeMoneyExact[moneyIdx++ % fakeMoneyExact.length]);
          }
          return mapOnce('bint', num, () => fakeMoneyInt[intMoneyIdx++ % fakeMoneyInt.length]);
        });
        text = text.replace(bareDecimalMoneyRe, (num) => {
          if (num === '0,00') return num;
          return mapOnce('bdec', num, () => fakeMoneyExact[moneyIdx++ % fakeMoneyExact.length]);
        });
        text = text.replace(percentRe, (pct) => mapOnce('pct', pct, () => fakePercents[pctIdx++ % fakePercents.length]));
        text = text.replace(bookingSlashRe, (_, pref, code) => {
          const fake = mapOnce('book', code, () => `${idCounter++} / ${300000 + (docCounter++ % 90000)}`);
          return `${pref}${fake}`;
        });
        text = text.replace(docNumRe, (_, pref, num) => {
          const fake = mapOnce('doc', num, () => String(docCounter++));
          return `${pref}${fake}`;
        });
        text = text.replace(hashNumRe, (_, prefix, num) => {
          const fake = mapOnce('hash', num, () => String(idCounter++));
          return `${prefix}${fake}`;
        });
        text = text.replace(serviceCodeRe, (code) =>
          mapOnce('svc', code, () => `TR-${100 + (idCounter++ % 899)}`)
        );
        text = text.replace(longDigitsRe, (num) => {
          if (num === '8900123456' || (num.length === 10 && num.startsWith('7701'))) return num;
          return mapOnce('digits', num, () => String(450000 + (docCounter++ % 500000)));
        });
      }

      return text;
    };

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parentTag = node.parentElement?.tagName;
      if (parentTag === 'SCRIPT' || parentTag === 'STYLE' || parentTag === 'NOSCRIPT') continue;
      const updated = sanitizeString(node.nodeValue);
      if (updated !== node.nodeValue) {
        node.nodeValue = updated;
      }
    }

    document.querySelectorAll('input:not([type="password"]):not([type="hidden"]), textarea').forEach((el) => {
      if (el.value) {
        const updated = sanitizeString(el.value);
        if (updated !== el.value) el.value = updated;
      }
    });
    document.querySelectorAll('[role="checkbox"][aria-label]').forEach((el) => {
      const lbl = el.getAttribute('aria-label');
      if (lbl) el.setAttribute('aria-label', sanitizeString(lbl));
    });
  }, customRules);
}
