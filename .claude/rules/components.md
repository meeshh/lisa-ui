---
paths:
  - "packages/*/src/**/*.tsx"
---

# Components

- **Base UI** has the behaviour of everything that opens, is chosen or is typed in. Don't write by hand what it has. It says how something is with `data-*` attributes: style those.
- **Variants** come from `variants` in `internal/variants.ts` (cva), never from `class-variance-authority` directly. Class names are written out in full: Tailwind can't read one that is put together.
- **`cn`** joins classes, and the `className` of the caller comes last, so it wins.
- Props go on to the element, and so does `ref`. No `forwardRef`: React 19 passes it as a prop.
- `render` puts another element in place, such as the link of a router. Never a prop like `href` that chooses the element.
- Values are controlled: `value` with `onValueChange`, `open` with `onOpenChange`.
- `"use client"` on the first line of a file with state, context or events.
- A narrow container is `@xl:` and the like, not the window: a component doesn't know where it stands. Write narrow first.

## Forms

- `FormControl` has the label, the helper text and the error, and ties them to the one control in it. A control never has a `label`, `error` or `hint` of its own.
- A control in a `FormControl` has no frame (`useControl`), and alone it has one and needs an `aria-label`.
- `labelPlacement="auto"` is the usual look: text says what it is with its placeholder, and the label of numbers and choices stands before the value. A control of text says so with `data-text`.
- `FieldGroup` puts fields in one frame with lines between them; `Fill` lets them run to the edges of a panel.
- A focus ring lies on the lines around a control, never beside them.

## Choices

- `Switch` works at once; a `Checkbox` waits until its form is saved. `SegmentedControl` is one of about five at most, more are a `Select`. `ToggleChips` is any number of a few. `Slider` is for about right, `NumberInput` for exact.
- `FilterTabs` looks like a `TabList` and filters one list, such as by status. They are radios, without panels; where each choice has a panel of its own, use `Tabs`.
- `Choice` in `internal/choice.tsx` has the words beside a small control, and gives it its name and explanation.
- What Base UI moves with arrows or the pointer goes in `Directed` (`internal/direction.tsx`), or it goes the wrong way from right to left.

## Settings and order

- `SettingRow` is a Base UI `Field`: the control in it has its name and explanation from the row, so it gets no `label` or `aria-label` of its own. It works at once; what waits to be saved is a form with `FormControl`s.
- `SortableList` gives back all items in their new order, and the app keeps it. Whatever dragging does, the menu of the grip and Alt with an arrow do too, and each move is read aloud. The keyboard stays on the grip.

## What a page says

- `Notice` stays in the page. It is only read aloud with `live`, for one that comes up while somebody is at work.
- `ProgressBar` is how much is done, `Steps` which named step it is at, and `DistributionBar` only a picture. `Skeleton` holds a place and isn't read aloud: a `Spinner` or `aria-busy` says it.
- `Disclosure` is for what most people don't need.

## What opens

- `open` with `onOpenChange`, always. The app decides when it is open, and what a button in it does.
- `Drawer` for forms, `Dialog` for a short answer, `ConfirmDialog` for a question before something happens, `Popover` for more about something, `Menu` for what can be done.
- **`Drawer`** lies over the `DrawerArea` around it, whose page is `inert` meanwhile, and what is beside that stays in use. It slides out by itself after React took it away (`leave`), so an app may also just stop showing it. Its five behaviours, to try after a change: starts in the first field, Escape leaves a field first, beside it stays in use, a question over it goes first, and the keyboard goes back to where it was opened, a menu's button too.
- **Which lies over which** is `z-(--layer-…,50)`: `drawer`, `dialog`, `palette`, `popup` (menus, lists, popovers), `tooltip` and `toast`. The number is ours, and an app with layers of its own sets the variable on `:root`. Nothing that floats over the page gets a plain `z-50`. A popup also opens in a dialog, so its layer is the higher one.
- **Its look** is the caller's by `className`, and `backdropClassName` for what is behind it. Where `className` is the control's, the list has `popupClassName`. An app with a header of its own takes `DialogFrame`.
- **Why it closes** is the second value of `onOpenChange` in dialogs, the palette and popovers. An app that has its own keys can `cancel()` an Escape and let it go on with `allowPropagation()`.
- Focus starts in what took it by itself (`autoFocus`, not in a drawer), else in the first field, else on the dialog itself, never on Close.
- `Tooltip` lets Escape through to what its control is in.

## The frame of an app

- **`AppShell`** has the `menu` (`AppMenu`), the page and a `panel` (`SidePanel`). It goes by its own width, as `@6xl/shell:`, and fills the window. The page is a `DrawerArea`, so its drawers leave the menu and the panel in use. The app keeps what is open and how wide the panel is, and routing stays there: a link takes the router's by `render`, and `aria-current="page"` says which one is open.
- The keyboard goes into the panel when it opens, and to the page (`ShellPage`) when it closes or a link in the menu was followed. A panel that covers the page takes it out of use.
- **`ResizeHandle`** stands in the part it changes, which is `relative`. Its arrows go where they point, also from right to left.
- **`ScrollArea`** for what scrolls in the frame: its bar floats and takes no room. Its props go on to what scrolls, and `className` to the whole. What is in it is measured, so it is never the element that scrolls that lays it out: `contentClassName` does.
- **`SplitPage`** is as high as the page around it (`100cqh`). `RecordBar` stands under a `PageHeader`, for what goes for the whole page.

## Messages

- `EmptyState` where a list has nothing in it, `PageMessage` in the middle of a page or window, and `ErrorMessage` for what stopped working, which is read out at once.
- **`ErrorBoundary`** goes around a part, a page or the app. It tells the app (`onError`) and draws again with `retry` or once `resetKey` changes. The library reports nothing itself, and shows details only when the app gives them.

## Said, chosen, scrolled

- **`createToast`** makes the `toast` of an app, which its other code can use too, and one `Toaster` (`toaster.tsx`, so that a page can load it later) shows it. A toast is for what just happened and goes away: what has to stay is in the page.
- **`FileButton`** and `FileDrop` give the app files and send nothing. What was dropped and doesn't fit `accept` goes to `onRefused`.
- **`IconButton pressed`** is for on and off. Its label doesn't change with it.
- **`FloatingScrollbars`** once in an app gives everything that scrolls the bar of `ScrollArea`, so components scroll with plain `overflow`. Its look is in `theme/base/scrollbars.css`.

## Keys

- **`Shortcuts`** goes around the app once and has the one listener. No component adds a `keydown` to the window. `useShortcuts` is for what the page does, `keyFor("n")` for a button, and `ShortcutSheet` lists what works now by itself.
- Single keys never work while somebody types or something is open, unless they say `typing` or `always`. Of two areas on one page, a key goes to the one it was pressed in.
- `CommandPalette` keeps nothing: the app searches, sorts and runs what is picked, and opens it with a shortcut of its own.

## Heavy parts

`Calendar` and `DateInput` need `@daypicker/react`, an optional peer. An app that has few dates loads them with `lazy`.
