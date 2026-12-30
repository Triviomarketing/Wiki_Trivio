// Реалистичный корпоративный демо-датасет для скриншотов Wiki Trivio
// Компания: ООО «Вектор Технологий» (подменяет тестовый стенд «Асгард» на лету)

export const DEMO_COMPANY_ID = 616;
export const DEMO_CURRENT_USER_ID = 15154;

export const DEMO_COMPANY = {
  company_id: DEMO_COMPANY_ID,
  company_parent_id: 614,
  company_parent_name: 'ГК «Вектор»',
  company_name: 'ООО «Вектор Технологий»',
  company_fullname: 'Общество с ограниченной ответственностью «Вектор Технологий»',
  company_display_name: 'ООО «Вектор Технологий»',
  company_inn: '7707458912',
  company_kpp: '770701001',
  company_ogrn: '1217700348921',
  company_okpo: '48291047',
  company_city: 'Москва',
  company_address: '123112, г. Москва, Пресненская наб., д. 12, башня Федерация, эт. 24',
  company_uraddress: '123112, г. Москва, Пресненская наб., д. 12, пом. 2401',
  company_phone: '+7 (495) 640-28-15',
  company_financial_bank_name: 'АО «Альфа-Банк»',
  company_financial_bik: '044525593',
  company_financial_payment_account: '40702810402300018472',
  company_financial_korr_account: '30101810200000000593',
  company_financial_email: 'finance@vectortech.ru',
  company_report_email: 'travel@vectortech.ru',
  company_leader: 'Морозов Дмитрий Александрович',
  company_agreement: '2025/04-1847',
  company_contract_number: '2025/04-1847',
  company_contract_date: '2025-01-15',
  company_contract_end_date: '2028-12-31',
  company_balance: 1845320.5,
  company_balance_limit: 2500000,
  company_extra_balance_limit: 0,
  company_credit_limit: 2500000,
  company_limit_amount: 12000000,
  company_used_amount: 4872640.5,
  company_is_check_limit: 1,
  company_contract_sum: 12000000,
  company_contract_amount: 12000000,
  company_debt: 0,
  company_active: true,
  company_curator_name: 'Смирнова Анна Сергеевна',
  company_responsible_manager_id: 42,
  company_responsible_manager_name: 'Смирнова Анна Сергеевна',
  company_responsible_manager_phone: '+7 (495) 023-59-00',
  company_responsible_manager_email: 'a.smirnova@trivio.ru',
  company_responsible_manager_sex: 'F',
  company_handler_manager_id: 42,
  company_handler_manager_name: 'Смирнова Анна Сергеевна',
  company_handler_manager_phone: '+7 (495) 023-59-00',
  company_handler_manager_email: 'a.smirnova@trivio.ru',
  company_handler_manager_sex: 'F',
};

// 5 корпоративных отделов
export const DEMO_DEPARTMENTS = [
  {
    employee_group_id: 1749,
    employee_group_name: 'Отдел продаж',
    employee_group_description: 'Коммерческий блок и работа с ключевыми клиентами',
    employee_group_activity: 1,
    employee_group_company_id: DEMO_COMPANY_ID,
    employee_group_avia_tp_id: 9101,
    employee_group_jd_tp_id: 9105,
    employee_group_hotels_tp_id: 9103,
    employee_group_taxi_tp_id: 0,
    employee_group_mark_to_delete: 0,
    employee_group_approve_scheme_id: 9201,
    employee_group_head_user: 12395,
    employee_group_count_users: 6,
    employee_group_senior_head: 12328,
    employee_group_urgent_days: 3,
    employee_group_urgent_active: true,
    employee_group_urgent_only_work_days: true,
    employee_group_expenses_approve_scheme_id: 9211,
    employee_group_transfer_tp_id: 9107,
    employee_group_vip_hall_tp_id: 0,
    employee_group_car_rental_tp_id: 0,
    employee_group_rail_tp_id: 9109,
    employee_group_aeroexpress_tp_id: 9110,
    employee_group_bus_tp_id: 9111,
    employee_group_external_id: 'DEP-SALES',
  },
  {
    employee_group_id: 1750,
    employee_group_name: 'Разработка и IT',
    employee_group_description: 'Инженеры внедрения, архитекторы и продуктовые команды',
    employee_group_activity: 1,
    employee_group_company_id: DEMO_COMPANY_ID,
    employee_group_avia_tp_id: 9101,
    employee_group_jd_tp_id: 9105,
    employee_group_hotels_tp_id: 9103,
    employee_group_taxi_tp_id: 0,
    employee_group_mark_to_delete: 0,
    employee_group_approve_scheme_id: 9201,
    employee_group_head_user: 12401,
    employee_group_count_users: 7,
    employee_group_senior_head: 12328,
    employee_group_urgent_days: 5,
    employee_group_urgent_active: true,
    employee_group_urgent_only_work_days: false,
    employee_group_expenses_approve_scheme_id: 9211,
    employee_group_transfer_tp_id: 9107,
    employee_group_vip_hall_tp_id: 0,
    employee_group_car_rental_tp_id: 0,
    employee_group_rail_tp_id: 9109,
    employee_group_aeroexpress_tp_id: 9110,
    employee_group_bus_tp_id: 9111,
    employee_group_external_id: 'DEP-IT',
  },
  {
    employee_group_id: 1751,
    employee_group_name: 'Маркетинг и PR',
    employee_group_description: 'Конференции, отраслевые форумы и партнёрские мероприятия',
    employee_group_activity: 1,
    employee_group_company_id: DEMO_COMPANY_ID,
    employee_group_avia_tp_id: 9101,
    employee_group_jd_tp_id: 9105,
    employee_group_hotels_tp_id: 9104,
    employee_group_taxi_tp_id: 0,
    employee_group_mark_to_delete: 0,
    employee_group_approve_scheme_id: 9202,
    employee_group_head_user: 12402,
    employee_group_count_users: 4,
    employee_group_senior_head: 12328,
    employee_group_urgent_days: 7,
    employee_group_urgent_active: false,
    employee_group_urgent_only_work_days: false,
    employee_group_expenses_approve_scheme_id: 9211,
    employee_group_transfer_tp_id: 9107,
    employee_group_vip_hall_tp_id: 0,
    employee_group_car_rental_tp_id: 0,
    employee_group_rail_tp_id: 0,
    employee_group_aeroexpress_tp_id: 9110,
    employee_group_bus_tp_id: 9111,
    employee_group_external_id: 'DEP-MKT',
  },
  {
    employee_group_id: 1752,
    employee_group_name: 'Финансовый отдел',
    employee_group_description: 'Бухгалтерия, финансовый контроль и аудит',
    employee_group_activity: 1,
    employee_group_company_id: DEMO_COMPANY_ID,
    employee_group_avia_tp_id: 9101,
    employee_group_jd_tp_id: 9105,
    employee_group_hotels_tp_id: 9103,
    employee_group_taxi_tp_id: 0,
    employee_group_mark_to_delete: 0,
    employee_group_approve_scheme_id: 9201,
    employee_group_head_user: 12403,
    employee_group_count_users: 3,
    employee_group_senior_head: 12328,
    employee_group_urgent_days: 3,
    employee_group_urgent_active: false,
    employee_group_urgent_only_work_days: false,
    employee_group_expenses_approve_scheme_id: 9212,
    employee_group_transfer_tp_id: 9107,
    employee_group_vip_hall_tp_id: 0,
    employee_group_car_rental_tp_id: 0,
    employee_group_rail_tp_id: 0,
    employee_group_aeroexpress_tp_id: 9110,
    employee_group_bus_tp_id: 0,
    employee_group_external_id: 'DEP-FIN',
  },
  {
    employee_group_id: 1753,
    employee_group_name: 'Руководство',
    employee_group_description: 'Топ-менеджмент и администрация тревел-программы',
    employee_group_activity: 1,
    employee_group_company_id: DEMO_COMPANY_ID,
    employee_group_avia_tp_id: 9102,
    employee_group_jd_tp_id: 9106,
    employee_group_hotels_tp_id: 9104,
    employee_group_taxi_tp_id: 0,
    employee_group_mark_to_delete: 0,
    employee_group_approve_scheme_id: 9203,
    employee_group_head_user: 12328,
    employee_group_count_users: 4,
    employee_group_senior_head: 0,
    employee_group_urgent_days: 0,
    employee_group_urgent_active: false,
    employee_group_urgent_only_work_days: false,
    employee_group_expenses_approve_scheme_id: 9212,
    employee_group_transfer_tp_id: 9107,
    employee_group_vip_hall_tp_id: 9108,
    employee_group_car_rental_tp_id: 0,
    employee_group_rail_tp_id: 9109,
    employee_group_aeroexpress_tp_id: 9110,
    employee_group_bus_tp_id: 0,
    employee_group_external_id: 'DEP-EXEC',
  },
];

const DEPT_BY_ID = new Map(DEMO_DEPARTMENTS.map((d) => [d.employee_group_id, d]));

function makeUser({
  id,
  last,
  first,
  middle,
  lastLat,
  firstLat,
  sex = 'M',
  login,
  email,
  phone,
  birthdate = '1989-05-14',
  position,
  deptId,
  role = 'employee', // 'main_coord_plus' | 'main_coord' | 'coord' | 'employee'
  financier = false,
  approver = false,
  tpManager = false,
  loyaltyPoints = 0,
}) {
  const dept = DEPT_BY_ID.get(deptId);
  const isMainPlus = role === 'main_coord_plus';
  const isMain = isMainPlus || role === 'main_coord';
  const isCoord = isMain || role === 'coord';

  return {
    user_id: id,
    user_company_id: DEMO_COMPANY_ID,
    company_id: DEMO_COMPANY_ID,
    company_name: DEMO_COMPANY.company_name,
    company_has_travelpolicy: 1,
    user_country_id: 157,
    user_login: login,
    user_has_password: true,
    user_email: email,
    user_first_name: first,
    user_middle_name: middle,
    user_last_name: last,
    user_first_name_lat: firstLat,
    user_last_name_lat: lastLat,
    user_sex: sex,
    user_phone: phone,
    user_fax: '',
    user_birthdate: birthdate,
    user_birthplace: 'Москва',
    user_order_confirm: isCoord || approver,
    user_approve: isMain || approver,
    user_is_coordinator: isCoord,
    user_is_main_coordinator: isMain,
    user_is_main_coordinator_plus: isMainPlus,
    user_mailmy: true,
    user_mailstatus: isCoord,
    user_mailmsg: true,
    user_add_date: '2025-02-10 10:15:00',
    user_last_logged_in: `2026-12-${String(20 + (id % 9)).padStart(2, '0')} ${String(9 + (id % 9)).padStart(2, '0')}:${String(10 + ((id * 7) % 45)).padStart(2, '0')}:00`,
    user_last_login_date: '2026-12-28 11:42:18',
    user_last_visit_date: '2026-12-28 11:42:18',
    user_last_auth_date: '2026-12-28 11:42:18',
    last_login: '2026-12-28 11:42:18',
    user_active: true,
    user_position: position,
    user_expire_date: '2050-12-31',
    user_creator: 'Соколов Алексей Викторович',
    user_is_manager: false,
    user_is_approve_manager: isMainPlus || approver,
    user_is_main_manager: false,
    user_is_financier: isMainPlus || financier,
    user_is_1c_integration: false,
    user_is_for_subscription_fee: false,
    user_is_system_user: false,
    user_see_deleted: false,
    user_see_only_self_companies: false,
    user_ticketing_restricted: false,
    user_department_restrict: role === 'coord',
    readOnly: false,
    user_travel_policy_group_id: 0,
    user_is_travel_policy_manager: isMainPlus || tpManager,
    user_is_travel_policy_acceptor: isMain || approver,
    user_avia_travel_policy: 0,
    user_hotel_travel_policy: 0,
    user_train_travel_policy: 0,
    user_taxi_travel_policy: 0,
    user_acceptation_priority: approver ? 1 : 0,
    user_parent_id: DEMO_CURRENT_USER_ID,
    user_mark_to_delete: 0,
    user_access_granted: 1,
    user_two_step_auth_by_email: 0,
    user_two_step_auth_by_phone: 0,
    user_two_step_auth_by_otp: 0,
    user_approve_scheme_id: 0,
    department_id: dept ? dept.employee_group_id : 0,
    department_name: dept ? dept.employee_group_name : '',
    user_employee_groups: dept
      ? [
          {
            group_id: dept.employee_group_id,
            group_name: dept.employee_group_name,
            employee_group_id: dept.employee_group_id,
            employee_group_name: dept.employee_group_name,
            is_primary: 1,
          },
        ]
      : [],
    _demoRole: role,
    _loyaltyPoints: loyaltyPoints,
  };
}

