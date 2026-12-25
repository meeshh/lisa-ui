/** A row knows what it is in by its place in the list and its level, as in the sheet. */
export interface LevelRow {
  id: string;
  level: number;
  /** Rows can go into it. */
  holds?: boolean | undefined;
  /** What it is called when it is said aloud where it went. */
  name?: string | undefined;
}
export interface RowMove {
  rows: readonly string[];
  /** The row it goes to. */
  to: string;
  /** Beside it, as deep as it is, or into it, after what is there. */
  place: "before" | "after" | "in";
}
export type RowStep = "up" | "down" | "out" | "in";

const at = (rows: readonly LevelRow[], id: string) => rows.findIndex((row) => row.id === id);
/** Where what is in a row ends. */
const endOf = (rows: readonly LevelRow[], from: number) => {
  const level = rows[from]?.level ?? 0;
  const end = rows.findIndex((row, place) => place > from && row.level <= level);
  return end === -1 ? rows.length : end;
};

/** What a row is in, or undefined at the top. */
export const parentOf = <T extends LevelRow>(rows: readonly T[], id: string): T | undefined => {
  const place = at(rows, id);
  const level = rows[place]?.level ?? 0;
  return rows.slice(0, Math.max(0, place)).findLast((row) => row.level < level);
};
/** The rows and everything in them. */
export const withInside = (rows: readonly LevelRow[], ids: Iterable<string>) => {
  const all = new Set<string>();
  for (const id of ids) {
    const from = at(rows, id);
    if (from !== -1) for (const row of rows.slice(from, endOf(rows, from))) all.add(row.id);
  }
  return all;
};
/** Those of the rows that aren't in another of them. */
export const topsOf = <T extends LevelRow>(rows: readonly T[], moving: ReadonlySet<string>) =>
  rows.filter((row) => moving.has(row.id) && !moving.has(parentOf(rows, row.id)?.id ?? ""));

/**
 * Moves rows with everything in them. They keep their order and end up side by side. Gives back the
 * same list when that changes nothing or can't be, such as into itself.
 */
export const moveRows = <T extends LevelRow>(rows: T[], { rows: ids, to, place }: RowMove): T[] => {
  const moving = withInside(rows, ids);
  if (!moving.size || moving.has(to)) return rows;
  const rest = rows.filter((row) => !moving.has(row.id));
  const target = at(rest, to);
  const beside = rest[target];
  if (!beside) return rows;
  const level = beside.level + (place === "in" ? 1 : 0);
  const blocks = topsOf(rows, moving).flatMap((top) => {
    const from = at(rows, top.id);
    const by = level - top.level;
    return rows
      .slice(from, endOf(rows, from))
      .map((row) => (by ? { ...row, level: row.level + by } : row));
  });
  const start = place === "before" ? target : endOf(rest, target);
  const next = [...rest.slice(0, start), ...blocks, ...rest.slice(start)];
  return next.every((row, index) => row === rows[index]) ? rows : next;
};

/** Takes rows away with everything in them. */
export const removeRows = <T extends LevelRow>(rows: T[], ids: Iterable<string>): T[] => {
  const gone = withInside(rows, ids);
  return gone.size ? rows.filter((row) => !gone.has(row.id)) : rows;
};

/**
 * One step of the keyboard or a menu, or null when there is none. Up and down stay in what the row is
 * in, so that nothing leaves its section by accident; out goes after it, and in to the end of what
 * stands before it.
 */
export const stepMove = (
  rows: readonly LevelRow[],
  ids: readonly string[],
  step: RowStep,
): RowMove | null => {
  const moving = withInside(rows, ids);
  const tops = topsOf(rows, moving);
  const edge = step === "down" ? tops.at(-1) : tops[0];
  if (!edge) return null;
  const parent = parentOf(rows, edge.id);
  if (step === "out") return parent ? { rows: ids, to: parent.id, place: "after" } : null;
  const beside = rows.filter(
    (row) => row.level === edge.level && parentOf(rows, row.id)?.id === parent?.id,
  );
  const next = beside[at(beside, edge.id) + (step === "down" ? 1 : -1)];
  if (!next) return null;
  if (step === "in") return next.holds ? { rows: ids, to: next.id, place: "in" } : null;
  return { rows: ids, to: next.id, place: step === "up" ? "before" : "after" };
};

/**
 * Ticks a row with everything in it, or no longer. A row that has lost something in it isn't ticked
 * any more, since moving or deleting it would take that along.
 */
export const selectRows = (
  rows: readonly LevelRow[],
  selected: ReadonlySet<string>,
  ids: Iterable<string>,
  on: boolean,
): ReadonlySet<string> => {
  const next = new Set(selected);
  for (const id of withInside(rows, ids)) on ? next.add(id) : next.delete(id);
  if (on) return next;
  for (const id of ids) {
    for (let above = parentOf(rows, id); above; above = parentOf(rows, above.id))
      next.delete(above.id);
  }
  return next;
};

export interface OptionRow extends LevelRow {
  /** What is directly in it are options, of which one is chosen. */
  choice?: boolean | undefined;
  chosen?: boolean | undefined;
}
/**
 * Exactly one option of each choice is chosen, whatever was moved, added or taken away: the one that
 * was, else the first that is left. What left its choice is a row like any other. Give it the rows
 * as they were `before`, so that an option from elsewhere doesn't take over.
 */
export const keepChoices = <T extends OptionRow>(rows: T[], before: readonly T[] = rows): T[] => {
  const choices = new Map<string, T[]>();
  for (const row of rows) {
    const parent = parentOf(rows, row.id);
    if (parent?.choice) choices.set(parent.id, [...(choices.get(parent.id) ?? []), row]);
  }
  const chosen = new Set<string>();
  for (const [choice, options] of choices) {
    const stayed = options.filter((row) => parentOf(before, row.id)?.id === choice);
    const one = stayed.find((row) => row.chosen) ?? stayed[0] ?? options.find((row) => row.chosen);
    chosen.add((one ?? options[0])?.id ?? "");
  }
  const next = rows.map((row) =>
    Boolean(row.chosen) === chosen.has(row.id) ? row : { ...row, chosen: chosen.has(row.id) },
  );
  return next.every((row, index) => row === rows[index]) ? rows : next;
};
/** Chooses an option instead of the others beside it. */
export const chooseOption = <T extends OptionRow>(rows: T[], id: string): T[] => {
  const choice = parentOf(rows, id);
  if (!choice?.choice) return rows;
  return rows.map((row) =>
    parentOf(rows, row.id)?.id === choice.id ? { ...row, chosen: row.id === id } : row,
  );
};
