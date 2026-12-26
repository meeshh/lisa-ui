"use client";
import { useEffect } from "react";

type Axis = "x" | "y";
interface Bar {
  axis: Axis;
  thumb: HTMLElement;
  /** What it scrolls; null while it is hidden. */
  box: Element | null;
  timer: number;
  dragging: boolean;
}
const INSET = 3;
const SHORTEST = 40;
/** How close to the edge the pointer has to be. */
const NEAR = 14;
const LINGER = 900;

const page = () => document.scrollingElement ?? document.documentElement;
const isRtl = (box: Element) => getComputedStyle(box).direction === "rtl";
const lengthsOf = (box: Element, axis: Axis) =>
  axis === "x" ? [box.clientWidth, box.scrollWidth] : [box.clientHeight, box.scrollHeight];

function scrolls(box: Element, axis: Axis) {
  const [seen = 0, full = 0] = lengthsOf(box, axis);
  // A `ScrollArea` has a bar of its own.
  if (full - seen < 2 || box.matches(".no-scrollbar, .base-ui-disable-scrollbar")) return false;
  if (box === page()) return true;
  const style = getComputedStyle(box);
  return /auto|scroll/.test(axis === "x" ? style.overflowX : style.overflowY);
}

/** The part of it in view: a table can reach below the page it is on. */
function viewOf(box: Element) {
  const view = { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
  if (box === page()) return view;
  for (let at: Element | null = box; at && at !== page(); at = at.parentElement) {
    if (at !== box && getComputedStyle(at).overflow === "visible") continue;
    const area = at.getBoundingClientRect();
    view.left = Math.max(view.left, area.left);
    view.top = Math.max(view.top, area.top);
    view.right = Math.min(view.right, area.right);
    view.bottom = Math.min(view.bottom, area.bottom);
  }
  return view;
}
function measure(box: Element, axis: Axis) {
  const view = viewOf(box);
  const [seen = 0, full = 1] = lengthsOf(box, axis);
  const room = (axis === "x" ? view.right - view.left : view.bottom - view.top) - 2 * INSET;
  const length = Math.min(room, Math.max(SHORTEST, (room * seen) / full));
  return { view, room, length, hidden: full - seen };
}
/** How far the pointer is from the edge where the bar of this box is. */
function distance(box: Element, axis: Axis, x: number, y: number) {
  const view = viewOf(box);
  if (axis === "x") return view.bottom - y;
  return isRtl(box) ? x - view.left : view.right - x;
}

function hide(bar: Bar) {
  window.clearTimeout(bar.timer);
  bar.box = null;
  delete bar.thumb.dataset.shown;
}
function place(bar: Bar) {
  const { axis, box, thumb } = bar;
  if (!box) return;
  if (!box.isConnected || !scrolls(box, axis)) return hide(bar);
  const { view, room, length, hidden } = measure(box, axis);
  if (room < SHORTEST) return hide(bar);
  const rtl = isRtl(box);
  const done = Math.min(1, Math.abs(axis === "x" ? box.scrollLeft : box.scrollTop) / hidden);
  const along = INSET + (room - length) * (axis === "x" && rtl ? 1 - done : done);
  const { style } = thumb;
  style.setProperty("--length", `${length}px`);
  if (axis === "x") {
    style.left = `${view.left + along}px`;
    style.top = `${view.bottom - INSET - 6}px`;
  } else {
    style.left = `${rtl ? view.left + INSET : view.right - INSET - 6}px`;
    style.top = `${view.top + along}px`;
  }
}
function show(bar: Bar, box: Element) {
  if (bar.dragging && bar.box !== box) return;
  bar.box = box;
  bar.thumb.dataset.shown = "";
  place(bar);
  window.clearTimeout(bar.timer);
  bar.timer = window.setTimeout(() => {
    if (!bar.dragging && !bar.thumb.matches(":hover")) hide(bar);
  }, LINGER);
}

function make(axis: Axis): Bar {
  const thumb = document.createElement("div");
  thumb.dataset.scrollThumb = axis;
  thumb.setAttribute("aria-hidden", "true");
  const bar: Bar = { axis, thumb, box: null, timer: 0, dragging: false };
  let from = { pointer: 0, scroll: 0 };
  const pointerAt = (event: PointerEvent) => (axis === "x" ? event.clientX : event.clientY);
  const side = axis === "x" ? "scrollLeft" : "scrollTop";
  thumb.addEventListener("pointerdown", (event) => {
    if (!bar.box || event.button !== 0) return;
    // Keeps the focus, and a dialog or menu doesn't take it for a click beside it.
    event.preventDefault();
    event.stopPropagation();
    thumb.setPointerCapture(event.pointerId);
    bar.dragging = true;
    from = { pointer: pointerAt(event), scroll: bar.box[side] };
  });
  thumb.addEventListener("pointermove", (event) => {
    if (!bar.dragging || !bar.box) return;
    const { room, length, hidden } = measure(bar.box, axis);
    if (room <= length) return;
    bar.box[side] = from.scroll + ((pointerAt(event) - from.pointer) * hidden) / (room - length);
  });
  thumb.addEventListener("lostpointercapture", () => {
    bar.dragging = false;
    if (bar.box) show(bar, bar.box);
  });
  thumb.addEventListener("pointerleave", () => {
    if (bar.box && !bar.dragging) show(bar, bar.box);
  });
  document.body.append(thumb);
  return bar;
}

/** Turns the bars on for the whole page, until the function it returns is called. */
function float() {
  const bars = [make("x"), make("y")];
  const places = new WeakMap<Element, [number, number]>();
  const over = new AbortController();
  const { signal } = over;
  document.documentElement.dataset.floatingScrollbars = "";

  const onScroll = ({ target }: Event) => {
    const box = target instanceof Element ? target : page();
    const [left, top] = places.get(box) ?? [0, 0];
    places.set(box, [box.scrollLeft, box.scrollTop]);
    for (const bar of bars) {
      const moved = bar.axis === "x" ? box.scrollLeft !== left : box.scrollTop !== top;
      if (moved && scrolls(box, bar.axis)) show(bar, box);
      // What it belongs to may have moved along with the page.
      else place(bar);
    }
  };
  const look = (target: Element, x: number, y: number) => {
    for (const bar of bars) {
      if (target === bar.thumb) continue;
      let box: Element | null = target;
      while (box && !scrolls(box, bar.axis)) box = box.parentElement;
      if (box && distance(box, bar.axis, x, y) < NEAR) show(bar, box);
    }
  };
  let waiting = false;
  const onMove = ({ target, clientX, clientY, buttons }: PointerEvent) => {
    if (waiting || buttons || !(target instanceof Element)) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      if (!signal.aborted) look(target, clientX, clientY);
    });
  };
  document.addEventListener("scroll", onScroll, { capture: true, passive: true, signal });
  document.addEventListener("pointermove", onMove, { passive: true, signal });
  window.addEventListener("resize", () => bars.forEach(hide), { signal });
  return () => {
    over.abort();
    delete document.documentElement.dataset.floatingScrollbars;
    for (const bar of bars) {
      window.clearTimeout(bar.timer);
      bar.thumb.remove();
    }
  };
}

/**
 * Once in an app: every scrollbar floats over what it scrolls, without a track or room of its own.
 * One shows while something scrolls, or with the pointer at the edge where it belongs, and can be
 * dragged. Fingers keep the ones of their device. A `no-scrollbar` has none.
 */
export function FloatingScrollbars() {
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    return float();
  }, []);
  return null;
}
