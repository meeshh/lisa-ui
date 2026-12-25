import { createContext, use } from "react";
import type { PlacedColumn } from "./columns.ts";

export const Columns = createContext<ReadonlyMap<string, PlacedColumn> | null>(null);
export const useColumn = (id: string) => {
  const columns = use(Columns);
  if (!columns) throw new Error("Rows and cells need a <DataSheet> around them.");
  return columns.get(id);
};
export const useColumnCount = () => use(Columns)?.size ?? 1;

export interface RowState {
  level: number;
  heading: boolean;
  edge: string;
  open: boolean | undefined;
  toggle: () => void;
}
export const RowContext = createContext<RowState | null>(null);