// 24 сотрудника с разными ролями: Гл. координатор+, Гл. координатор, Координатор, Сотрудник
export const DEMO_USERS = [
  // Гл. координатор+ (2)
  makeUser({
    id: DEMO_CURRENT_USER_ID,
    last: 'Соколов',
    first: 'Алексей',
    middle: 'Викторович',
    lastLat: 'Sokolov',
    firstLat: 'Aleksey',
    sex: 'M',
    login: 'SokolovAV',
    email: 'a.sokolov@vectortech.ru',
    phone: '+7 (916) 482-31-09',
    birthdate: '1987-04-18',
    position: 'Руководитель тревел-направления',
    deptId: 1753,
    role: 'main_coord_plus',
    financier: true,
    approver: true,
    tpManager: true,
    loyaltyPoints: 8450,
  }),
  makeUser({
    id: 11730,
    last: 'Смирнова',
    first: 'Екатерина',
    middle: 'Игоревна',
    lastLat: 'Smirnova',
    firstLat: 'Ekaterina',
    sex: 'F',
    login: 'SmirnovaEI',
    email: 'e.smirnova@vectortech.ru',
    phone: '+7 (916) 519-44-20',
    birthdate: '1991-09-12',
    position: 'Старший тревел-координатор',
    deptId: 1753,
    role: 'main_coord_plus',
    financier: true,
    approver: true,
    tpManager: true,
    loyaltyPoints: 6200,
  }),
  // Гл. координатор (2)
  makeUser({
    id: 11731,
    last: 'Петрова',
    first: 'Анастасия',
    middle: 'Андреевна',
    lastLat: 'Petrova',
    firstLat: 'Anastasiya',
    sex: 'F',
    login: 'PetrovaAA',
    email: 'a.petrova@vectortech.ru',
    phone: '+7 (926) 318-75-41',
    birthdate: '1993-02-25',
    position: 'Тревел-координатор',
    deptId: 1749,
    role: 'main_coord',
    approver: true,
    loyaltyPoints: 4120,
  }),
  makeUser({
    id: 11732,
    last: 'Козлова',
    first: 'Дарья',
    middle: 'Максимовна',
    lastLat: 'Kozlova',
    firstLat: 'Darya',
    sex: 'F',
    login: 'KozlovaDM',
    email: 'd.kozlova@vectortech.ru',
    phone: '+7 (903) 742-18-63',
    birthdate: '1994-11-08',
    position: 'Офис-менеджер / тревел-координатор',
    deptId: 1751,
    role: 'main_coord',
    loyaltyPoints: 3480,
  }),
  // Координаторы отделов (3)
  makeUser({
    id: 11819,
    last: 'Новикова',
    first: 'Татьяна',
    middle: 'Владимировна',
    lastLat: 'Novikova',
    firstLat: 'Tatyana',
    sex: 'F',
    login: 'NovikovaTV',
    email: 't.novikova@vectortech.ru',
    phone: '+7 (915) 284-90-17',
    birthdate: '1992-07-03',
    position: 'Координатор отдела продаж',
    deptId: 1749,
    role: 'coord',
    loyaltyPoints: 2950,
  }),
  makeUser({
    id: 11822,
    last: 'Фёдорова',
    first: 'Ксения',
    middle: 'Олеговна',
    lastLat: 'Fedorova',
    firstLat: 'Kseniya',
    sex: 'F',
    login: 'FedorovaKO',
    email: 'k.fedorova@vectortech.ru',
    phone: '+7 (925) 609-33-52',
    birthdate: '1995-03-19',
    position: 'Координатор IT-подразделения',
    deptId: 1750,
    role: 'coord',
    loyaltyPoints: 2310,
  }),
  makeUser({
    id: 11833,
    last: 'Белова',
    first: 'Ирина',
    middle: 'Сергеевна',
    lastLat: 'Belova',
    firstLat: 'Irina',
    sex: 'F',
    login: 'BelovaIS',
    email: 'i.belova@vectortech.ru',
    phone: '+7 (916) 831-07-44',
    birthdate: '1990-12-01',
    position: 'Ассистент руководства',
    deptId: 1753,
    role: 'coord',
    loyaltyPoints: 1940,
  }),
  // Руководители отделов и сотрудники (17)
  makeUser({
    id: 12328,
    last: 'Морозов',
    first: 'Дмитрий',
    middle: 'Александрович',
    lastLat: 'Morozov',
    firstLat: 'Dmitriy',
    sex: 'M',
    login: 'MorozovDA',
    email: 'd.morozov@vectortech.ru',
    phone: '+7 (916) 101-22-88',
    birthdate: '1980-06-14',
    position: 'Генеральный директор',
    deptId: 1753,
    role: 'employee',
    approver: true,
    loyaltyPoints: 9800,
  }),
  makeUser({
    id: 12395,
    last: 'Кузнецова',
    first: 'Елена',
    middle: 'Сергеевна',
    lastLat: 'Kuznetsova',
    firstLat: 'Elena',
    sex: 'F',
    login: 'KuznetsovaES',
    email: 'e.kuznetsova@vectortech.ru',
    phone: '+7 (916) 445-62-11',
    birthdate: '1985-08-29',
    position: 'Коммерческий директор',
    deptId: 1749,
    role: 'employee',
    approver: true,
    loyaltyPoints: 7420,
  }),
  makeUser({
    id: 12401,
    last: 'Волков',
    first: 'Андрей',
    middle: 'Дмитриевич',
    lastLat: 'Volkov',
    firstLat: 'Andrey',
    sex: 'M',
    login: 'VolkovAD',
    email: 'a.volkov@vectortech.ru',
    phone: '+7 (926) 712-40-93',
    birthdate: '1986-01-17',
    position: 'Технический директор',
    deptId: 1750,
    role: 'employee',
    approver: true,
    loyaltyPoints: 5640,
  }),
  makeUser({
    id: 12402,
    last: 'Орлова',
    first: 'Мария',
    middle: 'Николаевна',
    lastLat: 'Orlova',
    firstLat: 'Mariya',
    sex: 'F',
    login: 'OrlovaMN',
    email: 'm.orlova@vectortech.ru',
    phone: '+7 (903) 518-29-04',
    birthdate: '1988-10-05',
    position: 'Директор по маркетингу',
    deptId: 1751,
    role: 'employee',
    approver: true,
    loyaltyPoints: 3890,
  }),
  makeUser({
    id: 12403,
    last: 'Николаева',
    first: 'Ольга',
    middle: 'Павловна',
    lastLat: 'Nikolaeva',
    firstLat: 'Olga',
    sex: 'F',
    login: 'NikolaevaOP',
    email: 'o.nikolaeva@vectortech.ru',
    phone: '+7 (916) 904-15-72',
    birthdate: '1984-03-22',
    position: 'Финансовый директор',
    deptId: 1752,
    role: 'employee',
    financier: true,
    approver: true,
    loyaltyPoints: 2450,
  }),
  makeUser({
    id: 12404,
    last: 'Лебедев',
    first: 'Сергей',
    middle: 'Павлович',
    lastLat: 'Lebedev',
    firstLat: 'Sergey',
    sex: 'M',
    login: 'LebedevSP',
    email: 's.lebedev@vectortech.ru',
    phone: '+7 (915) 390-81-24',
    birthdate: '1990-05-11',
    position: 'Ведущий менеджер по ключевым клиентам',
    deptId: 1749,
    role: 'employee',
    loyaltyPoints: 4860,
  }),
  makeUser({
    id: 12405,
    last: 'Захаров',
    first: 'Максим',
    middle: 'Иванович',
    lastLat: 'Zakharov',
    firstLat: 'Maksim',
    sex: 'M',
    login: 'ZakharovMI',
    email: 'm.zakharov@vectortech.ru',
    phone: '+7 (926) 803-54-19',
    birthdate: '1991-07-30',
    position: 'Региональный менеджер',
    deptId: 1749,
    role: 'employee',
    loyaltyPoints: 4210,
  }),
  makeUser({
    id: 12406,
    last: 'Егорова',
    first: 'Анна',
    middle: 'Валерьевна',
    lastLat: 'Egorova',
    firstLat: 'Anna',
    sex: 'F',
    login: 'EgorovaAV',
    email: 'a.egorova@vectortech.ru',
    phone: '+7 (916) 271-68-40',
    birthdate: '1993-09-09',
    position: 'Менеджер по развитию бизнеса',
    deptId: 1749,
    role: 'employee',
    loyaltyPoints: 3150,
  }),
  makeUser({
    id: 12407,
    last: 'Васильев',
    first: 'Илья',
    middle: 'Николаевич',
    lastLat: 'Vasilev',
    firstLat: 'Ilya',
    sex: 'M',
    login: 'VasilevIN',
    email: 'i.vasilev@vectortech.ru',
    phone: '+7 (925) 419-73-62',
    birthdate: '1989-11-16',
    position: 'Архитектор решений',
    deptId: 1750,
    role: 'employee',
    loyaltyPoints: 3740,
  }),
  makeUser({
    id: 12408,
    last: 'Павлов',
    first: 'Роман',
    middle: 'Евгеньевич',
    lastLat: 'Pavlov',
    firstLat: 'Roman',
    sex: 'M',
    login: 'PavlovRE',
    email: 'r.pavlov@vectortech.ru',
    phone: '+7 (903) 614-28-55',
    birthdate: '1992-04-02',
    position: 'Старший инженер внедрения',
    deptId: 1750,
    role: 'employee',
    loyaltyPoints: 3290,
  }),
  makeUser({
    id: 12409,
    last: 'Семёнова',
    first: 'Виктория',
    middle: 'Денисовна',
    lastLat: 'Semenova',
    firstLat: 'Viktoriya',
    sex: 'F',
    login: 'SemenovaVD',
    email: 'v.semenova@vectortech.ru',
    phone: '+7 (916) 753-09-18',
    birthdate: '1994-06-21',
    position: 'Руководитель проектов',
    deptId: 1750,
    role: 'employee',
    loyaltyPoints: 2680,
  }),
  makeUser({
    id: 12410,
    last: 'Голубев',
    first: 'Артём',
    middle: 'Станиславович',
    lastLat: 'Golubev',
    firstLat: 'Artem',
    sex: 'M',
    login: 'GolubevAS',
    email: 'a.golubev@vectortech.ru',
    phone: '+7 (915) 842-16-07',
    birthdate: '1993-01-28',
    position: 'DevOps-инженер',
    deptId: 1750,
    role: 'employee',
    loyaltyPoints: 1850,
  }),
  makeUser({
    id: 12411,
    last: 'Виноградова',
    first: 'Полина',
    middle: 'Алексеевна',
    lastLat: 'Vinogradova',
    firstLat: 'Polina',
    sex: 'F',
    login: 'VinogradovaPA',
    email: 'p.vinogradova@vectortech.ru',
    phone: '+7 (926) 538-92-14',
    birthdate: '1995-08-15',
    position: 'Event-менеджер',
    deptId: 1751,
    role: 'employee',
    loyaltyPoints: 2190,
  }),
  makeUser({
    id: 12412,
    last: 'Богданов',
    first: 'Кирилл',
    middle: 'Андреевич',
    lastLat: 'Bogdanov',
    firstLat: 'Kirill',
    sex: 'M',
    login: 'BogdanovKA',
    email: 'k.bogdanov@vectortech.ru',
    phone: '+7 (903) 295-47-81',
    birthdate: '1992-10-12',
    position: 'Бренд-менеджер',
    deptId: 1751,
    role: 'employee',
    loyaltyPoints: 1640,
  }),
  makeUser({
    id: 12413,
    last: 'Воробьёва',
    first: 'Наталья',
    middle: 'Юрьевна',
    lastLat: 'Vorobeva',
    firstLat: 'Natalya',
    sex: 'F',
    login: 'VorobevaNY',
    email: 'n.vorobeva@vectortech.ru',
    phone: '+7 (916) 620-34-95',
    birthdate: '1983-12-07',
    position: 'Главный бухгалтер',
    deptId: 1752,
    role: 'employee',
    financier: true,
    loyaltyPoints: 920,
  }),
  makeUser({
    id: 12414,
    last: 'Филиппов',
    first: 'Денис',
    middle: 'Викторович',
    lastLat: 'Filippov',
    firstLat: 'Denis',
    sex: 'M',
    login: 'FilippovDV',
    email: 'd.filippov@vectortech.ru',
    phone: '+7 (925) 147-89-30',
    birthdate: '1990-02-19',
    position: 'Финансовый контролер',
    deptId: 1752,
    role: 'employee',
    financier: true,
    loyaltyPoints: 1180,
  }),
  makeUser({
    id: 12415,
    last: 'Тихонов',
    first: 'Владислав',
    middle: 'Олегович',
    lastLat: 'Tikhonov',
    firstLat: 'Vladislav',
    sex: 'M',
    login: 'TikhonovVO',
    email: 'v.tikhonov@vectortech.ru',
    phone: '+7 (916) 388-51-06',
    birthdate: '1986-07-04',
    position: 'Директор по развитию',
    deptId: 1753,
    role: 'employee',
    approver: true,
    loyaltyPoints: 5120,
  }),
];

export const DEMO_USERS_BY_ID = new Map(DEMO_USERS.map((u) => [u.user_id, u]));

export function fullName(u) {
  return [u.user_last_name, u.user_first_name, u.user_middle_name].filter(Boolean).join(' ');
}

export function shortName(u) {
  const f = u.user_first_name ? `${u.user_first_name[0]}.` : '';
  const m = u.user_middle_name ? ` ${u.user_middle_name[0]}.` : '';
  return `${u.user_last_name} ${f}${m}`.trim();
}

// Тревел-политики для ВСЕХ 8 типов услуг (включая Аэроэкспресс и Автобусы)
export const DEMO_TRAVEL_POLICIES = [
  {
    tp_id: 9101,
    tp_company_id: DEMO_COMPANY_ID,
    tp_type: 1,
    tp_type_name: 'Авиабилеты',
    tp_name: 'Авиа: стандарт (Эконом до 35 000 ₽)',
    tp_description: 'Эконом-класс, покупка не позднее чем за 5 дней до вылета',
    tp_ban_booking: 0,
    tp_allow_booking_if_empty_results: 1,
    tp_hide_variants: 0,
    tp_show_if_empty_results: 1,
    tp_request_violation_reason: 1,
    tp_violation_reason_required: 1,
    tp_mark_to_delete: 0,
    tp_date_added: '2025-02-15 10:00:00',
    tp_date_modified: '2026-10-12 14:20:00',
  },
  {
    tp_id: 9102,
    tp_company_id: DEMO_COMPANY_ID,
    tp_type: 1,
    tp_type_name: 'Авиабилеты',
    tp_name: 'Авиа: руководство (Комфорт / Бизнес)',
    tp_description: 'Допускается Комфорт и Бизнес на перелётах свыше 3 часов',
    tp_ban_booking: 0,
    tp_allow_booking_if_empty_results: 1,
    tp_hide_variants: 0,
    tp_show_if_empty_results: 1,
    tp_request_violation_reason: 0,
    tp_violation_reason_required: 0,
    tp_mark_to_delete: 0,
    tp_date_added: '2025-02-15 10:05:00',
    tp_date_modified: '2026-09-20 11:10:00',
  },
  {
    tp_id: 9103,
    tp_company_id: DEMO_COMPANY_ID,
    tp_type: 2,
    tp_type_name: 'Проживание',
    tp_name: 'Отели: регионы (3–4*, до 10 000 ₽/ночь)',
    tp_description: 'Отели 3–4 звезды с завтраком, бесплатная отмена за 24 часа',
    tp_ban_booking: 0,
    tp_allow_booking_if_empty_results: 1,
    tp_hide_variants: 0,
    tp_show_if_empty_results: 1,
    tp_request_violation_reason: 1,
    tp_violation_reason_required: 1,
    tp_mark_to_delete: 0,
    tp_date_added: '2025-02-15 10:10:00',
    tp_date_modified: '2026-11-01 09:45:00',
  },
  {
    tp_id: 9104,
    tp_company_id: DEMO_COMPANY_ID,
    tp_type: 2,
    tp_type_name: 'Проживание',
    tp_name: 'Отели: Москва, СПб и руководство (до 16 000 ₽/ночь)',
    tp_description: 'Отели 4–5 звёзд в деловых центрах столиц',
    tp_ban_booking: 0,
    tp_allow_booking_if_empty_results: 1,
    tp_hide_variants: 0,
    tp_show_if_empty_results: 1,
    tp_request_violation_reason: 1,
    tp_violation_reason_required: 0,
    tp_mark_to_delete: 0,
    tp_date_added: '2025-02-15 10:12:00',
    tp_date_modified: '2026-11-01 09:50:00',
  },
  {
    tp_id: 9105,
    tp_company_id: DEMO_COMPANY_ID,
    tp_type: 4,
    tp_type_name: 'Билеты на поезд',
    tp_name: 'ЖД: стандарт (Купе, Сапсан Эконом до 12 000 ₽)',
    tp_description: 'Купе в ночных поездах и Эконом/Эконом+ в Сапсане',
    tp_ban_booking: 0,
    tp_allow_booking_if_empty_results: 1,
    tp_hide_variants: 0,
    tp_show_if_empty_results: 1,
    tp_request_violation_reason: 1,
    tp_violation_reason_required: 1,
    tp_mark_to_delete: 0,
    tp_date_added: '2025-02-15 10:15:00',
    tp_date_modified: '2026-08-18 16:30:00',
  },
  {
    tp_id: 9106,
    tp_company_id: DEMO_COMPANY_ID,
    tp_type: 4,
    tp_type_name: 'Билеты на поезд',
    tp_name: 'ЖД: руководство (СВ, Сапсан Бизнес)',
    tp_description: 'Любой класс обслуживания, включая СВ и Бизнес',
    tp_ban_booking: 0,
    tp_allow_booking_if_empty_results: 1,
    tp_hide_variants: 0,
    tp_show_if_empty_results: 1,
    tp_request_violation_reason: 0,
    tp_violation_reason_required: 0,
    tp_mark_to_delete: 0,
    tp_date_added: '2025-02-15 10:18:00',
    tp_date_modified: '2026-08-18 16:35:00',
  },
  {
    tp_id: 9107,
    tp_company_id: DEMO_COMPANY_ID,
    tp_type: 3,
    tp_type_name: 'Трансфер',
    tp_name: 'Трансфер: Комфорт (до 4 500 ₽)',
    tp_description: 'Индивидуальный трансфер аэропорт — отель / офис',
    tp_ban_booking: 0,
    tp_allow_booking_if_empty_results: 1,
    tp_hide_variants: 0,
    tp_show_if_empty_results: 1,
    tp_request_violation_reason: 1,
    tp_violation_reason_required: 0,
    tp_mark_to_delete: 0,
    tp_date_added: '2025-03-01 11:00:00',
    tp_date_modified: '2026-10-05 12:00:00',
  },
  {
    tp_id: 9108,
    tp_company_id: DEMO_COMPANY_ID,
    tp_type: 30,
    tp_type_name: 'Услуги в аэропорту',
    tp_name: 'Бизнес-залы (руководство и пересадки от 3 ч)',
    tp_description: 'Доступ в бизнес-залы при стыковке от 3 часов',
    tp_ban_booking: 0,
    tp_allow_booking_if_empty_results: 1,
    tp_hide_variants: 0,
    tp_show_if_empty_results: 1,
    tp_request_violation_reason: 1,
    tp_violation_reason_required: 0,
    tp_mark_to_delete: 0,
    tp_date_added: '2025-03-10 12:00:00',
    tp_date_modified: '2026-10-05 12:10:00',
  },
  {
    tp_id: 9109,
    tp_company_id: DEMO_COMPANY_ID,
    tp_type: 29,
    tp_type_name: 'Международные поезда',
    tp_name: 'Международные ЖД: 2 класс (СНГ и Европа)',
    tp_description: 'Стандартные тарифы 2 класса на международных маршрутах',
    tp_ban_booking: 0,
    tp_allow_booking_if_empty_results: 1,
    tp_hide_variants: 0,
    tp_show_if_empty_results: 1,
    tp_request_violation_reason: 0,
    tp_violation_reason_required: 0,
    tp_mark_to_delete: 0,
    tp_date_added: '2025-04-02 14:00:00',
    tp_date_modified: '2026-09-14 15:00:00',
  },
  {
    tp_id: 9110,
    tp_company_id: DEMO_COMPANY_ID,
    tp_type: 5,
    tp_type_name: 'Аэроэкспресс',
    tp_name: 'Аэроэкспресс: стандартный тариф (до 1 500 ₽)',
    tp_description: 'Тариф «Стандарт» в аэропорты Шереметьево, Домодедово, Внуково',
    tp_ban_booking: 0,
    tp_allow_booking_if_empty_results: 1,
    tp_hide_variants: 0,
    tp_show_if_empty_results: 1,
    tp_request_violation_reason: 0,
    tp_violation_reason_required: 0,
    tp_mark_to_delete: 0,
    tp_date_added: '2025-04-12 09:30:00',
    tp_date_modified: '2026-10-20 10:15:00',
  },
  {
    tp_id: 9111,
    tp_company_id: DEMO_COMPANY_ID,
    tp_type: 7,
    tp_type_name: 'Автобусы',
    tp_name: 'Автобусы: межгород (до 3 500 ₽)',
    tp_description: 'Междугородние рейсы при отсутствии прямого ж/д сообщения',
    tp_ban_booking: 0,
    tp_allow_booking_if_empty_results: 1,
    tp_hide_variants: 0,
    tp_show_if_empty_results: 1,
    tp_request_violation_reason: 0,
    tp_violation_reason_required: 0,
    tp_mark_to_delete: 0,
    tp_date_added: '2025-05-05 13:00:00',
    tp_date_modified: '2026-11-10 11:25:00',
  },
];

