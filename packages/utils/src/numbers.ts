/** What is typed into a number field: digits with one point or comma. Null for anything else. */
export const typedNumber = (text: string): { text: string; value: number | null } | null => {
  const clean = text.replace(",", ".");
  if (!/^\d*\.?\d*$/.test(clean)) return null;
  return { text: clean, value: clean === "" || clean === "." ? null : Number(clean) };
};
/** At least two decimals, so prices line up, and more only when the number has them. */
export const withCents = (value: number) =>
  Math.round(value * 100) / 100 === value ? value.toFixed(2) : String(value);
