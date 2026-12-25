export interface NumberLook {
  locale: string | undefined;
  /** As many decimals at least, so that they line up. More only when the number has them. */
  decimals: number;
}
// Digits people can also type.
const LATIN = { numberingSystem: "latn" } as const;
const made = new Map<string, Intl.NumberFormat>();
/** Making one is slow, and a sheet needs the same few for every cell. */
const formatOf = (locale: string | undefined, options: Intl.NumberFormatOptions) => {
  const key = JSON.stringify([locale, options]);
  const format = made.get(key) ?? new Intl.NumberFormat(locale, { ...LATIN, ...options });
  made.set(key, format);
  return format;
};
const MOST = 6;

/** How it reads at rest: "1,200.50". */
export const toShown = (value: number, { locale, decimals }: NumberLook) =>
  formatOf(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: Math.max(MOST, decimals),
  }).format(value);
/** What there is to change: "1200.5". */
export const toTyped = (value: number, locale: string | undefined) =>
  formatOf(locale, { useGrouping: false, maximumFractionDigits: 10 }).format(value);
export const decimalMark = (locale: string | undefined) =>
  formatOf(locale, {}).format(0.5).includes(",") ? "," : ".";

/** The sign of a currency, on which side it stands there, and its usual decimals. */
export const currencyLook = (currency: string, locale: string | undefined) => {
  const format = formatOf(locale, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
  });
  const parts = format.formatToParts(1).map(({ type }) => type);
  return {
    sign: format.formatToParts(1).find(({ type }) => type === "currency")?.value ?? currency,
    first: parts.indexOf("currency") < parts.indexOf("integer"),
    decimals: format.resolvedOptions().maximumFractionDigits ?? 2,
  };
};
