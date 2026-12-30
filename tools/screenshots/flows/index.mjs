import { CORE_FLOWS } from './core.mjs';
import { SERVICE_FLOWS } from './services.mjs';
import { ADMIN_FLOWS } from './admin.mjs';
import { TRAVEL_POLICY_FLOWS } from './travel-policy.mjs';
import { VACATION_FLOWS } from './vacation.mjs';

export const FLOWS = [
  ...CORE_FLOWS,
  ...SERVICE_FLOWS,
  ...ADMIN_FLOWS,
  ...TRAVEL_POLICY_FLOWS,
  ...VACATION_FLOWS,
];

// Единственные 12 артикулов Wiki Trivio, которые физически находятся ВНЕ веб-интерфейса Trivio
export const UNAVAILABLE_ARTICLES = {
  'home-01': 'Обложка главной страницы вики (не скриншот платформы)',
  'wiki-01': 'Обложка главной страницы вики (дубль home-01)',
  'login-01': 'Письмо на email со ссылкой регистрации (вне веб-платформы)',
  'flights-06': 'Выбор места и доп. услуг авиа (доступно только в процессе реальной оплаты/бронирования)',
  'flights-08': 'PDF-документ подтверждения бронирования (вне веб-интерфейса)',
  'taxi-04': 'Скриншот мобильного приложения Яндекс Go (вне веб-платформы)',
  'telegram-bot-02': 'Диалог с ботом внутри приложения Telegram (вне веб-платформы)',
  'telegram-bot-03': 'Согласование поездки внутри приложения Telegram (вне веб-платформы)',
  'telegram-bot-04': 'Результат согласования внутри приложения Telegram (вне веб-платформы)',
  'telegram-bot-05': 'Отказ в согласовании внутри приложения Telegram (вне веб-платформы)',
  'telegram-bot-06': 'Уведомления о поездке внутри приложения Telegram (вне веб-платформы)',
  'vacation-mode-08': 'Внешний 3DS-шлюз СберБанка при привязке карты (вне веб-платформы)',
};
