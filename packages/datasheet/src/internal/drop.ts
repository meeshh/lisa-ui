import { type LevelRow, moveRows, parentOf, type RowMove } from "../rows.tsx";

/** How much further a row stands in for each level: less where there is little room. */
export const INDENT = "[--indent:10px] @xl/sheet:[--indent:18px]";
export const indentOf = (sheet: Element) =>
  Number.parseFloat(getComputedStyle(sheet).getPropertyValue("--indent")) || 18;

/** Where a row is on the screen, with what belongs to it, such as its details. */
export interface Band {
  id: string;
  top: number;
  bottom: number;
  closed: boolean;
}
export interface Grab {
  rows: readonly LevelRow[];
  /** Those that move, with everything in them. */
  moving: ReadonlySet<string>;
  ids: readonly string[];
  /** Of the row that was grabbed. */
  level: number;
}

const rowOf = (rows: readonly LevelRow[], id: string | undefined) =>
  rows.find((row) => row.id === id);
/** The row itself or what it is in, at a level. */
const atLevel = (rows: readonly LevelRow[], from: LevelRow, level: number) => {
  let row: LevelRow | undefined = from;
  while (row && row.level > level) row = parentOf(rows, row.id);
  return row;
};

/**
 * Between two rows it can go as deep as the one above lets it, and not less deep than the one below.
 * Dragged straight down it stays as deep as it is, so that it doesn't leave what it is in by
 * accident; dragged to the side it goes in or out.
 */
const between = (
  { rows, ids, level }: Grab,
  before: Band | undefined,
  after: Band | undefined,
  deeper: number,
): RowMove[] => {
  const above = rowOf(rows, before?.id);
  const below = rowOf(rows, after?.id);
  const least = below?.level ?? 0;
  if (!above) return below ? [{ rows: ids, to: below.id, place: "before" }] : [];
  const most = Math.max(least, above.level + (above.holds && !before?.closed ? 1 : 0));
  const wanted = Math.min(most, Math.max(least, level + deeper));
  const levels = Array.from({ length: most - least + 1 }, (_, at) => least + at);
  // The app may not want it at that level, and then the nearest one counts.
  levels.sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted));
  return levels.flatMap((one): RowMove[] => {
    if (below?.level === one) return [{ rows: ids, to: below.id, place: "before" }];
    if (one > above.level) return [{ rows: ids, to: above.id, place: "in" }];
    const beside = atLevel(rows, above, one);
    return beside ? [{ rows: ids, to: beside.id, place: "after" }] : [];
  });
};

/** What letting go at this height would do, the best first. */
export const dropsAt = (
  grab: Grab,
  bands: readonly Band[],
  y: number,
  deeper: number,
): RowMove[] => {
  const over = bands.findIndex((band) => y < band.bottom);
  const at = over === -1 ? bands.length - 1 : over;
  const band = bands[at];
  if (!band) return [];
  const stays = (one: Band) => !grab.moving.has(one.id);
  const share = (y - band.top) / (band.bottom - band.top);
  const own = !stays(band);
  const into = !own && share > 0.25 && share < 0.75 && rowOf(grab.rows, band.id)?.holds;
  const from = own || share < 0.5 ? at : at + 1;
  const gap = between(
    grab,
    bands.slice(0, from).findLast(stays),
    bands.slice(from).find(stays),
    deeper,
  );
  return into ? [{ rows: grab.ids, to: band.id, place: "in" }, ...gap] : gap;
};

export interface Landing {
  move: RowMove;
  /** On the screen: where the line goes. */
  y: number;
  level: number;
  /** What it will be in. */
  into: string | undefined;
}
/** Where it ends up, or null when nothing changes. */
export const landingOf = (
  { rows, moving }: Grab,
  bands: readonly Band[],
  move: RowMove,
): Landing | null => {
  const given = [...rows];
  const next = moveRows(given, move);
  if (next === given) return null;
  const first = next.findIndex((row) => moving.has(row.id));
  const ahead = new Set(next.slice(0, first).map((row) => row.id));
  const last = bands.findLast((band) => ahead.has(band.id));
  const id = next[first]?.id ?? "";
  return {
    move,
    y: last?.bottom ?? bands[0]?.top ?? 0,
    level: next[first]?.level ?? 0,
    into: parentOf(next, id)?.id,
  };
};
