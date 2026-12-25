import { createContext, use } from "react";
import type { PlacedColumn } from "./columns.ts";
import type { RowTools } from "./row-tools.ts";

export const Columns = createContext<ReadonlyMap<string, PlacedColumn> | null>(null);
export const useColumn = (id: string) => {
  const columns = use(Columns);
  if (!columns) throw new Error("Rows and cells need a <DataSheet> around them.");
  return columns.get(id);
};
export const useColumnCount = () => use(Columns)?.size ?? 1;

/** Moving and selecting, where the app lets people do that. */
export const Tools = createContext<RowTools | null>(null);

export interface RowOption {
  chosen: boolean;
  /** Without it, it only shows which one is chosen. */
  onChoose?: (() => void) | undefined;
  /** Those that belong together have the same one. */
  group: string;
  "aria-label": string;
}
export interface RowState {
  id: string | undefined;
  option: RowOption | undefined;
  level: number;
  heading: boolean;
  edge: string;
  open: boolean | undefined;
  toggle: () => void;
}
export const RowContext = createContext<RowState | null>(null);