// Схемы согласования поездок (type=0) и авансовых отчётов (type=1)
export const DEMO_APPROVAL_SCHEMES_TRIP = [
  {
    approval_scheme_id: 9201,
    approval_scheme_name: 'Стандартная схема (руководитель → тревел-координатор)',
    approval_scheme_description: 'Двухэтапное согласование всех командировок по РФ',
    approval_scheme_type: 0,
    approval_scheme_budget_limit: true,
    approval_scheme_created_at: '2025-02-20 10:00:00',
    approval_scheme_updated_at: '2026-11-04 16:12:00',
  },
  {
    approval_scheme_id: 9202,
    approval_scheme_name: 'При нарушении тревел-политики (руководитель → финдиректор)',
    approval_scheme_description: 'Дополнительное подтверждение финансового директора при превышении лимитов',
    approval_scheme_type: 0,
    approval_scheme_budget_limit: true,
    approval_scheme_created_at: '2025-03-11 11:30:00',
    approval_scheme_updated_at: '2026-10-19 14:40:00',
  },
  {
    approval_scheme_id: 9203,
    approval_scheme_name: 'Руководство (ускоренное согласование до 80 000 ₽)',
    approval_scheme_description: 'Прямое оформление через старшего тревел-координатора',
    approval_scheme_type: 0,
    approval_scheme_budget_limit: false,
    approval_scheme_created_at: '2025-04-05 09:15:00',
    approval_scheme_updated_at: '2026-09-28 10:05:00',
  },
];

export const DEMO_APPROVAL_SCHEMES_EXPENSE = [
  {
    approval_scheme_id: 9211,
    approval_scheme_name: 'Авансовые отчёты: стандартная проверка (руководитель → бухгалтерия)',
    approval_scheme_description: 'Проверка чеков, суточных и закрывающих документов',
    approval_scheme_type: 1,
    approval_scheme_budget_limit: true,
    approval_scheme_created_at: '2025-02-22 12:00:00',
    approval_scheme_updated_at: '2026-11-12 15:20:00',
  },
  {
    approval_scheme_id: 9212,
    approval_scheme_name: 'Представительские и зарубежные расходы (финдиректор → главбух)',
    approval_scheme_description: 'Двойной контроль для валютных расходов и представительских затрат',
    approval_scheme_type: 1,
    approval_scheme_budget_limit: true,
    approval_scheme_created_at: '2025-05-14 14:10:00',
    approval_scheme_updated_at: '2026-10-30 11:00:00',
  },
];

// Суточные
export const DEMO_DAILY_ALLOWANCES = [
  {
    daily_allowance_id: 158,
    daily_allowance_name: 'Суточные по РФ и за рубежом (стандарт)',
    daily_allowance_value: 1500,
    daily_allowance_currency_id: 1,
    daily_allowance_company_id: DEMO_COMPANY_ID,
    daily_allowance_surcharge: 0,
    daily_allowance_foreign_value: 5500,
    daily_allowance_foreign_surcharge: 0,
    daily_allowance_mark_to_delete: 0,
    daily_allowance_created_at: '2025-02-18 10:00:00',
    daily_allowance_updated_at: '2026-10-01 09:30:00',
  },
  {
    daily_allowance_id: 159,
    daily_allowance_name: 'Суточные для руководства и проектных директоров',
    daily_allowance_value: 2500,
    daily_allowance_currency_id: 1,
    daily_allowance_company_id: DEMO_COMPANY_ID,
    daily_allowance_surcharge: 0,
    daily_allowance_foreign_value: 7500,
    daily_allowance_foreign_surcharge: 0,
    daily_allowance_mark_to_delete: 0,
    daily_allowance_created_at: '2025-06-10 11:20:00',
    daily_allowance_updated_at: '2026-10-01 09:35:00',
  },
];

// Адреса компании
export const DEMO_OFFICE_ADDRESSES = [
  {
    office_address_id: 33,
    office_address_active: true,
    office_address_type: 1,
    office_address_title: 'Головной офис (Москва-Сити)',
    office_address_address: 'Пресненская набережная, 12, башня Федерация',
    office_address_lat: 55.749792,
    office_address_long: 37.537264,
    office_address_region_id: 1969,
    region_name: 'Москва',
  },
  {
    office_address_id: 34,
    office_address_active: true,
    office_address_type: 1,
    office_address_title: 'Офис разработки (Санкт-Петербург)',
    office_address_address: 'Невский проспект, 55А, БЦ Nevsky Plaza',
    office_address_lat: 59.93246,
    office_address_long: 30.35189,
    office_address_region_id: 2180,
    region_name: 'Санкт-Петербург',
  },
  {
    office_address_id: 35,
    office_address_active: true,
    office_address_type: 3,
    office_address_title: 'Клиентский центр (Казань)',
    office_address_address: 'ул. Спартаковская, 2, IT-парк им. Башира Рамеева',
    office_address_lat: 55.78102,
    office_address_long: 49.12648,
    office_address_region_id: 1205,
    region_name: 'Казань',
  },
];

// Корпоративные карты
export const DEMO_CARDS = [
  {
    card_id: 1576,
    card_number: '4821',
    card_exp_date: '09/28',
    card_holder: 'VEKTOR TEKHNOLOGIY',
    card_owner_type: 0,
    card_owner_id: DEMO_COMPANY_ID,
    card_restriction: false,
    card_deleted: null,
    card_users: [],
    card_departments: [],
    cardServiceApiName: null,
  },
  {
    card_id: 1577,
    card_number: '7394',
    card_exp_date: '03/29',
    card_holder: 'SOKOLOV ALEKSEY',
    card_owner_type: 0,
    card_owner_id: DEMO_COMPANY_ID,
    card_restriction: false,
    card_deleted: null,
    card_users: [],
    card_departments: [],
    cardServiceApiName: null,
  },
];

// История поездок / Заказы (/order/index)
function makeOrder({
  orderId,
  date,
  startDate,
  endDate,
  approveStatus = 2, // 2 = согласовано, 1 = на согласовании, 0 = требуется согласование
  approvalNeeded = false,
  closed = false,
  authorId,
  contactId,
  passengerIds,
  cities,
  services,
  orderName = '',
}) {
  const author = DEMO_USERS_BY_ID.get(authorId) || DEMO_USERS[0];
  const contact = DEMO_USERS_BY_ID.get(contactId) || DEMO_USERS[1];
  const passengers = passengerIds.map((pid) => {
    const u = DEMO_USERS_BY_ID.get(pid) || DEMO_USERS[7];
    return {
      user_first_name: u.user_first_name,
      user_last_name: u.user_last_name,
      user_middle_name: u.user_middle_name,
      user_id: u.user_id,
      user_sex: u.user_sex,
    };
  });
  const total = Math.round(services.reduce((acc, s) => acc + (Number(s.price) || 0), 0) * 100) / 100;
  const reservedPrice = Math.round(
    services.filter((s) => s.service_status === 1).reduce((acc, s) => acc + (Number(s.price) || 0), 0) * 100
  ) / 100;
  const ticketPrice = Math.round((total - reservedPrice) * 100) / 100;
  return {
    order_id: orderId,
    order_date: date,
    order_approve_status: approveStatus,
    order_is_approval_needed: approvalNeeded,
    order_company_id: DEMO_COMPANY_ID,
    order_company_name: DEMO_COMPANY.company_name,
    order_author_name: `${fullName(author)} (${DEMO_COMPANY.company_name})`,
    order_contact_name: `${fullName(contact)} (${DEMO_COMPANY.company_name})`,
    order_closed: closed,
    order_deleted: false,
    order_total: total,
    order_name: orderName,
    order_cities: cities.map((c) => ({ city_name: c })),
    order_start_date: `${startDate} 00:00:00`,
    order_end_date: `${endDate} 23:59:59`,
    is_vip_order: false,
    is_megavip_order: false,
    trip_request_employee_request_number: '',
    order_passengers: passengers,
    order_services: services,
    order_dialogs: [],
    order_analytics: [],
    ticket_price: ticketPrice,
    reserved_price: reservedPrice,
    has_advance_report_not_submitted: !closed && approveStatus === 2,
  };
}

function makeOrderService({
  serviceId,
  type, // 1=avia, 2=hotel, 3=transfer, 4=train, 5=aeroexpress, 7=bus, 30=viphall
  status = 5, // 5=оформлено, 1=в резерве
  approvalStatus = 2, // 2=согласовано, 1=на согласовании, 0=не требуется
  from,
  to,
  fromDate,
  toDate,
  price,
  passengerIds,
  description = '',
  rt = false,
}) {
  return {
    service_id: serviceId,
    service_type: type,
    service_status: status === 2 ? 5 : status,
    service_approval_status: approvalStatus,
    service_approval_link: 0,
    from,
    to,
    from_date: fromDate,
    to_date: toDate,
    price,
    pay_at_hotel_amount: 0,
    time_limit: status === 1 ? fromDate : '',
    description,
    rt,
    passengers: passengerIds.map((id) => ({ passenger_id: id })),
    departure_time_zone: 'Europe/Moscow',
    service_info_directions: [
      {
        service_info_segments: [
          {
            segment_from_name: from,
            segment_to_name: to,
            segment_departure_date: fromDate,
            segment_arrival_date: toDate,
          },
        ],
      },
    ],
  };
}

