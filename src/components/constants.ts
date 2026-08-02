export const CURRENCIES = [
  { code: 'EUR', symbol: '€' },
  { code: 'USD', symbol: '$' },
  { code: 'GBP', symbol: '£' },
  { code: 'NOK', symbol: 'kr' },
  { code: 'SEK', symbol: 'kr' },
  { code: 'DKK', symbol: 'kr' },
  { code: 'CHF', symbol: 'Fr' },
  { code: 'PLN', symbol: 'zł' },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]['code'];
