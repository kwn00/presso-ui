export type Locale = 'en' | 'ko';
export const words = {
  en: { on: 'On', off: 'Off', less: 'Decrease', more: 'Increase', prevMonth: 'Previous month', nextMonth: 'Next month', confirm: 'Press again to confirm', close: 'Close' },
  ko: { on: '켬', off: '끔', less: '줄이기', more: '늘리기', prevMonth: '이전 달', nextMonth: '다음 달', confirm: '한 번 더 누르면 실행돼요', close: '닫기' },
} satisfies Record<Locale, Record<string, string>>;