export const DEMO_ORDERS = [
  makeOrder({
    orderId: 98297,
    date: '2026-12-26 11:24:10',
    startDate: '2027-01-12',
    endDate: '2027-01-15',
    approveStatus: 1,
    approvalNeeded: true,
    authorId: 11730,
    contactId: 11730,
    passengerIds: [12395, 12404],
    cities: ['Санкт-Петербург'],
    orderName: 'Переговоры с ключевым клиентом (СПб)',
    services: [
      makeOrderService({
        serviceId: 109412,
        type: 4,
        status: 1,
        from: 'Москва Октябрьская',
        to: 'Санкт-Петербург Московский',
        fromDate: '2027-01-12 07:00:00',
        toDate: '2027-01-12 10:50:00',
        price: 16480,
        passengerIds: [12395, 12404],
        description: 'Сапсан № 756А, Эконом+',
      }),
      makeOrderService({
        serviceId: 109413,
        type: 2,
        status: 1,
        from: 'Санкт-Петербург',
        to: 'Radisson Royal Hotel 5*',
        fromDate: '2027-01-12 14:00:00',
        toDate: '2027-01-15 12:00:00',
        price: 54600,
        passengerIds: [12395, 12404],
        description: '2 номера, 3 ночи, завтрак включён',
      }),
    ],
  }),
  makeOrder({
    orderId: 98314,
    date: '2026-12-24 15:40:22',
    startDate: '2027-01-14',
    endDate: '2027-01-16',
    approveStatus: 2,
    authorId: 15154,
    contactId: 11730,
    passengerIds: [12401, 12407],
    cities: ['Екатеринбург'],
    orderName: 'Запуск пилота и аудит инфраструктуры',
    services: [
      makeOrderService({
        serviceId: 109388,
        type: 1,
        status: 2,
        from: 'Москва (Шереметьево)',
        to: 'Екатеринбург (Кольцово)',
        fromDate: '2027-01-14 08:25:00',
        toDate: '2027-01-14 12:55:00',
        price: 38420,
        passengerIds: [12401, 12407],
        description: 'Аэрофлот SU-1402, Эконом Оптимум',
        rt: true,
      }),
      makeOrderService({
        serviceId: 109389,
        type: 2,
        status: 2,
        from: 'Екатеринбург',
        to: 'Hyatt Regency Ekaterinburg 5*',
        fromDate: '2027-01-14 15:00:00',
        toDate: '2027-01-16 12:00:00',
        price: 32800,
        passengerIds: [12401, 12407],
      }),
      makeOrderService({
        serviceId: 109390,
        type: 3,
        status: 2,
        from: 'Аэропорт Кольцово',
        to: 'Hyatt Regency Ekaterinburg',
        fromDate: '2027-01-14 13:15:00',
        toDate: '2027-01-14 13:55:00',
        price: 2950,
        passengerIds: [12401, 12407],
      }),
    ],
  }),
  makeOrder({
    orderId: 98079,
    date: '2026-12-21 10:12:45',
    startDate: '2026-12-28',
    endDate: '2026-12-30',
    approveStatus: 2,
    authorId: 11731,
    contactId: 11731,
    passengerIds: [12405],
    cities: ['Казань'],
    orderName: 'Подписание годового контракта (Казань)',
    services: [
      makeOrderService({
        serviceId: 109341,
        type: 1,
        status: 2,
        from: 'Москва (Домодедово)',
        to: 'Казань',
        fromDate: '2026-12-28 09:10:00',
        toDate: '2026-12-28 10:45:00',
        price: 17900,
        passengerIds: [12405],
        description: 'S7 Airlines S7-1053, туда-обратно',
        rt: true,
      }),
      makeOrderService({
        serviceId: 109342,
        type: 2,
        status: 2,
        from: 'Казань',
        to: 'Kazan Palace by TASIGO 4*',
        fromDate: '2026-12-28 14:00:00',
        toDate: '2026-12-30 12:00:00',
        price: 21400,
        passengerIds: [12405],
      }),
      makeOrderService({
        serviceId: 109343,
        type: 5,
        status: 2,
        from: 'Павелецкий вокзал',
        to: 'Аэропорт Домодедово',
        fromDate: '2026-12-28 07:00:00',
        toDate: '2026-12-28 07:45:00',
        price: 1100,
        passengerIds: [12405],
      }),
    ],
  }),
  makeOrder({
    orderId: 98242,
    date: '2026-12-16 14:05:19',
    startDate: '2026-12-22',
    endDate: '2026-12-24',
    approveStatus: 2,
    closed: true,
    authorId: 11730,
    contactId: 15154,
    passengerIds: [12328, 12415],
    cities: ['Сочи'],
    orderName: 'Стратегическая сессия партнёров',
    services: [
      makeOrderService({
        serviceId: 109295,
        type: 1,
        status: 2,
        from: 'Москва (Шереметьево)',
        to: 'Сочи (Адлер)',
        fromDate: '2026-12-22 10:30:00',
        toDate: '2026-12-22 14:15:00',
        price: 84600,
        passengerIds: [12328, 12415],
        description: 'Аэрофлот SU-1124, Бизнес / Комфорт',
        rt: true,
      }),
      makeOrderService({
        serviceId: 109296,
        type: 30,
        status: 2,
        from: 'Шереметьево (Терминал B)',
        to: 'Бизнес-зал «Рублёв»',
        fromDate: '2026-12-22 08:30:00',
        toDate: '2026-12-22 10:00:00',
        price: 9600,
        passengerIds: [12328, 12415],
      }),
      makeOrderService({
        serviceId: 109297,
        type: 2,
        status: 2,
        from: 'Сочи',
        to: 'Pullman Sochi Centre 5*',
        fromDate: '2026-12-22 15:00:00',
        toDate: '2026-12-24 12:00:00',
        price: 46200,
        passengerIds: [12328, 12415],
      }),
    ],
  }),
  makeOrder({
    orderId: 98490,
    date: '2026-12-09 09:50:00',
    startDate: '2026-12-15',
    endDate: '2026-12-18',
    approveStatus: 2,
    closed: true,
    authorId: 11822,
    contactId: 11822,
    passengerIds: [12408, 12410],
    cities: ['Новосибирск'],
    orderName: 'Внедрение кластера на площадке заказчика',
    services: [
      makeOrderService({
        serviceId: 109210,
        type: 1,
        status: 2,
        from: 'Москва (Домодедово)',
        to: 'Новосибирск (Толмачёво)',
        fromDate: '2026-12-15 22:15:00',
        toDate: '2026-12-16 06:20:00',
        price: 49800,
        passengerIds: [12408, 12410],
        description: 'S7 Airlines S7-2509, туда-обратно',
        rt: true,
      }),
      makeOrderService({
        serviceId: 109211,
        type: 2,
        status: 2,
        from: 'Новосибирск',
        to: 'Domina Novosibirsk 4*',
        fromDate: '2026-12-16 08:00:00',
        toDate: '2026-12-18 12:00:00',
        price: 29400,
        passengerIds: [12408, 12410],
      }),
    ],
  }),
  makeOrder({
    orderId: 98817,
    date: '2026-12-02 16:33:12',
    startDate: '2026-12-08',
    endDate: '2026-12-10',
    approveStatus: 2,
    closed: true,
    authorId: 11732,
    contactId: 11732,
    passengerIds: [12402, 12411],
    cities: ['Санкт-Петербург'],
    orderName: 'Участие в форуме Digital Tech SPb',
    services: [
      makeOrderService({
        serviceId: 109144,
        type: 4,
        status: 2,
        from: 'Москва Октябрьская',
        to: 'Санкт-Петербург Московский',
        fromDate: '2026-12-08 09:30:00',
        toDate: '2026-12-08 13:20:00',
        price: 18900,
        passengerIds: [12402, 12411],
        rt: true,
      }),
      makeOrderService({
        serviceId: 109145,
        type: 2,
        status: 2,
        from: 'Санкт-Петербург',
        to: 'Астория 5*',
        fromDate: '2026-12-08 14:00:00',
        toDate: '2026-12-10 12:00:00',
        price: 38200,
        passengerIds: [12402, 12411],
      }),
    ],
  }),
  makeOrder({
    orderId: 98781,
    date: '2026-11-24 13:18:40',
    startDate: '2026-12-01',
    endDate: '2026-12-03',
    approveStatus: 2,
    closed: true,
    authorId: 11819,
    contactId: 11819,
    passengerIds: [12406],
    cities: ['Нижний Новгород'],
    orderName: 'Презентация продукта региональному холдингу',
    services: [
      makeOrderService({
        serviceId: 109062,
        type: 4,
        status: 2,
        from: 'Москва Восточный',
        to: 'Нижний Новгород',
        fromDate: '2026-12-01 07:15:00',
        toDate: '2026-12-01 11:05:00',
        price: 7850,
        passengerIds: [12406],
        rt: true,
      }),
      makeOrderService({
        serviceId: 109063,
        type: 2,
        status: 2,
        from: 'Нижний Новгород',
        to: 'Sheraton Nizhny Novgorod Kremlin 4*',
        fromDate: '2026-12-01 14:00:00',
        toDate: '2026-12-03 12:00:00',
        price: 16400,
        passengerIds: [12406],
      }),
    ],
  }),
  makeOrder({
    orderId: 98313,
    date: '2026-11-18 11:02:55',
    startDate: '2026-11-25',
    endDate: '2026-11-27',
    approveStatus: 2,
    closed: true,
    authorId: 11730,
    contactId: 11730,
    passengerIds: [12403, 12414],
    cities: ['Минск'],
    orderName: 'Финансовый аудит филиала в РБ',
    services: [
      makeOrderService({
        serviceId: 108975,
        type: 1,
        status: 2,
        from: 'Москва (Шереметьево)',
        to: 'Минск',
        fromDate: '2026-11-25 08:50:00',
        toDate: '2026-11-25 10:15:00',
        price: 34200,
        passengerIds: [12403, 12414],
        rt: true,
      }),
      makeOrderService({
        serviceId: 108976,
        type: 2,
        status: 2,
        from: 'Минск',
        to: 'DoubleTree by Hilton Minsk 4*',
        fromDate: '2026-11-25 14:00:00',
        toDate: '2026-11-27 12:00:00',
        price: 31600,
        passengerIds: [12403, 12414],
      }),
    ],
  }),
  makeOrder({
    orderId: 98890,
    date: '2026-11-10 17:22:08',
    startDate: '2026-11-17',
    endDate: '2026-11-19',
    approveStatus: 2,
    closed: true,
    authorId: 15154,
    contactId: 15154,
    passengerIds: [12409],
    cities: ['Краснодар'],
    orderName: 'Проектная встреча с заказчиком',
    services: [
      makeOrderService({
        serviceId: 108890,
        type: 1,
        status: 2,
        from: 'Москва (Внуково)',
        to: 'Минеральные Воды',
        fromDate: '2026-11-17 07:40:00',
        toDate: '2026-11-17 11:05:00',
        price: 19650,
        passengerIds: [12409],
        rt: true,
      }),
      makeOrderService({
        serviceId: 108891,
        type: 7,
        status: 2,
        from: 'Минеральные Воды',
        to: 'Краснодар',
        fromDate: '2026-11-17 12:00:00',
        toDate: '2026-11-17 16:30:00',
        price: 2450,
        passengerIds: [12409],
      }),
    ],
  }),
];

// ===== ДИНАМИЧЕСКИЕ ГЕНЕРАТОРЫ МЕСЯЧНЫХ РЯДОВ ДЛЯ БИ-ГРАФИКОВ =====
function parseMonthList(rawParams = {}) {
  const params = rawParams?.params && typeof rawParams.params === 'object' ? rawParams.params : rawParams;
  const fromRaw =
    params.dateFrom ||
    params.date_from ||
    params.dateStart ||
    params.start_date ||
    params.periodFrom ||
    params.startDate ||
    params.from ||
    '';
  const toRaw =
    params.dateTo ||
    params.date_to ||
    params.dateEnd ||
    params.end_date ||
    params.periodTo ||
    params.endDate ||
    params.to ||
    '';

  const parseDate = (s) => {
    if (!s || typeof s !== 'string') return null;
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
      const [y, m] = s.slice(0, 7).split('-').map(Number);
      return { y, m };
    }
    if (/^\d{2}\.\d{2}\.\d{4}/.test(s)) {
      const [, m, y] = s.slice(0, 10).split('.').map(Number);
      return { y, m };
    }
    return null;
  };

  let start = parseDate(fromRaw) || { y: 2026, m: 6 };
  let end = parseDate(toRaw) || { y: 2026, m: 12 };

  // Ограничим максимум 18 месяцев, чтобы графики оставались читабельными
  const months = [];
  let y = start.y;
  let m = start.m;
  let guard = 0;
  while ((y < end.y || (y === end.y && m <= end.m)) && guard < 36) {
    months.push(`${y}-${String(m).padStart(2, '0')}-01`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    guard += 1;
  }
  if (months.length === 0) {
    return ['2026-06-01', '2026-07-01', '2026-08-01', '2026-09-01', '2026-10-01', '2026-11-01', '2026-12-01'];
  }
  return months;
}

function buildMonthlySeries(rawParams, pattern) {
  const params = rawParams?.params && typeof rawParams.params === 'object' ? rawParams.params : rawParams || {};
  const fromStr = params.dateFrom || params.date_from || '';
  const toStr = params.dateTo || params.date_to || '';

  // Если запрошен короткий период (<= 35 дней — например виджет Рабочего стола 7/14/30 дней), отдаём дневные точки
  if (/^\d{4}-\d{2}-\d{2}$/.test(fromStr) && /^\d{4}-\d{2}-\d{2}$/.test(toStr)) {
    const d1 = new Date(fromStr + 'T00:00:00Z');
    const d2 = new Date(toStr + 'T00:00:00Z');
    const days = Math.round((d2 - d1) / 86400000);
    if (days >= 1 && days <= 35) {
      const avgMonthly = pattern.reduce((a, b) => a + b, 0) / pattern.length;
      const dailyBase = avgMonthly / 22;
      const wave = [0.65, 1.15, 0.9, 1.35, 1.05, 0.35, 0.25, 0.95, 1.45, 1.1, 0.85, 1.25, 0.4, 0.3];
      const rows = [];
      for (let i = 0; i <= days; i++) {
        const dt = new Date(d1.getTime() + i * 86400000);
        const iso = dt.toISOString().slice(0, 10);
        const val = Math.round(dailyBase * wave[i % wave.length]);
        rows.push({ id: iso, title: iso, value: val });
      }
      return rows;
    }
  }

  const months = parseMonthList(rawParams);
  return months.map((ym, idx) => {
    const val = pattern[idx % pattern.length];
    return { id: ym, title: ym, value: val };
  });
}

// Месячные профили (реалистичная сезонность деловых поездок)
const SERIES_PATTERNS = {
  // Общие
  commonSpend: [612400, 684200, 548900, 792600, 845300, 764840, 624400.5],
  commonCount: [36, 41, 33, 47, 51, 44, 32],
  commonAvgCost: [17011, 16688, 16633, 16864, 16575, 17383, 19512],
  commonDepth: [12, 14, 15, 13, 16, 14, 15],
  commonReturnPct: [9.4, 8.1, 7.5, 8.8, 7.9, 8.6, 7.2],
  commonTPViolation: [9, 8, 6, 8, 7, 6, 5],
  commonCO2: [1940000, 2180000, 1760000, 2490000, 2640000, 2320000, 1842000],
  commonSelfPct: [61, 64, 66, 68, 71, 72, 74],

  // Авиа
  aviaSpend: [298400, 334800, 264500, 389200, 418600, 372420, 306600],
  aviaCount: [14, 16, 13, 18, 20, 17, 14],
  aviaAvgCost: [21314, 20925, 20346, 21622, 20930, 21907, 21900],
  aviaDepth: [14, 15, 17, 14, 16, 15, 16],
  aviaReturnPct: [8.2, 7.4, 6.8, 7.9, 7.1, 8.0, 6.5],
  aviaTPViolation: [11, 9, 8, 10, 8, 7, 6],
  aviaCO2: [1480000, 1650000, 1320000, 1890000, 2020000, 1790000, 1410000],
  aviaSelfPct: [58, 62, 65, 67, 70, 71, 73],

  // Отели
  hotelSpend: [176200, 198400, 162100, 228900, 246500, 218360, 182400],
  hotelCount: [10, 11, 9, 12, 13, 12, 9],
  hotelAvgCost: [17620, 18036, 18011, 19075, 18962, 18197, 20267],
  hotelDepth: [13, 15, 16, 14, 17, 15, 16],
  hotelReturnPct: [10.2, 9.5, 8.4, 9.1, 8.6, 9.0, 7.8],
  hotelTPViolation: [8, 7, 5, 7, 6, 5, 4],
  hotelCO2: [210000, 235000, 198000, 265000, 282000, 248000, 204000],
  hotelSelfPct: [66, 68, 70, 72, 74, 75, 77],

  // ЖД
  trainSpend: [84200, 96400, 78500, 112600, 118400, 108940, 83400],
  trainCount: [7, 8, 6, 9, 10, 8, 6],
  trainAvgCost: [12029, 12050, 13083, 12511, 11840, 13618, 13900],
  trainDepth: [10, 11, 12, 11, 13, 12, 11],
  trainReturnPct: [11.0, 9.8, 9.2, 10.4, 9.5, 10.1, 8.9],
  trainTPViolation: [5, 4, 3, 4, 4, 3, 2],
  trainCO2: [165000, 190000, 155000, 215000, 228000, 195000, 152000],
  trainSelfPct: [72, 74, 76, 77, 79, 80, 82],
};

