export interface SheetColumn {
  id: string;
  /** Stands in the header. */
  name: string;
  /** In pixels, until somebody changes it. */
  width: number;
  /** Says what the row is: it has the arrow and stands in by level, and takes the room that is left. */
  main?: boolean;
  /** Numbers line up at the end. */
  numeric?: boolean;
  /** For boxes to tick. */
  centered?: boolean;
  /** Stays in place at this side while the rest scrolls. */
  pinned?: "start" | "end";
  /** Always as wide as it is. */
  fixed?: boolean;
  /** People type in it. What is pasted fills these, one after the other. */
  typed?: boolean;
  /** For `HandleCell`. In the header is the box that ticks all rows. */
  handle?: boolean;
  /** Its name is only heard, such as that of the actions. */
  hiddenName?: boolean;
}
export type SheetWidths = Readonly<Record<string, number>>;

export const MIN_WIDTH = 48;
const MAX_WIDTH = 1200;
export const clampWidth = (width: number) =>
  Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width)));

export interface PlacedColumn extends SheetColumn {
  size: number;
  /** The width was chosen, so `main` no longer takes the room that is left. */
  sized: boolean;
  /** How far from its side it stays while the rest scrolls. */
  offset: number;
}
/** Works out how wide each column is, and where the pinned ones stay. */
export const placeColumns = (columns: readonly SheetColumn[], widths: SheetWidths) => {
  const placed = columns.map((column): PlacedColumn => {
    const chosen = column.fixed ? undefined : widths[column.id];
    return { ...column, size: chosen ?? column.width, sized: chosen !== undefined, offset: 0 };
  });
  const pin = (side: "start" | "end", inOrder: PlacedColumn[]) => {
    let offset = 0;
    for (const column of inOrder) {
      if (column.pinned !== side) continue;
      column.offset = offset;
      offset += column.size;
    }
    return offset;
  };
  return {
    columns: placed,
    total: placed.reduce((sum, { size }) => sum + size, 0),
    start: pin("start", placed),
    end: pin("end", placed.toReversed()),
  };
};
