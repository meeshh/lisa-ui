"use client";
import { IconButton } from "@lisa-ui/react/icon-button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export interface PaginationProps {
  /** Counted from 1. */
  page: number;
  pageSize: number;
  /** How many there are on all pages. */
  total: number;
  onPageChange: (page: number) => void;
  labels?: { pages: string; previous: string; next: string };
  /** What it says between the first and the last one shown, and all there are. */
  range?: (from: number, to: number, total: number) => ReactNode;
}
const LABELS = { pages: "Pages", previous: "Previous page", next: "Next page" };
const english = (from: number, to: number, total: number) =>
  `${from}–${to} of ${total.toLocaleString("en-US")}`;

/** Which part of a list is shown, and the way to the others. */
export const Pagination = ({
  page,
  pageSize,
  total,
  onPageChange,
  labels = LABELS,
  range = english,
}: PaginationProps) => {
  const last = Math.max(1, Math.ceil(total / pageSize));
  const from = total ? (page - 1) * pageSize + 1 : 0;
  return (
    <nav
      aria-label={labels.pages}
      className="flex flex-1 items-center justify-between gap-3 text-soft @2xl:justify-end"
    >
      <span role="status" className="tabular-nums">
        {range(from, Math.min(page * pageSize, total), total)}
      </span>
      <span className="flex gap-1">
        <IconButton
          data-page="previous"
          label={labels.previous}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft aria-hidden className="rtl:-scale-x-100" />
        </IconButton>
        <IconButton
          data-page="next"
          label={labels.next}
          disabled={page >= last}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight aria-hidden className="rtl:-scale-x-100" />
        </IconButton>
      </span>
    </nav>
  );
};