// Детализированные строки для /report/transactions (getGlobalDetailInfo)
export const DEMO_TRANSACTIONS = [
  {
    transaction_date: '2026-12-24',
    service_start_date: '2027-01-14',
    service_start_datetime: '2027-01-14 08:25:00',
    service_start_time: '08:25:00',
    service_end_date: '2027-01-14',
    service_end_datetime: '2027-01-14 12:55:00',
    service_end_time: '12:55:00',
    author_name: 'Соколов Алексей Викторович',
    company_id: DEMO_COMPANY_ID,
    company_name: DEMO_COMPANY.company_name,
    order_id: 99388,
    service_id: 109388,
    service_type: 1,
    service_title: 'Авиабилет',
    status: 2,
    service_current_status: 2,
    timezone: 'Europe/Moscow',
    passenger_name: [{ value: 'Волков Андрей Дмитриевич' }],
    passenger_phone: [{ value: '+7 (926) 712-40-93' }],
    passenger_position: [{ value: 'Технический директор' }],
    passenger_tab_num: [{ value: 'VT-010' }],
    passenger_department: [{ value: 'Разработка и IT' }],
    tp_violation_text: [{ value: '' }],
    tp_violation_reason: '',
    approvers: [
      { user_id: 12328, user_first_name: 'Дмитрий', user_middle_name: 'Александрович', user_last_name: 'Морозов', user_birthdate: '' },
    ],
    short_description: 'Москва ➝ Екатеринбург',
    ticket_number: '5552184930214',
    carrier: 'Аэрофлот',
    tariff: 16800,
    fee: 650,
    tax: 1760,
    total: 19210,
    rated_sum: 19210,
    currency: 'RUB',
    cost_center: 'ЦЗ-02 Внедрение и техподдержка клиентов',
  },
  {
    transaction_date: '2026-12-24',
    service_start_date: '2027-01-14',
    service_start_datetime: '2027-01-14 15:00:00',
    service_start_time: '15:00:00',
    service_end_date: '2027-01-16',
    service_end_datetime: '2027-01-16 12:00:00',
    service_end_time: '12:00:00',
    author_name: 'Соколов Алексей Викторович',
    company_id: DEMO_COMPANY_ID,
    company_name: DEMO_COMPANY.company_name,
    order_id: 99388,
    service_id: 109389,
    service_type: 2,
    service_title: 'Проживание',
    status: 2,
    service_current_status: 2,
    timezone: 'Asia/Yekaterinburg',
    passenger_name: [{ value: 'Волков Андрей Дмитриевич' }],
    passenger_phone: [{ value: '+7 (926) 712-40-93' }],
    passenger_position: [{ value: 'Технический директор' }],
    passenger_tab_num: [{ value: 'VT-010' }],
    passenger_department: [{ value: 'Разработка и IT' }],
    tp_violation_text: [{ value: '' }],
    tp_violation_reason: '',
    approvers: [
      { user_id: 12328, user_first_name: 'Дмитрий', user_middle_name: 'Александрович', user_last_name: 'Морозов', user_birthdate: '' },
    ],
    short_description: 'Екатеринбург · Hyatt Regency 5* (2 ночи)',
    ticket_number: 'HTL-8841920',
    carrier: 'Hyatt Regency Ekaterinburg',
    tariff: 15800,
    fee: 600,
    tax: 0,
    total: 16400,
    rated_sum: 16400,
    currency: 'RUB',
    cost_center: 'ЦЗ-02 Внедрение и техподдержка клиентов',
  },
  {
    transaction_date: '2026-12-21',
    service_start_date: '2026-12-28',
    service_start_datetime: '2026-12-28 09:10:00',
    service_start_time: '09:10:00',
    service_end_date: '2026-12-28',
    service_end_datetime: '2026-12-28 10:45:00',
    service_end_time: '10:45:00',
    author_name: 'Петрова Анастасия Андреевна',
    company_id: DEMO_COMPANY_ID,
    company_name: DEMO_COMPANY.company_name,
    order_id: 99341,
    service_id: 109341,
    service_type: 1,
    service_title: 'Авиабилет',
    status: 2,
    service_current_status: 2,
    timezone: 'Europe/Moscow',
    passenger_name: [{ value: 'Захаров Максим Иванович' }],
    passenger_phone: [{ value: '+7 (926) 803-54-19' }],
    passenger_position: [{ value: 'Региональный менеджер' }],
    passenger_tab_num: [{ value: 'VT-014' }],
    passenger_department: [{ value: 'Отдел продаж' }],
    tp_violation_text: [{ value: '' }],
    tp_violation_reason: '',
    approvers: [
      { user_id: 12395, user_first_name: 'Елена', user_middle_name: 'Сергеевна', user_last_name: 'Кузнецова', user_birthdate: '' },
    ],
    short_description: 'Москва ➝ Казань',
    ticket_number: '4212490184712',
    carrier: 'S7 Airlines',
    tariff: 15950,
    fee: 650,
    tax: 1300,
    total: 17900,
    rated_sum: 17900,
    currency: 'RUB',
    cost_center: 'ЦЗ-01 Развитие бизнеса и продажи',
  },
  {
    transaction_date: '2026-12-16',
    service_start_date: '2026-12-22',
    service_start_datetime: '2026-12-22 10:30:00',
    service_start_time: '10:30:00',
    service_end_date: '2026-12-22',
    service_end_datetime: '2026-12-22 14:15:00',
    service_end_time: '14:15:00',
    author_name: 'Смирнова Екатерина Игоревна',
    company_id: DEMO_COMPANY_ID,
    company_name: DEMO_COMPANY.company_name,
    order_id: 99295,
    service_id: 109295,
    service_type: 1,
    service_title: 'Авиабилет',
    status: 2,
    service_current_status: 2,
    timezone: 'Europe/Moscow',
    passenger_name: [{ value: 'Морозов Дмитрий Александрович' }],
    passenger_phone: [{ value: '+7 (916) 101-22-88' }],
    passenger_position: [{ value: 'Генеральный директор' }],
    passenger_tab_num: [{ value: 'VT-001' }],
    passenger_department: [{ value: 'Руководство' }],
    tp_violation_text: [{ value: '' }],
    tp_violation_reason: '',
    approvers: [],
    short_description: 'Москва ➝ Сочи',
    ticket_number: '5552184920118',
    carrier: 'Аэрофлот',
    tariff: 39200,
    fee: 650,
    tax: 2450,
    total: 42300,
    rated_sum: 42300,
    currency: 'RUB',
    cost_center: 'ЦЗ-04 Административные командировки',
  },
  {
    transaction_date: '2026-12-09',
    service_start_date: '2026-12-15',
    service_start_datetime: '2026-12-15 22:15:00',
    service_start_time: '22:15:00',
    service_end_date: '2026-12-16',
    service_end_datetime: '2026-12-16 06:20:00',
    service_end_time: '06:20:00',
    author_name: 'Фёдорова Ксения Олеговна',
    company_id: DEMO_COMPANY_ID,
    company_name: DEMO_COMPANY.company_name,
    order_id: 99210,
    service_id: 109210,
    service_type: 1,
    service_title: 'Авиабилет',
    status: 2,
    service_current_status: 2,
    timezone: 'Europe/Moscow',
    passenger_name: [{ value: 'Павлов Роман Евгеньевич' }],
    passenger_phone: [{ value: '+7 (903) 614-28-55' }],
    passenger_position: [{ value: 'Старший инженер внедрения' }],
    passenger_tab_num: [{ value: 'VT-017' }],
    passenger_department: [{ value: 'Разработка и IT' }],
    tp_violation_text: [{ value: '' }],
    tp_violation_reason: '',
    approvers: [
      { user_id: 12401, user_first_name: 'Андрей', user_middle_name: 'Дмитриевич', user_last_name: 'Волков', user_birthdate: '' },
    ],
    short_description: 'Москва ➝ Новосибирск',
    ticket_number: '4212490173305',
    carrier: 'S7 Airlines',
    tariff: 22400,
    fee: 650,
    tax: 1850,
    total: 24900,
    rated_sum: 24900,
    currency: 'RUB',
    cost_center: 'ЦЗ-02 Внедрение и техподдержка клиентов',
  },
  {
    transaction_date: '2026-12-02',
    service_start_date: '2026-12-08',
    service_start_datetime: '2026-12-08 09:30:00',
    service_start_time: '09:30:00',
    service_end_date: '2026-12-08',
    service_end_datetime: '2026-12-08 13:20:00',
    service_end_time: '13:20:00',
    author_name: 'Козлова Дарья Максимовна',
    company_id: DEMO_COMPANY_ID,
    company_name: DEMO_COMPANY.company_name,
    order_id: 99144,
    service_id: 109144,
    service_type: 4,
    service_title: 'Билет на поезд',
    status: 2,
    service_current_status: 2,
    timezone: 'Europe/Moscow',
    passenger_name: [{ value: 'Орлова Мария Николаевна' }],
    passenger_phone: [{ value: '+7 (903) 518-29-04' }],
    passenger_position: [{ value: 'Директор по маркетингу' }],
    passenger_tab_num: [{ value: 'VT-011' }],
    passenger_department: [{ value: 'Маркетинг и PR' }],
    tp_violation_text: [{ value: '' }],
    tp_violation_reason: '',
    approvers: [
      { user_id: 12328, user_first_name: 'Дмитрий', user_middle_name: 'Александрович', user_last_name: 'Морозов', user_birthdate: '' },
    ],
    short_description: 'Москва ➝ Санкт-Петербург (Сапсан)',
    ticket_number: '74910284910234',
    carrier: 'РЖД / ДОСС',
    tariff: 8950,
    fee: 500,
    tax: 0,
    total: 9450,
    rated_sum: 9450,
    currency: 'RUB',
    cost_center: 'ЦЗ-03 Конференции и выставки',
  },
  {
    transaction_date: '2026-11-24',
    service_start_date: '2026-12-01',
    service_start_datetime: '2026-12-01 07:15:00',
    service_start_time: '07:15:00',
    service_end_date: '2026-12-01',
    service_end_datetime: '2026-12-01 11:05:00',
    service_end_time: '11:05:00',
    author_name: 'Новикова Татьяна Владимировна',
    company_id: DEMO_COMPANY_ID,
    company_name: DEMO_COMPANY.company_name,
    order_id: 99062,
    service_id: 109062,
    service_type: 4,
    service_title: 'Билет на поезд',
    status: 2,
    service_current_status: 2,
    timezone: 'Europe/Moscow',
    passenger_name: [{ value: 'Егорова Анна Валерьевна' }],
    passenger_phone: [{ value: '+7 (916) 271-68-40' }],
    passenger_position: [{ value: 'Менеджер по развитию бизнеса' }],
    passenger_tab_num: [{ value: 'VT-015' }],
    passenger_department: [{ value: 'Отдел продаж' }],
    tp_violation_text: [{ value: '' }],
    tp_violation_reason: '',
    approvers: [
      { user_id: 12395, user_first_name: 'Елена', user_middle_name: 'Сергеевна', user_last_name: 'Кузнецова', user_birthdate: '' },
    ],
    short_description: 'Москва ➝ Нижний Новгород (Ласточка)',
    ticket_number: '74910284882910',
    carrier: 'РЖД',
    tariff: 7350,
    fee: 500,
    tax: 0,
    total: 7850,
    rated_sum: 7850,
    currency: 'RUB',
    cost_center: 'ЦЗ-01 Развитие бизнеса и продажи',
  },
  {
    transaction_date: '2026-11-18',
    service_start_date: '2026-11-25',
    service_start_datetime: '2026-11-25 08:50:00',
    service_start_time: '08:50:00',
    service_end_date: '2026-11-25',
    service_end_datetime: '2026-11-25 10:15:00',
    service_end_time: '10:15:00',
    author_name: 'Смирнова Екатерина Игоревна',
    company_id: DEMO_COMPANY_ID,
    company_name: DEMO_COMPANY.company_name,
    order_id: 98975,
    service_id: 108975,
    service_type: 1,
    service_title: 'Авиабилет',
    status: 2,
    service_current_status: 2,
    timezone: 'Europe/Moscow',
    passenger_name: [{ value: 'Николаева Ольга Павловна' }],
    passenger_phone: [{ value: '+7 (916) 904-15-72' }],
    passenger_position: [{ value: 'Финансовый директор' }],
    passenger_tab_num: [{ value: 'VT-012' }],
    passenger_department: [{ value: 'Финансовый отдел' }],
    tp_violation_text: [{ value: '' }],
    tp_violation_reason: '',
    approvers: [
      { user_id: 12328, user_first_name: 'Дмитрий', user_middle_name: 'Александрович', user_last_name: 'Морозов', user_birthdate: '' },
    ],
    short_description: 'Москва ➝ Минск',
    ticket_number: '5552184890331',
    carrier: 'Аэрофлот',
    tariff: 15100,
    fee: 650,
    tax: 1350,
    total: 17100,
    rated_sum: 17100,
    currency: 'RUB',
    cost_center: 'ЦЗ-05 Региональные филиалы',
  },
];

