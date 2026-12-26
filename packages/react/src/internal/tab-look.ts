/** What `TabList` and `FilterTabs` have in common: a row that scrolls where it is narrow. */
export const tabListClass =
  "no-scrollbar -mx-2.5 -mb-px flex max-w-[calc(100%+1.25rem)] min-w-0 self-stretch overflow-x-auto";
/** One `Tab`, chosen by `data-active`. */
export const tabClass =
  "min-h-11 border-b-2 border-transparent px-2.5 whitespace-nowrap text-soft -outline-offset-2 hover:text-ink data-active:border-primary data-active:font-medium data-active:text-ink";
/** One `FilterTab`, a radio: chosen by `data-checked`. Written out, as Tailwind can't read it put together. */
export const filterTabClass =
  "flex min-h-11 cursor-pointer items-center border-b-2 border-transparent px-2.5 whitespace-nowrap text-soft -outline-offset-2 hover:text-ink data-checked:border-primary data-checked:font-medium data-checked:text-ink data-disabled:cursor-default data-disabled:opacity-45 data-disabled:hover:text-soft";
