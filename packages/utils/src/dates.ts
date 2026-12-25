/** `2026-12-31` as that day in a calendar, which goes by the clock of this computer. */
export const fromIso = (date: string) => {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
};
/** The day of a calendar as `2026-12-31`. */
export const toIso = (date: Date) =>
  [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
