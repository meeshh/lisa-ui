/** What is typed into a number field: digits with one point or comma. Null for anything else. */
export const typedNumber = (text: string): { text: string; value: number | null } | null => {
  const clean = text.replace(",", ".");
  if (!/^\d*\.?\d*$/.test(clean)) return null;
  return { text: clean, value: clean === "" || clean === "." ? null : Number(clean) };
};
/** At least two decimals, so prices line up, and more only when the number has them. */
export const withCents = (value: number) =>
  Math.round(value * 100) / 100 === value ? value.toFixed(2) : String(value);

type Separator = "." | ",";
/** Which of the two a text uses for decimals, where it can be told; else that of the reader. */
const decimalOf = (digits: string, usual: Separator): Separator | null => {
  const dot = digits.lastIndexOf(".");
  const comma = digits.lastIndexOf(",");
  // With both of them, the last one is.
  if (dot >= 0 && comma >= 0) return dot > comma ? "." : ",";
  const one = dot >= 0 ? "." : ",";
  if (digits.split(one).length > 2) return null;
  const groups = new RegExp(`^[1-9]\\d{0,2}\\${one}\\d{3}$`).test(digits);
  return one !== usual && groups ? null : one;
};
/**
 * The number people mean, however it was written: "1,200.50", "1.200,50 €", "USD 1 200", "20%",
 * "(120)". Null when it isn't one.
 */
export const readNumber = (text: string, decimal: Separator = "."): number | null => {
  const bare = text
    .trim()
    .replace(/^[A-Z]{3}(?=[\s\d-])|(?<=[\s\d])[A-Z]{3}$/, "")
    .replace(/[\p{Sc}\s'’%]/gu, "")
    .replace("−", "-");
  const digits = /^\(.+\)$/.test(bare) ? `-${bare.slice(1, -1)}` : bare;
  const [, sign, rest = ""] = digits.match(/^(-?)(\d[\d.,]*|[.,]\d+)$/) ?? [];
  if (!rest || !/^\d*([.,]\d*|([.,]\d{3})+([.,]\d*)?)$/.test(rest.replace(/^\d+$/, "$&.")))
    return null;
  const point = decimalOf(rest, decimal);
  const plain = [...rest].map((one) => (one === point ? "." : /\d/.test(one) ? one : "")).join("");
  const value = Number(plain);
  return Number.isFinite(value) ? (sign ? -value : value) : null;
};

/** What a sum comes to, such as "=3*12+4" or "(2+1)/4". Null while it isn't one yet. */
export const readSum = (text: string, decimal: Separator = "."): number | null => {
  const source = text.trim().replace(/^=/, "");
  const simple = readNumber(source, decimal);
  if (simple !== null) return simple;
  const parts = source.match(/\d[\d.,]*|[.,]\d+|[-+*/×÷()]|\S/g) ?? [];
  let at = 0;
  const takes = (signs: string) => signs.includes(parts[at] ?? " ") && parts[at++];
  const one = (): number => {
    if (takes("-")) return -one();
    if (!takes("(")) return readNumber(parts[at++] ?? "", decimal) ?? Number.NaN;
    const inside = sum();
    return takes(")") ? inside : Number.NaN;
  };
  const product = () => {
    let value = one();
    for (let sign = takes("*/×÷"); sign; sign = takes("*/×÷"))
      value = "*×".includes(sign) ? value * one() : value / one();
    return value;
  };
  const sum = (): number => {
    let value = product();
    for (let sign = takes("+-"); sign; sign = takes("+-"))
      value = sign === "+" ? value + product() : value - product();
    return value;
  };
  const value = sum();
  return at === parts.length && Number.isFinite(value) ? value : null;
};