// ===== РЕЕСТР ОТВЕТОВ ДЛЯ businessintelligence/json =====
export function buildBiResult(method, params = {}) {
  switch (method) {
    // --- Рабочий стол (BI-виджет) ---
    case 'getDesktopWidgetInfo':
      return {
        data: {
          currentHasTransactions: true,
          currentReturnPercent: 7.2,
          currentAverageOrderDepth: 14,
          currentWithinTravelPolitics: 93,
          currentCo2FootprintGrams: 1842000,
          previousHasTransactions: true,
          previousReturnPercent: 9.8,
          previousAverageOrderDepth: 11,
          previousWithinTravelPolitics: 88,
          previousCo2FootprintGrams: 2105000,
        },
      };

    // --- Общая статистика (/report/common) ---
    case 'getCommonWidgetsDataByType':
      return {
        value: 0,
        data: {
          totalSpentRatedSum: 4872640.5,
          servicesTicketedCount: 284,
          usersTravelledCount: 19,
          ticketedByClientHimselfCount: 68,
          averageOrderDepthCount: 14,
          returnPercent: 8.45,
        },
      };
    case 'getExpenditureDynamicsChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.commonSpend) };
    case 'getCommonServiceCountDynamicsChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.commonCount) };
    case 'getAverageCostOfServiceChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.commonAvgCost) };
    case 'getAverageOrderDeptChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.commonDepth) };
    case 'getReturnPercentChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.commonReturnPct) };
    case 'getTravelPolicyViolationChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.commonTPViolation) };
    case 'getCO2FootprintChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.commonCO2) };
    case 'getTicketedByClientHimselfChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.commonSelfPct) };

    case 'getSumByServiceTypeChart':
      return {
        rows: [
          { id: '1', title: 'Авиабилет', category_id: '', category_type: '', count: 112, total_count: 121, sum: 2384520, avg: 21290.36, value: 2384520 },
          { id: '2', title: 'Проживание', category_id: '', category_type: '', count: 76, total_count: 84, sum: 1412860, avg: 18590.26, value: 1412860 },
          { id: '4', title: 'Билет на поезд', category_id: '', category_type: '', count: 54, total_count: 60, sum: 682440, avg: 12637.78, value: 682440 },
          { id: 'others_row', title: 'Прочее', category_id: '', category_type: '', count: 42, total_count: 45, sum: 392820.5, avg: 9352.87, value: 392820.5 },
        ],
      };

    case 'getCO2FootprintByServiceChart':
      return {
        rows: [
          { id: '1', title: 'Авиабилет', category_id: '', category_type: '', count: 0, total_count: 0, sum: 11560000, avg: 0, value: 11560000 },
          { id: '2', title: 'Проживание', category_id: '', category_type: '', count: 0, total_count: 0, sum: 1642000, avg: 0, value: 1642000 },
          { id: '4', title: 'Билет на поезд', category_id: '', category_type: '', count: 0, total_count: 0, sum: 1300000, avg: 0, value: 1300000 },
          { id: '7', title: 'Автобус', category_id: '', category_type: '', count: 0, total_count: 0, sum: 312000, avg: 0, value: 312000 },
          { id: '5', title: 'Аэроэкспресс', category_id: '', category_type: '', count: 0, total_count: 0, sum: 48500, avg: 0, value: 48500 },
          { id: 'others_row', title: 'Прочее', category_id: '', category_type: '', count: 0, total_count: 0, sum: 309500, avg: 0, value: 309500 },
        ],
      };

    case 'getCommonTablesForChartsByType':
      return {
        rows: [
          {
            id: '1',
            total_count: 121,
            grouped_service_type: 1,
            origin_service_types: '1',
            title: 'Авиабилет',
            servicesTicketedCount: 112,
            totalSpentRatedSum: 2384520,
            averageSpentRatedSum: 21290.36,
            averageOrderDepthCount: 15,
            returnPercent: 7.44,
            penaltySum: 18400,
            penaltyCount: 9,
            TPViolationPercent: 8,
            TPViolationCount: 9,
            ticketedByClientHimselfCount: 66,
            totalCountByClientHimself: 74,
          },
          {
            id: '2',
            total_count: 84,
            grouped_service_type: 2,
            origin_service_types: '2',
            title: 'Проживание',
            servicesTicketedCount: 76,
            totalSpentRatedSum: 1412860,
            averageSpentRatedSum: 18590.26,
            averageOrderDepthCount: 15,
            returnPercent: 9.52,
            penaltySum: 6200,
            penaltyCount: 8,
            TPViolationPercent: 6,
            TPViolationCount: 5,
            ticketedByClientHimselfCount: 71,
            totalCountByClientHimself: 54,
          },
          {
            id: '4,29',
            total_count: 60,
            grouped_service_type: 4,
            origin_service_types: '4,29',
            title: 'Билет на поезд',
            servicesTicketedCount: 54,
            totalSpentRatedSum: 682440,
            averageSpentRatedSum: 12637.78,
            averageOrderDepthCount: 11,
            returnPercent: 10.0,
            penaltySum: 4850,
            penaltyCount: 6,
            TPViolationPercent: 4,
            TPViolationCount: 2,
            ticketedByClientHimselfCount: 76,
            totalCountByClientHimself: 41,
          },
          {
            id: '10,3,14,7,301,101,15,30,21,12,5,17,201,32',
            total_count: 45,
            grouped_service_type: 6,
            origin_service_types: '10,3,14,7,301,101,15,30,21,12,5,17,201,32',
            title: 'Прочее',
            servicesTicketedCount: 42,
            totalSpentRatedSum: 392820.5,
            averageSpentRatedSum: 9352.87,
            averageOrderDepthCount: 10,
            returnPercent: 6.67,
            penaltySum: 1200,
            penaltyCount: 3,
            TPViolationPercent: 2,
            TPViolationCount: 1,
            ticketedByClientHimselfCount: 57,
            totalCountByClientHimself: 24,
          },
          {
            id: 'total_row',
            total_count: 310,
            grouped_service_type: 0,
            origin_service_types: '',
            title: 'Итого',
            servicesTicketedCount: 284,
            totalSpentRatedSum: 4872640.5,
            averageSpentRatedSum: 17157.18,
            averageOrderDepthCount: 14,
            returnPercent: 8.45,
            penaltySum: 30650,
            penaltyCount: 26,
            TPViolationPercent: 6,
            TPViolationCount: 17,
            ticketedByClientHimselfCount: 68,
            totalCountByClientHimself: 193,
          },
        ],
      };

    // --- Отчёт по услугам (/report/transactions) ---
    case 'getGlobalDetailInfo':
      return { rows: DEMO_TRANSACTIONS };

    // --- Авиабилеты (/report/avia) ---
    case 'getAviaWidgetsDataByType':
      return {
        value: 0,
        data: {
          totalSpentRatedSum: 2384520,
          servicesTicketedCount: 112,
          usersTravelledCount: 17,
          ticketedByClientHimselfCount: 66,
          averageOrderDepthCount: 15,
          returnPercent: 7.44,
        },
      };
    case 'getAviaDataExpenditureDynamics':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.aviaSpend) };
    case 'getAviaServiceCountDynamicsChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.aviaCount) };
    case 'getAviaAverageCostOfServiceChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.aviaAvgCost) };
    case 'getAviaAverageOrderDeptChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.aviaDepth) };
    case 'getAviaReturnPercentChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.aviaReturnPct) };
    case 'getAviaTravelPolicyViolationChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.aviaTPViolation) };
    case 'getAviaTicketedByClientHimselfChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.aviaSelfPct) };
    case 'getAviaCO2FootprintChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.aviaCO2) };

    case 'getAviaDataByAirlines':
      return {
        rows: [
          { id: 'SU', title: 'Аэрофлот', category_id: '', category_type: '', count: 52, total_count: 56, sum: 1186400, avg: 22815.38, value: 0 },
          { id: 'S7', title: 'S7 Airlines', category_id: '', category_type: '', count: 31, total_count: 34, sum: 642800, avg: 20735.48, value: 0 },
          { id: 'DP', title: 'Победа', category_id: '', category_type: '', count: 14, total_count: 15, sum: 198420, avg: 14172.86, value: 0 },
          { id: 'U6', title: 'Уральские авиалинии', category_id: '', category_type: '', count: 9, total_count: 10, sum: 218500, avg: 24277.78, value: 0 },
          { id: 'UT', title: 'Utair', category_id: '', category_type: '', count: 6, total_count: 6, sum: 138400, avg: 23066.67, value: 0 },
          { id: 'total_row', title: 'Итого', category_id: '', category_type: '', count: 112, total_count: 121, sum: 2384520, avg: 21290.36, value: 0 },
        ],
      };

    case 'getAviaDataByDirections':
      return {
        rows: [
          { id: 'MOW-LED', title: 'Москва — Санкт-Петербург', category_id: '', category_type: '', count: 28, total_count: 30, sum: 482600, avg: 17235.71, value: 0 },
          { id: 'MOW-SVX', title: 'Москва — Екатеринбург', category_id: '', category_type: '', count: 24, total_count: 26, sum: 528400, avg: 22016.67, value: 0 },
          { id: 'MOW-KZN', title: 'Москва — Казань', category_id: '', category_type: '', count: 21, total_count: 23, sum: 368900, avg: 17566.67, value: 0 },
          { id: 'MOW-OVB', title: 'Москва — Новосибирск', category_id: '', category_type: '', count: 16, total_count: 18, sum: 446200, avg: 27887.5, value: 0 },
          { id: 'MOW-AER', title: 'Москва — Сочи', category_id: '', category_type: '', count: 13, total_count: 14, sum: 342820, avg: 26370.77, value: 0 },
          { id: 'MOW-MSQ', title: 'Москва — Минск', category_id: '', category_type: '', count: 10, total_count: 10, sum: 215600, avg: 21560, value: 0 },
          { id: 'total_row', title: 'Итого', category_id: '', category_type: '', count: 112, total_count: 121, sum: 2384520, avg: 21290.36, value: 0 },
        ],
      };

    case 'getAviaDataBySegmentClass':
      return {
        rows: [
          { id: 'Y', title: 'Эконом', category_id: '', category_type: '', count: 94, total_count: 102, sum: 1764200, avg: 18768.09, value: 0 },
          { id: 'S', title: 'Комфорт', category_id: '', category_type: '', count: 12, total_count: 13, sum: 326120, avg: 27176.67, value: 0 },
          { id: 'C', title: 'Бизнес', category_id: '', category_type: '', count: 6, total_count: 6, sum: 294200, avg: 49033.33, value: 0 },
          { id: 'total_row', title: 'Итого', category_id: '', category_type: '', count: 112, total_count: 121, sum: 2384520, avg: 21290.36, value: 0 },
        ],
      };

    case 'getAviaTablesForChartsByClass':
      return {
        rows: [
          { id: 'Y', title: 'Эконом', count: 94, total_count: 102, return_percent: 8, return_count: 8, penalty: 14200, avg: 18768.09 },
          { id: 'S', title: 'Комфорт', count: 12, total_count: 13, return_percent: 8, return_count: 1, penalty: 4200, avg: 27176.67 },
          { id: 'C', title: 'Бизнес', count: 6, total_count: 6, return_percent: 0, return_count: 0, penalty: 0, avg: 49033.33 },
          { id: 'total_row', title: 'Итого', count: 112, total_count: 121, return_percent: 7, return_count: 9, penalty: 18400, avg: 21290.36 },
        ],
      };

    case 'getAviaTPViolationsTable':
      return {
        rows: [
          { id: 'finance', title: 'Финансовое', count: 4, total_count: 4, percent: 4 },
          { id: 'time', title: 'Заблаговременность', count: 4, total_count: 4, percent: 4 },
          { id: 'others', title: 'Прочее', count: 1, total_count: 1, percent: 1 },
        ],
      };

    case 'getAviaAverageDepthByDaysTable':
      return {
        rows: [
          { id: '0', title: 'В день вылета', count: 4, total_count: 4, avg: 29850, percent: 4 },
          { id: '1', title: '1–3 дня', count: 16, total_count: 16, avg: 25420, percent: 14 },
          { id: '4', title: '4–7 дней', count: 28, total_count: 28, avg: 21680, percent: 25 },
          { id: '8', title: '8–14 дней', count: 38, total_count: 38, avg: 19450, percent: 34 },
          { id: '15', title: 'Более 14 дней', count: 26, total_count: 26, avg: 17120, percent: 23 },
        ],
      };

    // --- Проживание (/report/hotel) ---
    case 'getHotelWidgetsDataByType':
      return {
        value: 0,
        data: {
          totalSpentRatedSum: 1412860,
          servicesTicketedCount: 76,
          usersTravelledCount: 15,
          ticketedByClientHimselfCount: 71,
          averageOrderDepthCount: 15,
          returnPercent: 9.52,
        },
      };
    case 'getHotelDataExpenditureDynamics':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.hotelSpend) };
    case 'getHotelServiceCountDynamicsChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.hotelCount) };
    case 'getHotelAverageCostOfServiceChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.hotelAvgCost) };
    case 'getHotelAverageOrderDeptChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.hotelDepth) };
    case 'getHotelReturnPercentChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.hotelReturnPct) };
    case 'getHotelTravelPolicyViolationChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.hotelTPViolation) };
    case 'getHotelTicketedByClientHimselfChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.hotelSelfPct) };
    case 'getHotelCO2FootprintChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.hotelCO2) };

    case 'getHotelDataByStarRating':
      return {
        rows: [
          { id: '4', title: '4*', category_id: '', category_type: '', count: 40, total_count: 44, sum: 786400, avg: 19660, value: 0 },
          { id: '3', title: '3*', category_id: '', category_type: '', count: 27, total_count: 30, sum: 382660, avg: 14172.59, value: 0 },
          { id: '5', title: '5*', category_id: '', category_type: '', count: 6, total_count: 7, sum: 204800, avg: 34133.33, value: 0 },
          { id: '0', title: 'без звезд', category_id: '', category_type: '', count: 3, total_count: 3, sum: 39000, avg: 13000, value: 0 },
          { id: 'total_row', title: 'Итого', category_id: '', category_type: '', count: 76, total_count: 84, sum: 1412860, avg: 18590.26, value: 0 },
        ],
      };

    case 'getHotelTablesForChartsByStars':
      return {
        rows: [
          { id: '3', title: '3*', count: 27, total_count: 30, return_percent: 10, penalty: 1800, avg: 14172.59 },
          { id: '4', title: '4*', count: 40, total_count: 44, return_percent: 9, penalty: 3400, avg: 19660 },
          { id: '5', title: '5*', count: 6, total_count: 7, return_percent: 14, penalty: 1000, avg: 34133.33 },
          { id: '0', title: 'без звезд', count: 3, total_count: 3, return_percent: 0, penalty: 0, avg: 13000 },
          { id: 'total_row', title: 'Итого', count: 76, total_count: 84, return_percent: 10, penalty: 6200, avg: 18590.26 },
        ],
      };

    case 'getHotelDataByCountry':
      return {
        rows: [
          { id: '157', title: 'Россия', category_id: '', category_type: '', count: 67, total_count: 74, sum: 1236460, avg: 18454.63, value: 0 },
          { id: '20', title: 'Беларусь', category_id: '', category_type: '', count: 5, total_count: 6, sum: 98200, avg: 19640, value: 0 },
          { id: '82', title: 'Казахстан', category_id: '', category_type: '', count: 4, total_count: 4, sum: 78200, avg: 19550, value: 0 },
          { id: 'total_row', title: 'Итого', category_id: '', category_type: '', count: 76, total_count: 84, sum: 1412860, avg: 18590.26, value: 0 },
        ],
      };

    case 'getHotelDataByCities':
      return {
        rows: [
          { id: '2180', title: 'Санкт-Петербург', category_id: '157', category_type: 'country', count: 21, total_count: 24, sum: 428600, avg: 20409.52, value: 0 },
          { id: '1969', title: 'Екатеринбург', category_id: '157', category_type: 'country', count: 16, total_count: 17, sum: 286400, avg: 17900, value: 0 },
          { id: '1205', title: 'Казань', category_id: '157', category_type: 'country', count: 13, total_count: 14, sum: 218500, avg: 16807.69, value: 0 },
          { id: '1504', title: 'Новосибирск', category_id: '157', category_type: 'country', count: 10, total_count: 11, sum: 172360, avg: 17236, value: 0 },
          { id: '2401', title: 'Сочи', category_id: '157', category_type: 'country', count: 7, total_count: 8, sum: 130600, avg: 18657.14, value: 0 },
          { id: '540', title: 'Минск', category_id: '20', category_type: 'country', count: 5, total_count: 6, sum: 98200, avg: 19640, value: 0 },
          { id: '612', title: 'Алматы', category_id: '82', category_type: 'country', count: 4, total_count: 4, sum: 78200, avg: 19550, value: 0 },
          { id: 'total_row', title: 'Итого', category_id: '', category_type: '', count: 76, total_count: 84, sum: 1412860, avg: 18590.26, value: 0 },
        ],
      };

    case 'getHotelTPViolationsTable':
      return {
        rows: [
          { id: 'finance', title: 'Финансовое', count: 3, total_count: 3, percent: 4 },
          { id: 'time', title: 'Заблаговременность', count: 1, total_count: 1, percent: 1 },
          { id: 'category', title: 'Категория отеля', count: 1, total_count: 1, percent: 1 },
        ],
      };

    case 'getHotelAverageDepthByDaysTable':
      return {
        rows: [
          { id: '1', title: '1–3 дня', count: 10, total_count: 10, avg: 21400, percent: 13 },
          { id: '4', title: '4–7 дней', count: 19, total_count: 19, avg: 19200, percent: 25 },
          { id: '8', title: '8–14 дней', count: 27, total_count: 27, avg: 18150, percent: 36 },
          { id: '15', title: 'Более 14 дней', count: 20, total_count: 20, avg: 17180, percent: 26 },
        ],
      };

    // --- Билеты на поезд (/report/train) ---
    case 'getTrainWidgetsDataByType':
      return {
        value: 0,
        data: {
          totalSpentRatedSum: 682440,
          servicesTicketedCount: 54,
          usersTravelledCount: 14,
          ticketedByClientHimselfCount: 76,
          averageOrderDepthCount: 11,
          returnPercent: 10.0,
        },
      };
    case 'getTrainDataExpenditureDynamics':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.trainSpend) };
    case 'getTrainServiceCountDynamicsChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.trainCount) };
    case 'getTrainAverageCostOfServiceChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.trainAvgCost) };
    case 'getTrainAverageOrderDeptChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.trainDepth) };
    case 'getTrainReturnPercentChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.trainReturnPct) };
    case 'getTrainTravelPolicyViolationChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.trainTPViolation) };
    case 'getTrainTicketedByClientHimselfChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.trainSelfPct) };
    case 'getTrainCO2FootprintChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.trainCO2) };

    case 'getTrainDataByCarClasses':
      return {
        rows: [
          { id: 'COUPE', title: 'Купе', category_id: '', category_type: '', count: 26, total_count: 29, sum: 312400, avg: 12015.38, value: 0 },
          { id: 'ECONOMY', title: 'Сапсан Эконом', category_id: '', category_type: '', count: 14, total_count: 16, sum: 162800, avg: 11628.57, value: 0 },
          { id: 'ECONOMYPLUS', title: 'Эконом+', category_id: '', category_type: '', count: 6, total_count: 7, sum: 78640, avg: 13106.67, value: 0 },
          { id: 'LUX', title: 'СВ', category_id: '', category_type: '', count: 5, total_count: 5, sum: 109400, avg: 21880, value: 0 },
          { id: 'RESERVED', title: 'Плацкарт', category_id: '', category_type: '', count: 3, total_count: 3, sum: 19200, avg: 6400, value: 0 },
          { id: 'total_row', title: 'Итого', category_id: '', category_type: '', count: 54, total_count: 60, sum: 682440, avg: 12637.78, value: 0 },
        ],
      };

    case 'getTrainTablesForChartsByClass':
      return {
        rows: [
          { id: 'COUPE', title: 'Купе', total_count: 29, return_count: 3, percent: 10, penalty: 2450, avg: 12015 },
          { id: 'ECONOMY', title: 'Сапсан Эконом', total_count: 16, return_count: 2, percent: 13, penalty: 1600, avg: 11629 },
          { id: 'ECONOMYPLUS', title: 'Эконом+', total_count: 7, return_count: 1, percent: 14, penalty: 800, avg: 13107 },
          { id: 'LUX', title: 'СВ', total_count: 5, return_count: 0, percent: 0, penalty: 0, avg: 21880 },
          { id: 'RESERVED', title: 'Плацкарт', total_count: 3, return_count: 0, percent: 0, penalty: 0, avg: 6400 },
          { id: 'total_row', title: 'Итого', total_count: 60, return_count: 6, percent: 10, penalty: 4850, avg: 12638 },
        ],
      };

    case 'getTrainDataByRoutes':
      return {
        rows: [
          { id: 'MOW-LED', title: 'Москва — Санкт-Петербург', category_id: '', category_type: '', count: 29, total_count: 32, sum: 384200, avg: 13248.28, value: 0 },
          { id: 'MOW-GOJ', title: 'Москва — Нижний Новгород', category_id: '', category_type: '', count: 12, total_count: 13, sum: 124640, avg: 10386.67, value: 0 },
          { id: 'MOW-KZN', title: 'Москва — Казань', category_id: '', category_type: '', count: 8, total_count: 9, sum: 118400, avg: 14800, value: 0 },
          { id: 'MOW-IAR', title: 'Москва — Ярославль', category_id: '', category_type: '', count: 5, total_count: 6, sum: 55200, avg: 11040, value: 0 },
          { id: 'total_row', title: 'Итого', category_id: '', category_type: '', count: 54, total_count: 60, sum: 682440, avg: 12637.78, value: 0 },
        ],
      };

    case 'getTrainTPViolationsTable':
      return {
        rows: [
          { id: 'finance', title: 'Финансовое', count: 1, total_count: 1, percent: 2 },
          { id: 'time', title: 'Заблаговременность', count: 1, total_count: 1, percent: 2 },
        ],
      };

    // --- Прочие услуги (/report/others) ---
    case 'getOthersWidgetsDataByType':
      return {
        value: 0,
        data: {
          totalSpentRatedSum: 392820.5,
          servicesTicketedCount: 42,
          usersTravelledCount: 13,
          ticketedByClientHimselfCount: 57,
          averageOrderDepthCount: 10,
          returnPercent: 6.67,
        },
      };

    case 'getOthersSumByServiceTypeTable':
      return {
        rows: [
          { id: '12,15,3', title: 'Трансфер', category_id: '', category_type: '', count: 18, total_count: 19, sum: 168420.5, avg: 9356.69, value: 0 },
          { id: '30', title: 'Услуга в аэропорту', category_id: '', category_type: '', count: 10, total_count: 11, sum: 118400, avg: 11840, value: 0 },
          { id: '5', title: 'Аэроэкспресс', category_id: '', category_type: '', count: 9, total_count: 9, sum: 14400, avg: 1600, value: 0 },
          { id: '7', title: 'Автобус', category_id: '', category_type: '', count: 5, total_count: 6, sum: 18600, avg: 3720, value: 0 },
          { id: '101,201,14,10', title: 'Прочее', category_id: '', category_type: '', count: 4, total_count: 4, sum: 73000, avg: 18250, value: 0 },
          { id: 'total_row', title: 'Итого', category_id: '', category_type: '', count: 46, total_count: 49, sum: 392820.5, avg: 8539.58, value: 0 },
        ],
      };

    // --- Структура расходов (/report/costCenter) ---
    case 'getCostCenterWidgetsDataByType':
      return {
        value: 0,
        data: {
          totalSpentRatedSum: 4872640.5,
          servicesTicketedCount: 284,
          usersTravelledCount: 19,
          ticketedByClientHimselfCount: 68,
          averageOrderDepthCount: 14,
          returnPercent: 8.45,
        },
      };

    case 'getCostCenterByCompanyTable':
      return {
        rows: [
          {
            id: String(DEMO_COMPANY_ID),
            title: DEMO_COMPANY.company_name,
            category_id: '',
            category_type: '',
            count: 284,
            total_count: 310,
            sum: 4872640.5,
            avg: 17157.18,
            value: 0,
          },
          {
            id: 'total_row',
            title: 'Итого',
            category_id: '',
            category_type: '',
            count: 284,
            total_count: 310,
            sum: 4872640.5,
            avg: 17157.18,
            value: 0,
          },
        ],
      };

    case 'getCostCenterByDepTable':
      return {
        rows: [
          { id: '1749', title: 'Отдел продаж', category_id: '', category_type: '', count: 112, total_count: 122, sum: 1948200, avg: 17394.64, value: 0 },
          { id: '1750', title: 'Разработка и IT', category_id: '', category_type: '', count: 81, total_count: 89, sum: 1384640, avg: 17094.32, value: 0 },
          { id: '1753', title: 'Руководство', category_id: '', category_type: '', count: 38, total_count: 41, sum: 786400, avg: 20694.74, value: 0 },
          { id: '1751', title: 'Маркетинг и PR', category_id: '', category_type: '', count: 33, total_count: 36, sum: 482900, avg: 14633.33, value: 0 },
          { id: '1752', title: 'Финансовый отдел', category_id: '', category_type: '', count: 20, total_count: 22, sum: 270500.5, avg: 13525.03, value: 0 },
          { id: 'total_row', title: 'Итого', category_id: '', category_type: '', count: 284, total_count: 310, sum: 4872640.5, avg: 17157.18, value: 0 },
        ],
      };

    case 'getCostCenterByPassengerTable':
      return {
        rows: [
          { id: '12395', title: 'Кузнецова Елена Сергеевна', category_id: '', category_type: '', count: 34, total_count: 37, sum: 642800, avg: 18905.88, value: 0 },
          { id: '12404', title: 'Лебедев Сергей Павлович', category_id: '', category_type: '', count: 31, total_count: 34, sum: 548200, avg: 17683.87, value: 0 },
          { id: '12401', title: 'Волков Андрей Дмитриевич', category_id: '', category_type: '', count: 28, total_count: 30, sum: 512400, avg: 18300, value: 0 },
          { id: '12328', title: 'Морозов Дмитрий Александрович', category_id: '', category_type: '', count: 22, total_count: 24, sum: 498600, avg: 22663.64, value: 0 },
          { id: '12405', title: 'Захаров Максим Иванович', category_id: '', category_type: '', count: 25, total_count: 27, sum: 418900, avg: 16756, value: 0 },
          { id: '12407', title: 'Васильев Илья Николаевич', category_id: '', category_type: '', count: 24, total_count: 26, sum: 396440, avg: 16518.33, value: 0 },
          { id: '12402', title: 'Орлова Мария Николаевна', category_id: '', category_type: '', count: 21, total_count: 23, sum: 318500, avg: 15166.67, value: 0 },
          { id: '12408', title: 'Павлов Роман Евгеньевич', category_id: '', category_type: '', count: 19, total_count: 21, sum: 294800, avg: 15515.79, value: 0 },
          { id: 'total_row', title: 'Итого', category_id: '', category_type: '', count: 284, total_count: 310, sum: 4872640.5, avg: 17157.18, value: 0 },
        ],
      };

    case 'getCostCenterAllAnalyticsTables':
      return {
        tables: [
          {
            id: 'cc_1',
            title: 'Центры затрат',
            rows: [
              { id: 'CZ-01', title: 'ЦЗ-01 Развитие бизнеса и продажи', category_id: '', category_type: '', count: 104, total_count: 114, sum: 1842600, avg: 17717.31, value: 0 },
              { id: 'CZ-02', title: 'ЦЗ-02 Внедрение и техподдержка клиентов', category_id: '', category_type: '', count: 78, total_count: 85, sum: 1326400, avg: 17005.13, value: 0 },
              { id: 'CZ-03', title: 'ЦЗ-03 Конференции и выставки', category_id: '', category_type: '', count: 44, total_count: 48, sum: 742840.5, avg: 16882.74, value: 0 },
              { id: 'CZ-04', title: 'ЦЗ-04 Административные командировки', category_id: '', category_type: '', count: 34, total_count: 37, sum: 584200, avg: 17182.35, value: 0 },
              { id: 'CZ-05', title: 'ЦЗ-05 Региональные филиалы', category_id: '', category_type: '', count: 24, total_count: 26, sum: 376600, avg: 15691.67, value: 0 },
              { id: 'total_row', title: 'Итого', category_id: '', category_type: '', count: 284, total_count: 310, sum: 4872640.5, avg: 17157.18, value: 0 },
            ],
          },
        ],
        rows: [
          { id: 'CZ-01', title: 'ЦЗ-01 Развитие бизнеса и продажи', category_id: '', category_type: '', count: 104, total_count: 114, sum: 1842600, avg: 17717.31, value: 0 },
          { id: 'CZ-02', title: 'ЦЗ-02 Внедрение и техподдержка клиентов', category_id: '', category_type: '', count: 78, total_count: 85, sum: 1326400, avg: 17005.13, value: 0 },
          { id: 'CZ-03', title: 'ЦЗ-03 Конференции и выставки', category_id: '', category_type: '', count: 44, total_count: 48, sum: 742840.5, avg: 16882.74, value: 0 },
          { id: 'CZ-04', title: 'ЦЗ-04 Административные командировки', category_id: '', category_type: '', count: 34, total_count: 37, sum: 584200, avg: 17182.35, value: 0 },
          { id: 'CZ-05', title: 'ЦЗ-05 Региональные филиалы', category_id: '', category_type: '', count: 24, total_count: 26, sum: 376600, avg: 15691.67, value: 0 },
          { id: 'total_row', title: 'Итого', category_id: '', category_type: '', count: 284, total_count: 310, sum: 4872640.5, avg: 17157.18, value: 0 },
        ],
      };

    case 'getContactPersonAverageOrderDepthChart':
      return { rows: buildMonthlySeries(params, SERIES_PATTERNS.commonDepth) };

    case 'getContactPersonTablesData':
      return {
        rows: [
          { id: '11730', title: 'Смирнова Екатерина Игоревна', count: 64, total_count: 68, return_count: 4, return_percent: 6, penalty: 6200, avg: 18503, averageOrderDepthCount: 16, returnPercent: 6.25 },
          { id: '15154', title: 'Соколов Алексей Викторович', count: 44, total_count: 50, return_count: 4, return_percent: 9, penalty: 5400, avg: 20282, averageOrderDepthCount: 15, returnPercent: 9.09 },
          { id: '11731', title: 'Петрова Анастасия Андреевна', count: 42, total_count: 46, return_count: 3, return_percent: 7, penalty: 4100, avg: 17110, averageOrderDepthCount: 14, returnPercent: 7.14 },
          { id: '11732', title: 'Козлова Дарья Максимовна', count: 32, total_count: 35, return_count: 3, return_percent: 9, penalty: 3800, avg: 16400, averageOrderDepthCount: 13, returnPercent: 9.38 },
          { id: '11819', title: 'Новикова Татьяна Владимировна', count: 26, total_count: 28, return_count: 2, return_percent: 8, penalty: 2450, avg: 18035, averageOrderDepthCount: 14, returnPercent: 7.69 },
          { id: 'total_row', title: 'Итого', count: 284, total_count: 310, return_count: 24, return_percent: 8, penalty: 30650, avg: 17157, averageOrderDepthCount: 14, returnPercent: 8.45 },
        ],
      };

    // --- Пользователи (/report/contactPerson) ---
    case 'getContactPersonList':
      return {
        users: DEMO_USERS.map((u) => ({
          user_id: u.user_id,
          user_first_name: u.user_first_name,
          user_middle_name: u.user_middle_name,
          user_last_name: u.user_last_name,
          user_birthdate: u.user_birthdate,
          company_id: DEMO_COMPANY_ID,
          company_name: DEMO_COMPANY.company_name,
          department_id: u.department_id,
          department_name: u.department_name,
        })),
      };

    case 'getContactPersonByRolesTable':
      return {
        rows: [
          { id: 'MainCoordinatorPlus', title: 'Гл. Координатор +', count: 108, total_count: 118, activePercent: 100, countUniqUsers: 2, countUniqActive: 2, adoptionRate: 84 },
          { id: 'MainCoordinator', title: 'Гл. Координатор', count: 74, total_count: 81, activePercent: 100, countUniqUsers: 2, countUniqActive: 2, adoptionRate: 78 },
          { id: 'Coordinator', title: 'Координатор', count: 58, total_count: 63, activePercent: 100, countUniqUsers: 3, countUniqActive: 3, adoptionRate: 72 },
          { id: 'Employee', title: 'Сотрудник', count: 44, total_count: 48, activePercent: 71, countUniqUsers: 17, countUniqActive: 12, adoptionRate: 54 },
        ],
      };

    case 'getContactPersonIssuedServicesTable':
      return {
        rows: [
          { id: '11730', title: 'Смирнова Екатерина Игоревна', total_count: 68, count: 64, sum: 1184200, adoptionRate: 86 },
          { id: '15154', title: 'Соколов Алексей Викторович', total_count: 50, count: 44, sum: 892400, adoptionRate: 82 },
          { id: '11731', title: 'Петрова Анастасия Андреевна', total_count: 46, count: 42, sum: 718600, adoptionRate: 79 },
          { id: '11732', title: 'Козлова Дарья Максимовна', total_count: 35, count: 32, sum: 524800, adoptionRate: 76 },
          { id: '11819', title: 'Новикова Татьяна Владимировна', total_count: 28, count: 26, sum: 468900, adoptionRate: 74 },
          { id: '11822', title: 'Фёдорова Ксения Олеговна', total_count: 22, count: 20, sum: 348240.5, adoptionRate: 71 },
          { id: '11833', title: 'Белова Ирина Сергеевна', total_count: 13, count: 12, sum: 264100, adoptionRate: 68 },
          { id: '12404', title: 'Лебедев Сергей Павлович', total_count: 24, count: 22, sum: 248600, adoptionRate: 59 },
          { id: '12407', title: 'Васильев Илья Николаевич', total_count: 24, count: 22, sum: 222800, adoptionRate: 52 },
          { id: 'total_row', title: 'Итого', total_count: 310, count: 284, sum: 4872640.5, adoptionRate: 68 },
        ],
      };

    default:
      return null;
  }
}

