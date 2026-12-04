// Реквизиты оператора для юридических документов и подвала сайта.
// Перед публикацией заполните реальными данными владельца: политика обработки
// персональных данных должна идентифицировать оператора (ст. 18.1 152-ФЗ).
// Пустые поля не выводятся на страницах, заполненные — появляются автоматически.
export const operator = {
  name: 'Название компании',
  inn: '',
  ogrn: '',
  address: '',
  city: 'Санкт-Петербург',
  email: 'info@example.com',
};

export const legalUpdatedAt = '13 ноября 2026 года';
export const legalUpdatedAtIso = '2026-11-13';

export const copyrightYear = 2026;

export const legalLinks = [
  { href: '/privacy', label: 'Политика обработки персональных данных' },
  { href: '/terms', label: 'Пользовательское соглашение' },
  { href: '/cookies', label: 'Политика использования cookie' },
] as const;
