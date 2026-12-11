// Formato de presentación. Locale fijo para que servidor y cliente rendericen igual
// (un Intl con locale del navegador provoca errores de hidratación).

const LOCALE = 'es-CL';

export const formatMoney = (amount: number, currency: string): string =>
  new Intl.NumberFormat(LOCALE, { style: 'currency', currency, maximumFractionDigits: currency === 'CLP' ? 0 : 2 }).format(
    amount
  );

export const formatDate = (iso: string): string =>
  new Intl.DateTimeFormat(LOCALE, { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));

export const formatNumber = (value: number, fractionDigits = 0): string =>
  new Intl.NumberFormat(LOCALE, { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }).format(value);