// Финансовый отчёт по движению средств (payment/json :: report)
// В Trivio: type === 1 → пополнение (deposits), type === 2 → списание (sales)
export const DEMO_FINANCE_REPORT = {
  inBalance: 1620450.0,
  outBalance: 1845320.5,
  records: [
    { date: '2026-12-26 11:25:10', description: 'Оплата услуг по поездке № 99388 (Авиа + Отель, Екатеринбург)', amount: 74170.0, type: 2 },
    { date: '2026-12-22 16:40:00', description: 'Пополнение авансового счёта по договору № 2025/04-1847 (п/п № 814)', amount: 500000.0, type: 1 },
    { date: '2026-12-21 10:15:30', description: 'Оплата услуг по поездке № 99341 (Авиа + Отель + Аэроэкспресс, Казань)', amount: 40400.0, type: 2 },
    { date: '2026-12-16 14:10:05', description: 'Оплата услуг по поездке № 99295 (Авиа + Бизнес-зал + Отель, Сочи)', amount: 140400.0, type: 2 },
    { date: '2026-12-12 09:30:18', description: 'Возврат по билету № 5552184901244 (поездка № 99180)', amount: 18920.5, type: 1 },
    { date: '2026-12-09 09:55:42', description: 'Оплата услуг по поездке № 99210 (Авиа + Отель, Новосибирск)', amount: 79200.0, type: 2 },
    { date: '2026-12-02 16:38:00', description: 'Оплата услуг по поездке № 99144 (ЖД Сапсан + Отель, Санкт-Петербург)', amount: 57100.0, type: 2 },
    { date: '2026-11-28 12:00:00', description: 'Пополнение авансового счёта по договору № 2025/04-1847 (п/п № 762)', amount: 350000.0, type: 1 },
    { date: '2026-11-24 13:20:11', description: 'Оплата услуг по поездке № 99062 (ЖД Ласточка + Отель, Нижний Новгород)', amount: 24250.0, type: 2 },
    { date: '2026-11-18 11:06:45', description: 'Оплата услуг по поездке № 98975 (Авиа + Отель, Минск)', amount: 65800.0, type: 2 },
  ],
};

// Счета на оплату (/finance/finances?action=invoices)
export const DEMO_INVOICES_DOCS = [
  {
    invoices_docs_id: 9100,
    invoices_doc_uid: 'INV-2026-1201',
    invoices_doc_type: 'pdf',
    invoices_doc_name: 'Счёт на оплату № 1847/12-01 от 01.12.2026',
    invoices_doc_date: '2026-12-01 09:30:00',
    invoices_doc_due_date: '2026-12-10 23:59:59',
    invoices_doc_sum: 142800,
    invoices_doc_paid: 0,
    status_name: 'paidTimeout',
  },
  {
    invoices_docs_id: 9101,
    invoices_doc_uid: 'INV-2026-1224',
    invoices_doc_type: 'pdf',
    invoices_doc_name: 'Счёт на оплату № 1847/12-04 от 24.12.2026',
    invoices_doc_date: '2026-12-24 10:15:00',
    invoices_doc_due_date: '2026-12-31 23:59:59',
    invoices_doc_sum: 285400,
    invoices_doc_paid: 0,
    status_name: 'unpaid',
  },
  {
    invoices_docs_id: 91011,
    invoices_doc_uid: 'INV-2026-1224',
    invoices_doc_type: 'xlsx',
    invoices_doc_name: 'Счёт на оплату № 1847/12-04 от 24.12.2026',
    invoices_doc_date: '2026-12-24 10:15:00',
    invoices_doc_due_date: '2026-12-31 23:59:59',
    invoices_doc_sum: 285400,
    invoices_doc_paid: 0,
    status_name: 'unpaid',
  },
  {
    invoices_docs_id: 9102,
    invoices_doc_uid: 'INV-2026-1215',
    invoices_doc_type: 'pdf',
    invoices_doc_name: 'Счёт на оплату № 1847/12-03 от 15.12.2026',
    invoices_doc_date: '2026-12-15 11:30:00',
    invoices_doc_due_date: '2026-12-22 23:59:59',
    invoices_doc_sum: 500000,
    invoices_doc_paid: 500000,
    status_name: 'paid',
  },
  {
    invoices_docs_id: 9103,
    invoices_doc_uid: 'INV-2026-1126',
    invoices_doc_type: 'pdf',
    invoices_doc_name: 'Счёт на оплату № 1847/11-02 от 26.11.2026',
    invoices_doc_date: '2026-11-26 09:45:00',
    invoices_doc_due_date: '2026-12-03 23:59:59',
    invoices_doc_sum: 350000,
    invoices_doc_paid: 350000,
    status_name: 'paid',
  },
  {
    invoices_docs_id: 9104,
    invoices_doc_uid: 'INV-2026-1108',
    invoices_doc_type: 'pdf',
    invoices_doc_name: 'Счёт на оплату № 1847/11-01 от 08.11.2026',
    invoices_doc_date: '2026-11-08 14:20:00',
    invoices_doc_due_date: '2026-11-15 23:59:59',
    invoices_doc_sum: 420000,
    invoices_doc_paid: 420000,
    status_name: 'paid',
  },
];

