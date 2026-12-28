export interface CurrencyInfo {
  code: string;
  name: string;
  decimals: number;
  locale: string;
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: "USD", name: "US Dollar", decimals: 2, locale: "en-US" },
  { code: "CAD", name: "Canadian Dollar", decimals: 2, locale: "en-CA" },
  { code: "GBP", name: "British Pound", decimals: 2, locale: "en-GB" },
  { code: "EUR", name: "Euro", decimals: 2, locale: "de-DE" },
  { code: "AUD", name: "Australian Dollar", decimals: 2, locale: "en-AU" },
  { code: "AED", name: "UAE Dirham", decimals: 2, locale: "en-AE" },
  { code: "JPY", name: "Japanese Yen", decimals: 0, locale: "ja-JP" },
  { code: "CHF", name: "Swiss Franc", decimals: 2, locale: "de-CH" },
  { code: "INR", name: "Indian Rupee", decimals: 2, locale: "en-IN" },
  { code: "NZD", name: "New Zealand Dollar", decimals: 2, locale: "en-NZ" },
  { code: "SGD", name: "Singapore Dollar", decimals: 2, locale: "en-SG" },
  { code: "HKD", name: "Hong Kong Dollar", decimals: 2, locale: "zh-HK" },
  { code: "SEK", name: "Swedish Krona", decimals: 2, locale: "sv-SE" },
  { code: "NOK", name: "Norwegian Krone", decimals: 2, locale: "nb-NO" },
  { code: "DKK", name: "Danish Krone", decimals: 2, locale: "da-DK" },
  { code: "ZAR", name: "South African Rand", decimals: 2, locale: "en-ZA" },
  { code: "MXN", name: "Mexican Peso", decimals: 2, locale: "es-MX" },
  { code: "BRL", name: "Brazilian Real", decimals: 2, locale: "pt-BR" },
  { code: "KRW", name: "South Korean Won", decimals: 0, locale: "ko-KR" },
  { code: "CNY", name: "Chinese Yuan", decimals: 2, locale: "zh-CN" },
  { code: "PLN", name: "Polish Zloty", decimals: 2, locale: "pl-PL" },
  { code: "TRY", name: "Turkish Lira", decimals: 2, locale: "tr-TR" },
  { code: "BHD", name: "Bahraini Dinar", decimals: 3, locale: "en-BH" },
  { code: "KWD", name: "Kuwaiti Dinar", decimals: 3, locale: "en-KW" },
];

const CURRENCY_MAP = new Map(CURRENCIES.map((item) => [item.code, item]));

export function getCurrency(code: string): CurrencyInfo {
  return CURRENCY_MAP.get(code) ?? CURRENCIES[0];
}

export function currencyDecimals(code: string): number {
  return getCurrency(code).decimals;
}

export function minorFactor(code: string): bigint {
  const decimals = currencyDecimals(code);
  return 10n ** BigInt(decimals);
}
