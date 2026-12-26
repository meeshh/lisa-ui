export interface Scale {
  ticks: readonly number[];
  /** Where a value is: 0 at the lowest tick and 1 at the highest. */
  at: (value: number) => number;
}
/** Steps people count in, never smaller than one where everything is whole. */
const stepOf = (span: number, count: number, whole: boolean) => {
  const raw = span / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 5].find((one) => one * power >= raw * 0.999) ?? 10) * power;
  return whole ? Math.max(1, step) : step;
};
/** An axis around the values that ends on round numbers, with about as many ticks as `count`. */
export const scaleOf = (all: readonly number[], count: number, zero: boolean): Scale => {
  const values = all.filter(Number.isFinite);
  let low = Math.min(...values, ...(zero || !values.length ? [0] : []));
  let high = Math.max(...values, ...(zero || !values.length ? [0] : []));
  if (low === high) {
    const room = Math.abs(low) || 1;
    if (low > 0 || !zero) low -= zero ? 0 : room / 2;
    high += room / 2;
  }
  const step = stepOf(high - low, Math.max(1, count), values.every(Number.isInteger));
  const first = Math.floor(low / step + 1e-9);
  const last = Math.ceil(high / step - 1e-9);
  const digits = Math.min(12, Math.max(0, -Math.floor(Math.log10(step))));
  const ticks = Array.from({ length: last - first + 1 }, (_, at) =>
    Number(((first + at) * step).toFixed(digits)),
  );
  const span = (last - first) * step;
  return { ticks, at: (value) => (value - first * step) / span };
};

/** About how wide a text is on an axis. */
export const widthOf = (text: string) => text.length * 6.2;
/** Every how manieth of the names fits. */
export const everyOf = (names: readonly string[], room: number) =>
  Math.max(1, Math.ceil((Math.max(0, ...names.map(widthOf)) + 10) / Math.max(1, room)));
