/**
 * The arrow of a choice and the calendar of a date only say that the cell opens. The same icon in
 * every row is noise, so it shows in the row somebody points at or works in. Fingers can't point,
 * and there it always shows.
 */
export const CUE =
  "[&>:last-child]:transition-opacity pointer-fine:[&>:last-child]:opacity-0 pointer-fine:group-hover/row:[&>:last-child]:opacity-100 pointer-fine:group-focus-within/row:[&>:last-child]:opacity-100";
