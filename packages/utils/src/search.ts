export interface Named {
  name: string;
  /** What else people call it, separated by commas: "dashboard, home". */
  words?: string;
}

const split = (text: string) =>
  text
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean);
const meaning = (text: string, filler: ReadonlySet<string>) => {
  const words = split(text);
  const kept = words.filter((word) => !filler.has(word));
  return kept.length ? kept : words;
};
const NONE: ReadonlySet<string> = new Set();

/**
 * 0 for its exact name, 1 for how a name starts, 2 for words out of its names, null for neither.
 * `filler` are words said around a name, such as "go" and "to".
 */
export function closeness(
  text: string,
  { name, words = "" }: Named,
  filler = NONE,
): 0 | 1 | 2 | null {
  const typed = meaning(text, filler);
  if (!typed.length) return 2;
  const phrase = typed.join(" ");
  const names = [name, ...words.split(",")].map((one) => meaning(one, filler).join(" "));
  if (names.includes(phrase)) return 0;
  if (names.some((one) => one.startsWith(phrase))) return 1;
  const known = split(`${name} ${words}`);
  return typed.every((word) => known.some((one) => one.startsWith(word))) ? 2 : null;
}

/** What matches, best first and otherwise in its own order. */
export const matching = <T extends Named>(text: string, all: readonly T[], filler = NONE) =>
  all
    .flatMap((item) => {
      const rank = closeness(text, item, filler);
      return rank === null ? [] : { item, rank };
    })
    .sort((a, b) => a.rank - b.rank);