// Тарифы Аэроэкспресс (для getWwwMenu / getItemMenu, т.к. SOAP на стенде недоступен)
export const DEMO_AEROEXPRESS_MENU = [
  {
    id: 101,
    menuId: 101,
    scheduleId: 0,
    name: 'Стандарт — в одну сторону',
    title: 'Стандарт — в одну сторону',
    description: 'Разовая поездка в вагоне стандартного класса в любой аэропорт Москвы (Шереметьево, Домодедово, Внуково). Действует 30 дней с выбранной даты.',
    price: 650,
    fee: 0,
    currency: 'RUB',
    ticketType: 'standard',
    className: 'Стандарт',
    direction: 'one_way',
    validDays: 30,
    refundable: false,
    conditions: 'Билет действителен на любую поездку в течение 30 дней с даты, указанной при оформлении. Возврат и обмен билета на Аэроэкспресс не предусмотрены.',
    travelPolicy: {},
  },
  {
    id: 102,
    menuId: 102,
    scheduleId: 0,
    name: 'Стандарт — туда и обратно',
    title: 'Стандарт — туда и обратно',
    description: 'Две поездки в вагоне стандартного класса (аэропорт ↔ город) в течение 30 дней.',
    price: 1200,
    fee: 0,
    currency: 'RUB',
    ticketType: 'standard_roundtrip',
    className: 'Стандарт',
    direction: 'round_trip',
    validDays: 30,
    refundable: false,
    conditions: 'Две поездки в течение 30 дней с даты оформления. Возврат и обмен не предусмотрены.',
    travelPolicy: {},
  },
  {
    id: 103,
    menuId: 103,
    scheduleId: 0,
    name: 'Бизнес — в одну сторону',
    title: 'Бизнес — в одну сторону',
    description: 'Поездка в вагоне бизнес-класса с фиксированным местом и повышенным комфортом.',
    price: 1400,
    fee: 0,
    currency: 'RUB',
    ticketType: 'business',
    className: 'Бизнес',
    direction: 'one_way',
    validDays: 30,
    refundable: false,
    conditions: 'Фиксированное место в вагоне бизнес-класса. Возврат и обмен не предусмотрены.',
    travelPolicy: {},
  },
];

// Закрывающие документы (/finance/finances?action=acts)
export const DEMO_ACCOUNTING_DOCS = [
  {
    accounting_docs_id: 8101,
    accounting_doc_uid: 'UPD-2026-11-1',
    accounting_doc_type: 'pdf',
    accounting_doc_name: 'УПД № 4812 от 30.11.2026 (Авиабилеты и Ж/Д)',
    accounting_doc_created_at: '2026-12-05 12:00:00',
    accounting_doc_handle: 1,
  },
  {
    accounting_docs_id: 8102,
    accounting_doc_uid: 'UPD-2026-11-2',
    accounting_doc_type: 'pdf',
    accounting_doc_name: 'Акт выполненных работ № 4813 от 30.11.2026 (Проживание и трансферы)',
    accounting_doc_created_at: '2026-12-05 12:00:00',
    accounting_doc_handle: 1,
  },
  {
    accounting_docs_id: 8103,
    accounting_doc_uid: 'UPD-2026-11-3',
    accounting_doc_type: 'zip',
    accounting_doc_name: 'Пакет закрывающих документов за ноябрь 2026',
    accounting_doc_created_at: '2026-12-05 12:00:00',
    accounting_doc_handle: 1,
  },
  {
    accounting_docs_id: 8104,
    accounting_doc_uid: 'UPD-2026-10-1',
    accounting_doc_type: 'pdf',
    accounting_doc_name: 'УПД № 4390 от 31.10.2026 (Авиабилеты, Ж/Д, Проживание)',
    accounting_doc_created_at: '2026-11-06 15:10:00',
    accounting_doc_handle: 1,
  },
  {
    accounting_docs_id: 8105,
    accounting_doc_uid: 'UPD-2026-10-2',
    accounting_doc_type: 'zip',
    accounting_doc_name: 'Пакет закрывающих документов за октябрь 2026',
    accounting_doc_created_at: '2026-11-06 15:10:00',
    accounting_doc_handle: 1,
  },
];

// Трекер поездок на Рабочем столе (desktop/json :: getAllFutureTripCities)
const trackerUser = (u) => ({
  userId: u.user_id,
  user_id: u.user_id,
  firstName: u.user_first_name,
  lastName: u.user_last_name,
  middleName: u.user_middle_name,
  userFirstName: u.user_first_name,
  userLastName: u.user_last_name,
  userMiddleName: u.user_middle_name,
  passengerFirstName: u.user_first_name,
  passengerLastName: u.user_last_name,
  passengerMiddleName: u.user_middle_name,
  user_first_name: u.user_first_name,
  user_last_name: u.user_last_name,
  user_middle_name: u.user_middle_name,
  userSex: u.user_sex,
  user_sex: u.user_sex,
});

export const DEMO_TRACKER_CITIES = [
  {
    order_id: 98079,
    cities: [
      { place_id: 1205, name: 'Казань', lat: 55.796127, lng: 49.106414, country_code: 'RU', location: 'Россия, Татарстан' },
    ],
    passengers: [
      trackerUser(DEMO_USERS_BY_ID.get(12405)),
      trackerUser(DEMO_USERS_BY_ID.get(12406)),
    ],
  },
  {
    order_id: 98314,
    cities: [
      { place_id: 1969, name: 'Екатеринбург', lat: 56.838011, lng: 60.597474, country_code: 'RU', location: 'Россия, Свердловская обл.' },
    ],
    passengers: [
      trackerUser(DEMO_USERS_BY_ID.get(12401)),
      trackerUser(DEMO_USERS_BY_ID.get(12407)),
    ],
  },
  {
    order_id: 98297,
    cities: [
      { place_id: 2180, name: 'Санкт-Петербург', lat: 59.93428, lng: 30.335099, country_code: 'RU', location: 'Россия' },
    ],
    passengers: [
      trackerUser(DEMO_USERS_BY_ID.get(12395)),
    ],
  },
  {
    order_id: 98490,
    cities: [
      { place_id: 1504, name: 'Новосибирск', lat: 55.008353, lng: 82.935733, country_code: 'RU', location: 'Россия, Новосибирская обл.' },
    ],
    passengers: [
      trackerUser(DEMO_USERS_BY_ID.get(12408)),
    ],
  },
];

// Актуальные поездки на Рабочем столе (desktop/json :: getFutureTrips)
export const DEMO_FUTURE_TRIPS = {
  myTrips: [],
  responsibleTrips: [
    {
      order_id: 98079,
      order_company_name: DEMO_COMPANY.company_name,
      can_open_order: true,
      trip_status: 2,
      trip_start_date: '2026-12-28 09:10:00',
      trip_end_date: '2026-12-30 18:30:00',
      cities: 'Казань',
      trip_name: 'Подписание годового контракта (Казань)',
      trip_service_types: [{ type: 1 }, { type: 2 }, { type: 5 }],
      passengers: [
        { userId: 12405, passengerFirstName: 'Максим', passengerLastName: 'Захаров', passengerMiddleName: 'Иванович', userSex: 'M', email: 'm.zakharov@vectortech.ru' },
      ],
    },
    {
      order_id: 98297,
      order_company_name: DEMO_COMPANY.company_name,
      can_open_order: true,
      trip_status: 1,
      trip_start_date: '2027-01-12 07:00:00',
      trip_end_date: '2027-01-15 19:00:00',
      cities: 'Санкт-Петербург',
      trip_name: 'Переговоры с ключевым клиентом (СПб)',
      trip_service_types: [{ type: 4 }, { type: 2 }],
      passengers: [
        { userId: 12395, passengerFirstName: 'Елена', passengerLastName: 'Кузнецова', passengerMiddleName: 'Сергеевна', userSex: 'F', email: 'e.kuznetsova@vectortech.ru' },
      ],
    },
  ],
  managerTrips: [
    {
      order_id: 98079,
      order_company_name: DEMO_COMPANY.company_name,
      can_open_order: true,
      trip_status: 2,
      trip_start_date: '2026-12-28 09:10:00',
      trip_end_date: '2026-12-30 18:30:00',
      cities: 'Казань',
      trip_name: 'Подписание годового контракта (Казань)',
      trip_service_types: [{ type: 1 }, { type: 2 }, { type: 5 }],
      passengers: [
        { userId: 12405, passengerFirstName: 'Максим', passengerLastName: 'Захаров', passengerMiddleName: 'Иванович', userSex: 'M', email: 'm.zakharov@vectortech.ru' },
      ],
    },
    {
      order_id: 98297,
      order_company_name: DEMO_COMPANY.company_name,
      can_open_order: true,
      trip_status: 1,
      trip_start_date: '2027-01-12 07:00:00',
      trip_end_date: '2027-01-15 19:00:00',
      cities: 'Санкт-Петербург',
      trip_name: 'Переговоры с ключевым клиентом (СПб)',
      trip_service_types: [{ type: 4 }, { type: 2 }],
      passengers: [
        { userId: 12395, passengerFirstName: 'Елена', passengerLastName: 'Кузнецова', passengerMiddleName: 'Сергеевна', userSex: 'F', email: 'e.kuznetsova@vectortech.ru' },
      ],
    },
    {
      order_id: 98314,
      order_company_name: DEMO_COMPANY.company_name,
      can_open_order: true,
      trip_status: 2,
      trip_start_date: '2027-01-14 08:25:00',
      trip_end_date: '2027-01-16 18:00:00',
      cities: 'Екатеринбург',
      trip_name: 'Запуск пилота и аудит инфраструктуры',
      trip_service_types: [{ type: 1 }, { type: 2 }, { type: 3 }],
      passengers: [
        { userId: 12401, passengerFirstName: 'Андрей', passengerLastName: 'Волков', passengerMiddleName: 'Дмитриевич', userSex: 'M', email: 'a.volkov@vectortech.ru' },
      ],
    },
    {
      order_id: 98490,
      order_company_name: DEMO_COMPANY.company_name,
      can_open_order: true,
      trip_status: 2,
      trip_start_date: '2027-01-19 10:15:00',
      trip_end_date: '2027-01-22 17:40:00',
      cities: 'Новосибирск, Томск',
      trip_name: 'Внедрение кластера у регионального заказчика',
      trip_service_types: [{ type: 1 }, { type: 2 }],
      passengers: [
        { userId: 12408, passengerFirstName: 'Роман', passengerLastName: 'Павлов', passengerMiddleName: 'Евгеньевич', userSex: 'M', email: 'r.pavlov@vectortech.ru' },
      ],
    },
  ],
};

// Лояльность / Бонусы
export const DEMO_LOYALTY = {
  currentBalance: 42850,
  totalPointsAccrued: 128400,
  totalPointsTransferredToColleagues: 64200,
  totalPointsAnnulatedByExpirationDate: 2450,
  dailyOperations: [
    {
      date: '2026-12-24',
      totalCredits: 0,
      totalDebits: 4820,
      operations: [
        {
          time: '15:42',
          name: 'Начисление на корпоративный счёт',
          description: 'Заказ № 99388 · Авиабилет Москва — Екатеринбург',
          credit: null,
          debit: 2940,
          relatedServiceId: 109388,
          relatedOrderId: 99388,
        },
        {
          time: '15:45',
          name: 'Начисление на корпоративный счёт',
          description: 'Заказ № 99388 · Отель Hyatt Regency Ekaterinburg',
          credit: null,
          debit: 1880,
          relatedServiceId: 109389,
          relatedOrderId: 99388,
        },
      ],
    },
    {
      date: '2026-12-16',
      totalCredits: 5000,
      totalDebits: 6150,
      operations: [
        {
          time: '14:15',
          name: 'Начисление на корпоративный счёт',
          description: 'Заказ № 99295 · Авиабилет Москва — Сочи',
          credit: null,
          debit: 6150,
          relatedServiceId: 109295,
          relatedOrderId: 99295,
        },
        {
          time: '11:20',
          name: 'Перевод сотруднику',
          description: 'Перевод баллов: Кузнецова Елена Сергеевна',
          credit: 5000,
          debit: null,
          relatedServiceId: null,
          relatedOrderId: null,
        },
      ],
    },
    {
      date: '2026-12-09',
      totalCredits: 0,
      totalDebits: 3960,
      operations: [
        {
          time: '10:02',
          name: 'Начисление на корпоративный счёт',
          description: 'Заказ № 99210 · Авиабилет Москва — Новосибирск',
          credit: null,
          debit: 3960,
          relatedServiceId: 109210,
          relatedOrderId: 99210,
        },
      ],
    },
  ],
};

// Маппинг замены тестовых строк в любых pass-through ответах (например getOrder)
export const TEXT_REPLACEMENTS = [
  ['Общество с ограниченной ответственностью «Асгард»', DEMO_COMPANY.company_fullname],
  ['ООО «Асгард»', DEMO_COMPANY.company_name],
  ['Асгард', DEMO_COMPANY.company_name],
  ['Иггдрасиль', DEMO_COMPANY.company_parent_name],
  ['балбесы', 'Отдел продаж'],
  ['Всеотец Один Хроносович', 'Захаров Максим Иванович'],
  ['Vseotets Odin Khronosovich', 'Zakharov Maksim Ivanovich'],
  ['Vseotets Odin', 'Zakharov Maksim'],
  ['Vseotets', 'Zakharov'],
  ['Khronosovich', 'Ivanovich'],
  ['Odin', 'Maksim'],
  ['Всеотец Один', 'Захаров Максим'],
  ['Всеотец О. Х.', 'Захаров М. И.'],
  ['Всеотец', 'Захаров'],
  ['Хроносович', 'Иванович'],
  ['Громовержец Тор Одинович', 'Волков Андрей Дмитриевич'],
  ['Gromoverzhets Tor Odinovich', 'Volkov Andrey Dmitrievich'],
  ['Gromoverzhets Tor', 'Volkov Andrey'],
  ['Gromoverzhets', 'Volkov'],
  ['Odinovich', 'Dmitrievich'],
  ['Громовержец Тор', 'Волков Андрей'],
  ['Громовержец Т. О.', 'Волков А. Д.'],
  ['Громовержец', 'Волков'],
  ['Одинович', 'Дмитриевич'],
  ['Страж Хеймдаль Тигравич', 'Козлова Дарья Максимовна'],
  ['Страж', 'Козлова'],
  ['Хеймдаль', 'Дарья'],
  ['Тигравич', 'Максимовна'],
  ['Ледоборн Атрей Игнатович', 'Морозов Дмитрий Александрович'],
  ['Ледоборн', 'Морозов'],
  ['Атрей', 'Дмитрий'],
  ['Игнатович', 'Александрович'],
  ['Дворецков Егор Анатольевич', 'Соколов Алексей Викторович'],
  ['Дворецков Егор', 'Соколов Алексей'],
  ['Дворецков', 'Соколов'],
  ['Анатольевич', 'Викторович'],
  ['a.ivanov@ix-way.dev', 'a.sokolov@vectortech.ru'],
  ['ix-way.dev', 'vectortech.ru'],
  ['Организация_1', 'ООО «Вектор Технологий»'],
  ['Организация_2', 'ООО «Альтаир Групп»'],
  ['Организация_3', 'АО «СеверТех»'],
  ['оплата_транспорта_1', 'Безналичная оплата через Trivio'],
  ['оплата_транспорта_2', 'Корпоративная карта'],
  ['оплата_транспорта_3', 'Наличные'],
  ['оплата_проживания_1', 'Безналичная оплата через Trivio'],
  ['оплата_проживания_2', 'Корпоративная карта'],
  ['оплата_проживания_3', 'Наличные'],
  ['причина_1', 'Участие в отраслевой конференции'],
  ['причина_2', 'Запуск проекта на площадке клиента'],
  ['причина_3', 'Срочные переговоры с партнёрами'],
  ['Стрепсилс', 'Стандартный номер с завтраком'],
  ['блокнот', 'Корпоративные продажи (РФ)'],
  ['привет', 'Внедрение ERP-платформы'],
  ['₽, undefined', '₽, Российский рубль'],
  ['Петрова Сиф', 'Новикова Татьяна Владимировна'],
  ['Волков Браги', 'Фёдорова Ксения Олеговна'],
  ['Сумка Одина', 'АО «Альфа-Банк»'],
  ['Прихожу сюда work-ать', 'Головной офис (Москва-Сити)'],
  ['Древо Иггдрасиль, первая ветвь', DEMO_COMPANY.company_address],
  ['ладно согласование, но сюда то ты зачем...', 'Центр затрат'],
  ['ладно согласование, но сюда то ты зачем', 'Центр затрат'],
  ['Центр затрат пришел?', 'Проект / Центр затрат'],
  ['ты че забыл тут?', 'Стандартное согласование'],
  ['Lastname Name', 'Служба поддержки'],
  ['уезжаю в Комарово', 'Дополнительный день отдыха'],
  ['надо больше золота', 'Оплата в двойном размере'],
];
