import { DEFAULT_THEME, MantineContext, MantineProvider, MultiSelect, Popover, Progress, TagsInput, createTheme, mergeThemeOverrides, useMantineStyleNonce } from "@mantine/core";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Fragment as Fragment$1, useContext, useEffect, useEffectEvent, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DatesProvider } from "@mantine/dates";
import { i as layers, n as DateTimePicker$1, t as DatePicker } from "./CalendarField-DYWkidBG.js";
import { functionalUpdate, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { a as getGridStringOperators, i as getGridSingleSelectOperators, n as getGridDateOperators, o as splitFilterValues, r as getGridNumericOperators, t as getGridBooleanOperators } from "./gridOperators-DF2wolae.js";
import { IconArrowBarToLeft, IconArrowBarToRight, IconArrowDown, IconArrowUp, IconBraces, IconCode, IconColumns3, IconDotsVertical, IconDownload, IconEyeOff, IconFilter, IconFilterOff, IconGridDots, IconGripVertical, IconLayoutRows, IconSortAscending, IconSortDescending, IconTable, IconWorld } from "@tabler/icons-react";
import dayjs from "dayjs";

// src/lib/components/Grid/GridStyles.js
function GridStyles() {
	const nonce = useMantineStyleNonce();
	return /* @__PURE__ */ jsx("style", {
		href: "df-grid-v3",
		precedence: "df-grid",
		nonce: nonce?.(),
		children: `
[data-grid-engine] {
  --df-ctl-h: 2rem;
  --df-grid-cell-pad-y: calc(var(--mantine-spacing-xs) * .75);
  --df-ctl-radius: var(--mantine-radius-md);
  --df-ctl-border: var(--mantine-color-default-border);
  --df-ctl-bg: var(--mantine-color-default);
  color: var(--mantine-color-text);
  font-family: var(--mantine-font-family);
}
/* Mantine sizes its own controls, and its pill and clear icons scale with their font. */
[data-grid-engine] :is(button,select,input,textarea):not([class*=mantine]) { font:inherit }

/* Add, Assign, Select All and whatever the host puts beside them face the grid's own controls
   across one bar, so they round to the same radius rather than Mantine's smaller default. */
[data-grid-engine] [data-grid-actions] .mantine-Button-root { border-radius:var(--df-ctl-radius) }

/* Controls in the toolbar, the filter/column panels and the footer share one look. */
[data-grid-engine] :is([data-grid-toolbar],[data-grid-footer],.df-grid-panel) :is(button:not(.df-grid-export),select,input:not([type=checkbox])),
[data-grid-engine] thead :is(select,input:not([type=checkbox])),
[data-grid-engine] .df-grid-export-toggle {
  box-sizing:border-box; height:var(--df-ctl-h); min-height:var(--df-ctl-h);
  padding:0 0.625rem; margin:0;
  border:1px solid var(--df-ctl-border); border-radius:var(--df-ctl-radius);
  background:var(--df-ctl-bg); color:var(--mantine-color-text);
  font-size:var(--mantine-font-size-sm); line-height:1;
  transition:border-color 120ms ease, background-color 120ms ease, box-shadow 120ms ease;
}
[data-grid-engine] :is([data-grid-toolbar],[data-grid-footer],.df-grid-panel) button:not(.df-grid-export),
[data-grid-engine] .df-grid-export-toggle {
  display:inline-flex; align-items:center; justify-content:center; gap:0.375rem;
  padding-inline:0.75rem; font-weight:500; white-space:nowrap; cursor:pointer;
}
[data-grid-engine] :is([data-grid-toolbar],[data-grid-footer],.df-grid-panel) button:not(.df-grid-export):hover:not(:disabled),
[data-grid-engine] .df-grid-export-toggle:hover {
  background:var(--mantine-color-default-hover); border-color:var(--mantine-color-gray-4,#ced4da);
}
[data-grid-engine] :is([data-grid-toolbar],[data-grid-footer],.df-grid-panel) button:not(.df-grid-export):disabled {
  opacity:0.45; cursor:not-allowed;
}
/* Columns, Filters, Clear Filters, Export and Preferences wear the theme colour, so the toolbar
   reads as one set of controls rather than as body text in boxes. The formats listed under Export
   are a menu, not toolbar controls, so they keep the text colour; .df-grid-export is excluded
   everywhere here, and the list is a sibling of the toggle rather than a child of a button. */
[data-grid-engine] [data-grid-toolbar] button:not(.df-grid-export),
[data-grid-engine] [data-grid-toolbar] .df-grid-export-toggle {
  color:var(--mantine-primary-color-filled);
}
[data-grid-engine] [data-grid-toolbar] button:not(.df-grid-export):hover:not(:disabled),
[data-grid-engine] [data-grid-toolbar] .df-grid-export-toggle:hover {
  background:var(--mantine-primary-color-light);
  border-color:var(--mantine-primary-color-filled);
}
[data-grid-engine] :is(button,select,input,summary):focus-visible {
  outline:2px solid var(--mantine-primary-color-filled); outline-offset:1px;
}
[data-grid-engine] :is([data-grid-toolbar],[data-grid-footer],.df-grid-panel,thead) :is(input,select):focus {
  outline:none; border-color:var(--mantine-primary-color-filled);
  box-shadow:0 0 0 2px var(--mantine-primary-color-light);
}

/* Data entry reads as an underline rather than a box. A grid header puts a filter under every
   column name, and a row of outlined boxes there competes with the table's own rules; the
   buttons beside them keep their outline, since those are controls to press, not fields. */
[data-grid-engine] :is([data-grid-toolbar],[data-grid-footer],.df-grid-panel) :is(select,input:not([type=checkbox])),
[data-grid-engine] thead :is(select,input:not([type=checkbox])) {
  border:0; border-bottom:1px solid var(--df-ctl-border); border-radius:0;
  background:transparent; padding-inline:0.25rem;
}
[data-grid-engine] :is([data-grid-toolbar],[data-grid-footer],.df-grid-panel,thead) :is(input,select):hover:not(:disabled) {
  border-bottom-color:var(--mantine-color-text);
}
/* The focus underline thickens in place: a box-shadow ring would redraw the box just removed,
   and padding-bottom holds the extra pixel so the control does not shift as it is focused. */
[data-grid-engine] :is([data-grid-toolbar],[data-grid-footer],.df-grid-panel,thead) :is(input,select):focus {
  outline:none; box-shadow:none;
  border-bottom:2px solid var(--mantine-primary-color-filled); padding-bottom:0;
}
/* Native number spinners crowd these short boxes and drag the control out of line. */
[data-grid-engine] input[type=number] { appearance:textfield; -moz-appearance:textfield }
[data-grid-engine] input[type=number]::-webkit-inner-spin-button,
[data-grid-engine] input[type=number]::-webkit-outer-spin-button { -webkit-appearance:none; margin:0 }
[data-grid-engine] input[type=search]::-webkit-search-cancel-button { cursor:pointer }

/* Column headers: a lighter title than the data, and a filter box that fills the cell. */
[data-grid-engine] thead { color:var(--mantine-color-text) }
/* The browser makes every th bold, and the title button inherits it. A header is a label, not data. */
/* One rule closes the header off from the rows. It sits on the cells rather than the section so it
   stays put while the header is stuck to the top of a scrolling grid. */
[data-grid-engine] thead th {
  font-weight:500;
  border-bottom:1px solid var(--df-ctl-border);
}
/* The names and the filters under them are two bands, so a rule closes the titles off as well
   as the header as a whole. The cell holds both, so the line sits on the title's own row and
   runs the cell's full width, past the padding that would otherwise break it at every column. */
/* Every filter slot is one control tall, whatever control it holds: a date picker brings a
   wrapper taller than a text box, and that alone pushed its neighbour's title band out of line
   and broke the rule under the names into steps. */
[data-grid-engine] thead th > div > .df-grid-header-title ~ * {
  flex:0 0 var(--df-ctl-h); height:var(--df-ctl-h);
}
/* The rule closing the names off is measured from the bottom of the cell, not from the end of
   the title: a name that wraps to three lines made its own band taller than its neighbours', and
   a border drawn under each band came out as a flight of steps. Every cell in the row is the
   same height and every filter slot is now one control tall, so one offset puts the line at the
   same place across the whole header. It belongs to the header rather than to the columns that
   happen to be filterable: drawn per filtered cell it broke wherever a column takes no filter. */
[data-grid-engine] thead[data-header-filters] th {
  background-image:linear-gradient(var(--df-ctl-border),var(--df-ctl-border));
  background-repeat:no-repeat; background-size:100% 1px;
  background-position:0 calc(100% - var(--df-ctl-h) - 2px);
}
[data-grid-engine] [data-grid-title] {
  white-space:normal; line-height:var(--mantine-line-height-sm); font-weight:500;
  padding:0; border:0; background:none;
}
[data-grid-engine] [data-grid-title]:not(:disabled) { cursor:pointer }
[data-grid-engine] [data-grid-title]:not(:disabled):hover { color:var(--mantine-primary-color-filled) }
[data-grid-engine] thead :is(select,input:not([type=checkbox])) {
  width:100%; font-size:var(--mantine-font-size-xs); font-weight:400;
}
[data-grid-engine] thead th[data-align=right] :is(select,input,.mantine-Input-input) { text-align:right }
[data-grid-engine] thead th[data-align=center] :is(select,input,.mantine-Input-input) { text-align:center }
/* Columns whose filter is a Mantine control keep the same box as the native ones. A date filter is
   one of these: Mantine builds it on a button, so the rule above that quiets select and input never
   reached it and it alone kept a white card in a header that has none. */
[data-grid-engine] thead :is(.mantine-Input-input,.mantine-InputBase-input) {
  --input-height:var(--df-ctl-h); min-height:var(--df-ctl-h); height:var(--df-ctl-h);
  border-radius:0; font-size:var(--mantine-font-size-xs);
  border:0; border-bottom:1px solid var(--df-ctl-border); background:transparent;
}
/* A placeholder wider than its column ran to the edge of the padding, which is the room held for
   the calendar icon, so the two were drawn one on top of the other. Clip the text at its own box:
   a typed field by its overflow, a picker on the placeholder element it renders instead. */
[data-grid-engine] thead :is(.mantine-Input-input,.mantine-InputBase-input) {
  overflow:hidden; text-overflow:ellipsis;
}
[data-grid-engine] thead .mantine-Input-placeholder {
  overflow:hidden; text-overflow:ellipsis; white-space:nowrap; min-width:0;
}
[data-grid-engine] thead :is(.mantine-Input-input,.mantine-InputBase-input):hover:not(:disabled) {
  border-bottom-color:var(--mantine-color-text);
}
[data-grid-engine] thead :is(.mantine-Input-input,.mantine-InputBase-input):focus-within {
  outline:none; box-shadow:none;
  border-bottom:2px solid var(--mantine-primary-color-filled); padding-bottom:0;
}

/* The leading cell has the grid's own edge beside it rather than a neighbouring column, so it takes
   a little more room there and its text stops sitting on the border. */
[data-grid-engine] tr > :is(th,td):first-child {
  padding-inline-start:calc(var(--mantine-spacing-sm) + 0.25rem);
}

/* Rows */
[data-grid-engine] tbody tr[data-grid-row]:hover { background:var(--mantine-color-default-hover) !important }
[data-grid-engine] .df-grid-link { color:var(--mantine-primary-color-filled); cursor:pointer }
[data-grid-engine] .df-grid-link:hover { text-decoration:underline }
[data-grid-engine] .df-grid-wrap { white-space:normal !important; overflow-wrap:anywhere }
/* The drilled-into row: a soft tint and an edge marker. The row carries its background as an
   inline style and hover repaints it, so both need !important to keep the choice visible. */
[data-grid-engine] tbody tr[data-grid-row].child-grid-selected-row,
[data-grid-engine] tbody tr[data-grid-row].child-grid-selected-row:hover {
  background:color-mix(in srgb,var(--mantine-primary-color-filled) 10%,var(--mantine-color-body,#fff)) !important;
}
/* On the first cell, not the row: a cell that stays put while scrolling paints over the row's own shadow. */
[data-grid-engine] tbody tr[data-grid-row].child-grid-selected-row > td:first-child {
  box-shadow:inset 3px 0 0 0 var(--mantine-primary-color-filled);
}

/* A number filter and the cross that empties it read as one control: the box takes the room it
   can and the cross sits at its trailing end, outside the box rather than over its last digit. */
[data-grid-engine] .df-grid-number-filter { display:flex; align-items:center; gap:2px; width:100% }
[data-grid-engine] .df-grid-number-filter > input { flex:1 1 auto; min-width:0; width:auto }
/* The sign itself, in the colour the search box's own cross uses: the button chrome boxed it into
   something heavier than the cross sitting one column over. */
[data-grid-engine] .df-grid-number-filter > .df-grid-filter-clear {
  flex:0 0 auto; background:none; border:0; padding:0; width:1rem; min-width:1rem; height:1rem;
  font-size:0.875rem; line-height:1; cursor:pointer; color:var(--mantine-primary-color-filled);
}

/* The trailing column takes whatever width the real columns leave, so they keep the widths they
   were given instead of being stretched across the grid. It holds nothing and is never a target,
   but it draws its neighbours' rules so the header and row lines run the grid's full width. */
[data-grid-engine] [data-grid-filler] { padding:0 }
[data-grid-engine] tbody td[data-grid-filler] { border-bottom:1px solid var(--mantine-color-default-border,#ddd) }

/* Export: one button with its caret on the trailing edge, and a card of formats below it. */
[data-grid-engine] .df-grid-export-menu { position:relative }
[data-grid-engine] .df-grid-export-toggle { list-style:none }
[data-grid-engine] .df-grid-export-toggle::-webkit-details-marker { display:none }
[data-grid-engine] .df-grid-export-toggle::after {
  content:''; width:0.375rem; height:0.375rem; margin-inline-start:0.125rem;
  border-right:1.5px solid currentColor; border-bottom:1.5px solid currentColor;
  transform:translateY(-2px) rotate(45deg); transition:transform 120ms ease;
}
[data-grid-engine] .df-grid-export-menu[open] .df-grid-export-toggle::after { transform:translateY(1px) rotate(-135deg) }
/* Above the sticky header and its loading bar (30 and 31), which the list drops down over. */
[data-grid-engine] .df-grid-export-list {
  position:absolute; right:0; top:calc(100% + 4px); z-index:40; margin:0; padding:4px; list-style:none;
  min-width:max-content; background:var(--mantine-color-body,white);
  border:1px solid var(--df-ctl-border); border-radius:var(--df-ctl-radius); box-shadow:var(--mantine-shadow-md);
}
.df-grid-export {
  display:flex; align-items:center; gap:var(--mantine-spacing-xs);
  padding:0.375rem var(--mantine-spacing-xs); border-radius:var(--df-ctl-radius);
  background:none; color:inherit; border:0; width:100%; white-space:nowrap; cursor:pointer;
  font-size:var(--mantine-font-size-sm);
}
.df-grid-export:hover { background:var(--mantine-color-default-hover) }

/* Floating panels (column chooser) */
[data-grid-engine] .df-grid-popup {
  border:1px solid var(--df-ctl-border); border-radius:var(--mantine-radius-md); box-shadow:var(--mantine-shadow-lg);
}
[data-grid-engine] .df-grid-panel { background:var(--mantine-color-default-hover); border-bottom:1px solid var(--df-ctl-border) }
[data-grid-engine] .df-grid-popup.df-grid-panel { background:var(--mantine-color-body,white); border-bottom:0 }
/* The column chooser: a narrow list of names, each with its controls on the same line. */
[data-grid-engine] .df-grid-columns {
  background:transparent; border-bottom:0; display:flex; flex-direction:column; gap:8px;
  padding:0.625rem; width:min(18rem,92vw); box-sizing:border-box;
}
[data-grid-engine] .df-grid-columns-search { width:100% }
/* The chooser is a list to read down, so its per-row controls drop to the height of the line they
   sit on: at the toolbar's control height every name stood a button's height from the next. */
[data-grid-engine] .df-grid-columns-list {
  max-height:min(24rem,50vh); overflow:auto; overscroll-behavior:contain; --df-ctl-h:1.5rem;
}
[data-grid-engine] .df-grid-columns-row { display:flex; align-items:center; gap:4px; padding:2px 0 }
/* The name fills the row so every column's controls line up down the trailing edge, and it runs
   onto a second line rather than being cut: in a language that spells a column out, an ellipsis
   left several names reading alike with no way to tell them apart. */
[data-grid-engine] .df-grid-columns-row label {
  flex:1 1 auto; min-width:0; display:flex; align-items:center; gap:6px;
  white-space:normal; overflow-wrap:anywhere;
}
[data-grid-engine] .df-grid-columns-row label > input { flex:none }
/* The aggregate select is the one control that keeps its place at the end of the row. */
[data-grid-engine] .df-grid-columns-row .df-grid-columns-aggregate { margin-inline-start:auto }
[data-grid-engine] .df-grid-columns-aggregate { width:5rem; padding-inline:0.375rem }
[data-grid-engine] .df-grid-panel button[aria-pressed=true] {
  background:var(--mantine-primary-color-filled); border-color:var(--mantine-primary-color-filled); color:var(--mantine-color-white);
}
/* Both carry the panel and element in the selector: the shared control rule above names them too,
   and a plain class loses to it, which left the call to action looking like every other button. */
[data-grid-engine] .df-grid-panel button.df-grid-primary {
  background:var(--mantine-primary-color-filled); border-color:var(--mantine-primary-color-filled); color:var(--mantine-color-white);
}
[data-grid-engine] .df-grid-panel button.df-grid-primary:hover:not(:disabled) {
  background:var(--mantine-primary-color-filled-hover); border-color:var(--mantine-primary-color-filled-hover);
}
/* Both the panel and the element, because the shared control rule above names them too and its
   0.75rem side padding beat a plain class - in a button one control tall that padding met in the
   middle and squeezed the icon inside it to nothing, which is why the move arrows showed as two
   empty circles. */
[data-grid-engine] :is([data-grid-toolbar],[data-grid-footer],.df-grid-panel) button.df-grid-icon-btn,
[data-grid-engine] .df-grid-icon-btn {
  width:var(--df-ctl-h); min-width:var(--df-ctl-h); padding:0; font-size:1rem; line-height:1;
}
[data-grid-engine] .df-grid-icon-btn > svg { flex:none }
/* The row's drill-down control is the sign itself: a bare button, since the browser's own chrome
   boxed it into something that read as heavier than the row it belongs to. */
[data-grid-engine] tbody button.df-grid-detail-toggle {
  background:none; border:0; padding:0; width:1.5rem; height:1.5rem; border-radius:var(--df-ctl-radius);
  display:inline-flex; align-items:center; justify-content:center;
  font-size:1rem; line-height:1; color:var(--mantine-color-text); cursor:pointer;
}
[data-grid-engine] tbody button.df-grid-detail-toggle:hover { background:var(--mantine-color-default-hover) }
/* Destructive action - clearing every filter condition at once. */
[data-grid-engine] .df-grid-panel button.df-grid-danger { color:var(--df-danger); border-color:var(--df-danger) }
[data-grid-engine] .df-grid-panel button.df-grid-danger:hover:not(:disabled) {
  background:var(--df-danger); border-color:var(--df-danger); color:var(--mantine-color-white);
}

/* The header's three-dot button: quiet until the header is hovered or it is itself the focus,
   so a row of them does not read as louder than the column names they belong to. */
[data-grid-engine] .df-grid-column-menu-btn {
  flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center;
  width:1.25rem; height:1.25rem; padding:0; margin-inline-start:2px;
  border:0; background:none; color:var(--mantine-color-dimmed); border-radius:var(--df-ctl-radius);
  opacity:0; transition:opacity 120ms ease; cursor:pointer;
}
[data-grid-engine] th:hover .df-grid-column-menu-btn,
[data-grid-engine] .df-grid-column-menu-btn:focus-visible,
[data-grid-engine] .df-grid-column-menu-btn[aria-expanded=true] { opacity:1 }
[data-grid-engine] .df-grid-column-menu-btn:hover { background:var(--mantine-color-default-hover); color:var(--mantine-color-text) }
/* The menu itself: one action a line, full width, so it reads as a list rather than a toolbar. */
[data-grid-engine] .df-grid-column-menu {
  background:transparent; border-bottom:0; display:flex; flex-direction:column;
  padding:0.25rem; width:max-content; min-width:11rem; max-width:18rem; box-sizing:border-box;
}
[data-grid-engine] .df-grid-panel.df-grid-column-menu button:not(.df-grid-export) {
  justify-content:flex-start; width:100%; gap:8px; border:0; background:none;
  white-space:nowrap; text-align:start; color:var(--mantine-color-text);
}
[data-grid-engine] .df-grid-panel.df-grid-column-menu button:not(.df-grid-export):hover:not(:disabled) {
  background:var(--mantine-color-default-hover);
}
/* The current sort, operator or pin: a tint and a weight, not the filled primary a panel's
   toggle buttons take, which in a list of actions reads as a button rather than a choice. */
[data-grid-engine] .df-grid-panel.df-grid-column-menu button[aria-pressed=true]:not(.df-grid-export) {
  background:color-mix(in srgb,var(--mantine-primary-color-filled) 12%,transparent);
  border-color:transparent; color:var(--mantine-primary-color-filled); font-weight:500;
}
[data-grid-engine] .df-grid-column-menu hr { margin:0.25rem 0; border:0; border-top:1px solid var(--df-ctl-border) }
[data-grid-engine] .df-grid-column-menu-head {
  padding:0.25rem 0.5rem; font-size:var(--mantine-font-size-xs); color:var(--mantine-color-dimmed);
  text-transform:uppercase; letter-spacing:0.04em;
}

/* The filter list floating off the Filters button: the popover already draws the box around it. */
/* One width whatever the conditions in it say, so adding a row or picking a longer operator does
   not resize the card under the pointer. */
[data-grid-engine] .df-grid-dialog {
  background:transparent; border-bottom:0; display:flex; flex-direction:column; gap:4px;
  align-items:flex-start; padding:0.5rem; width:min(36rem,92vw); box-sizing:border-box;
  max-height:min(28rem,60vh); overflow:auto;
}
[data-grid-engine] .df-grid-dialog > div { width:100% }
/* A condition on one line: the three fields share the width evenly and may each shrink, while the
   button that drops the condition keeps its size at the end. */
[data-grid-engine] .df-grid-dialog-row {
  display:flex; gap:6px; padding:4px; flex-wrap:nowrap; align-items:center;
}
[data-grid-engine] .df-grid-dialog-row > :is(select,div) { flex:1 1 0; min-width:0 }
/* The operator names are short, so the middle field takes only the room they need and leaves the
   rest to the column and the value, which carry the longer text. */
[data-grid-engine] .df-grid-dialog-row > select:nth-of-type(2) { flex:0 1 9rem }
/* The value keeps room for the longest text it holds, a date with a time, and no more. Growing
   with the row left a date picker half empty while the column name beside it was cut short. */
[data-grid-engine] .df-grid-dialog-row > div { flex:0 1 13rem }
[data-grid-engine] .df-grid-dialog-row > button { flex:0 0 auto }
/* A date picker holds its text in a button, which does not clip it, so a long format such as
   MM/DD/YYYY hh:mm:ss spilled past the box and over the calendar icon beside it. */
[data-grid-engine] .mantine-Input-input[data-dates-input] { overflow:hidden; white-space:nowrap }
[data-grid-engine] .mantine-Input-input[data-dates-input] > * {
  display:block; flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
}
[data-grid-engine] .df-grid-dialog-actions {
  display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap; width:100%;
  margin-top:0.75rem; padding-top:0.75rem; border-top:1px solid var(--df-ctl-border);
}
[data-grid-engine] .df-grid-dialog-spacer { flex:1 1 auto }

/* A placeholder for a cell whose value has not arrived yet. */
[data-grid-engine] .df-grid-skeleton {
  display:block; height:0.7em; width:70%; border-radius:4px;
  background:linear-gradient(90deg,var(--df-ctl-border) 25%,var(--mantine-color-body,#fff) 50%,var(--df-ctl-border) 75%);
  background-size:200% 100%; animation:df-grid-shimmer 1.4s linear infinite;
}
[data-grid-engine] tr:nth-child(even) .df-grid-skeleton { width:52% }
[data-grid-engine] tr:nth-child(3n) .df-grid-skeleton { width:84% }
@keyframes df-grid-shimmer { from { background-position:200% 0 } to { background-position:-200% 0 } }
@media (prefers-reduced-motion:reduce) {
  [data-grid-engine] .df-grid-skeleton { animation:none }
}

/* Nothing to show: centred in the grid body, across it and down it. The message is a block after
   the table, so on its own it sits just under the header; the scroller becomes a column only while
   it is showing, which lets the message take the height the rows would have filled. */
[data-grid-engine] [data-grid-scroll][data-empty] { display:flex; flex-direction:column }
[data-grid-engine] [data-grid-scroll][data-empty] > table { flex:0 0 auto }
[data-grid-engine] .df-grid-empty {
  flex:1 1 auto; min-height:6rem;
  display:flex; align-items:center; justify-content:center; text-align:center;
  padding:1rem; color:var(--mantine-color-dimmed); position:sticky; left:0;
}

/* A control with a section keeps the room Mantine reserves for it, which the shared padding
   above would otherwise take back and sit the text under the icon. */
[data-grid-engine] .mantine-Input-wrapper[data-with-left-section] .mantine-Input-input {
  padding-inline-start:var(--input-padding-inline-start);
}
[data-grid-engine] .mantine-Input-wrapper[data-with-right-section] .mantine-Input-input {
  padding-inline-end:var(--input-padding-inline-end);
}

/* A Mantine control draws its own box and holds a search field, pills and a clear button
   inside it; the shared rule above would box each of those a second time. */
[data-grid-engine] :is([data-grid-toolbar],[data-grid-footer],.df-grid-panel,thead)
  .mantine-Input-wrapper :is(.mantine-Input-input,.mantine-Input-section) :is(input,button) {
  height:auto; min-height:0; padding:0; margin:0; border:0; background:transparent; border-radius:0;
}
/* The search field inside a multi-select holds a floor wide enough to wrap the chosen
   values onto a second row inside a bar-sized control. */
[data-grid-engine] .mantine-MultiSelect-inputField { min-width:2rem }
/* A selected value's remove button keeps the close button's own default size, which is
   half as tall again as the pill it sits in. */
[data-grid-engine] .mantine-Pill-remove {
  --cb-icon-size:65%; flex:none; width:0.875rem; min-width:0; height:0.875rem;
}

/* Footer: one right-aligned run of controls, so the page box no longer floats off on its own. */
[data-grid-engine] [data-grid-footer] { border-top:1px solid var(--df-ctl-border) }
[data-grid-engine] .df-grid-page-label {
  color:var(--mantine-color-dimmed); font-size:var(--mantine-font-size-sm);
  white-space:nowrap; display:inline-flex; align-items:center;
}
/* The grab area for resizing, with a divider in it: without one the column edge gives no
   sign that it can be dragged. */
/* The handle stays grabbable down the whole cell, but the line it draws only divides the titles:
   running it past them boxed each filter field in and made the header read as a grid of its own. */
/* The grab area covers the cell, but the line starts where the title does: the cell's own top
   padding above it left the line stopping short of the filter and opened a gap under it. */
[data-grid-engine] .df-grid-col-resizer {
  position:absolute; inset-block:0; right:0; width:9px; cursor:col-resize;
  display:flex; align-items:flex-start; justify-content:center;
  padding-top:var(--df-grid-cell-pad-y);
}
[data-grid-engine] .df-grid-col-resizer::before {
  content:''; width:1px; height:var(--df-grid-header-title-h,2.25rem);
  background:var(--df-ctl-border); transition:background 120ms ease,width 120ms ease;
}
[data-grid-engine] .df-grid-col-resizer:is(:hover,:focus-visible,:active)::before {
  width:2px; background:var(--mantine-primary-color-filled);
}
[data-grid-engine] .df-grid-col-resizer:focus-visible { outline:none }
/* While dragging, the handle itself is the guide and follows the pointer, so it must not animate. */
[data-grid-engine] .df-grid-col-resizer[data-resizing] { z-index:3 }
[data-grid-engine] .df-grid-col-resizer[data-resizing] { padding-top:0 }
[data-grid-engine] .df-grid-col-resizer[data-resizing]::before {
  width:2px; height:100%; background:var(--mantine-primary-color-filled); transition:none;
}
/* The drag handle's grip, so a row in the column list reads as something to pick up. */
[data-grid-engine] .df-grid-columns-grip {
  display:flex; align-items:center; color:var(--mantine-color-dimmed); cursor:grab;
}
[data-grid-engine] .df-grid-columns-row[aria-grabbed=true] { opacity:0.5 }

[data-grid-engine] .df-grid-page-input { width:3.25rem; text-align:center }
/* A toolbar filter's caption names its field, so it reads a step lighter than the bold the
   surrounding toolbar text would otherwise give it - still emphasised, just not a heading. */
[data-grid-engine] [data-grid-toolbar] .mantine-InputWrapper-label { font-weight:500 }
/* How many conditions are filtering the rows, on the button that opens them. */
[data-grid-engine] .df-grid-badge {
  display:inline-flex; align-items:center; justify-content:center; min-width:1.125rem; height:1.125rem;
  margin-inline-start:0.25rem; padding-inline:0.25rem; border-radius:999px;
  /* border-box keeps the padding inside the 1.125rem, so a single digit sits in a circle rather
     than an oval the padding has stretched sideways; it still grows for a two-digit count. */
  box-sizing:border-box;
  background:var(--mantine-primary-color-filled); color:var(--mantine-primary-color-contrast,#fff);
  font-size:0.6875rem; font-weight:600; line-height:1; font-variant-numeric:tabular-nums;
}
/* The step arrows are the glyph itself, so they need the room to read at a glance rather than
   the font size the labels beside them use. The footer is named in the selector because the
   shared control rule above names it too, and a plain class loses to it. */
[data-grid-engine] [data-grid-footer] button.df-grid-page-step {
  width:var(--df-ctl-h); padding:0; font-size:1.5rem; line-height:1;
}
/* Jump to page ends in a call to action, so it wears the filled primary the panels' Apply does
   rather than the plain outline every other control in the footer carries. */
[data-grid-engine] [data-grid-footer] .df-grid-jump button:not(:disabled) {
  background:var(--mantine-primary-color-filled); border-color:var(--mantine-primary-color-filled);
  color:var(--mantine-color-white);
}
[data-grid-engine] [data-grid-footer] .df-grid-jump button:hover:not(:disabled) {
  background:var(--mantine-primary-color-filled-hover); border-color:var(--mantine-primary-color-filled-hover);
}
[data-grid-engine] [data-grid-footer] .df-grid-jump { display:flex; align-items:center; gap:0.375rem }

[data-grid-engine] .df-grid-resizer .split-resizer-grip { width:3rem; height:4px; border-radius:var(--mantine-radius-sm); background:var(--mantine-color-default-border) }
[data-grid-engine] .df-grid-resizer:is(:hover,:focus-visible) .split-resizer-grip { background:var(--mantine-primary-color-filled) }
[data-grid-engine] .df-grid-resizer:focus-visible { outline:2px solid var(--mantine-primary-color-filled); outline-offset:2px }
`
	});
}

// src/lib/styles.js
function FrameworkStyles() {
	const nonce = useMantineStyleNonce();
	return /* @__PURE__ */ jsx("style", {
		href: "df-base-v1",
		precedence: "df-base",
		nonce: nonce?.(),
		children: `
/* Mantine marks the chosen option data-checked but tints only the keyboard-active one, so the
   current choice would read as a tick alone. Tint the chosen option instead. */
[data-combobox-option][data-checked] {
  background:var(--mantine-primary-color-light);
  color:var(--mantine-primary-color-light-color);
  font-weight:500;
}

/* Record forms read at the label's size: Mantine's small control text next to a 1rem bold label
   made the value look like a caption. Grids and toolbars keep their own compact scale. */
.df-form :is(.mantine-Input-input,.mantine-InputBase-input) { font-size:var(--mantine-font-size-md) }

/* A long record form scrolls the page away from its Save/Cancel row, so pin that row to the top.
   An app with a fixed header sets --df-form-actions-top to its height, on the scrolling content
   rather than the body, so a form in a portalled modal still pins to the modal's own top edge. */
.df-form-actions {
  position:sticky; top:var(--df-form-actions-top,0px); z-index:5;
  margin:-16px -16px 8px; padding:12px 16px;
  background:var(--mantine-color-body);
  border-bottom:1px solid var(--mantine-color-default-border);
}
`
	});
}

// src/lib/theme.js
const frameworkTheme = createTheme({
	primaryColor: "blue",
	primaryShade: 6,
	colors: {
		blue: [
			"#e7f3ff",
			"#cfe7ff",
			"#a4d1ff",
			"#72b6fa",
			"#469bf1",
			"#2886e4",
			"#1976d2",
			"#1464b5",
			"#10559c",
			"#094583"
		],
		green: [
			"#e8f5e9",
			"#c8e6c9",
			"#a5d6a7",
			"#81c784",
			"#66bb6a",
			"#43a047",
			"#2e7d32",
			"#27702b",
			"#216526",
			"#1b5e20"
		],
		red: [
			"#ffebee",
			"#ffcdd2",
			"#ef9a9a",
			"#e57373",
			"#ef5350",
			"#e53935",
			"#d32f2f",
			"#c62828",
			"#b32828",
			"#b71c1c"
		],
		cyan: [
			"#e1f5fe",
			"#b3e5fc",
			"#81d4fa",
			"#4fc3f7",
			"#29b6f6",
			"#039be5",
			"#0288d1",
			"#0277bd",
			"#01619b",
			"#01579b"
		],
		orange: [
			"#fff3e0",
			"#ffe0b2",
			"#ffcc80",
			"#ffb74d",
			"#ffa726",
			"#fb8c00",
			"#ed6c02",
			"#e65100",
			"#d84315",
			"#bf360c"
		]
	},
	fontFamily: "Roboto, \"Helvetica Neue\", Arial, sans-serif",
	fontSizes: {
		xs: "0.75rem",
		sm: "0.875rem",
		md: "1rem",
		lg: "1.125rem",
		xl: "1.25rem"
	},
	headings: { sizes: {
		h1: { fontSize: "2.1875rem" },
		h2: { fontSize: "1.8125rem" },
		h3: { fontSize: "1.5rem" },
		h4: { fontSize: "1.25rem" },
		h5: { fontSize: "1rem" },
		h6: { fontSize: "0.875rem" }
	} },
	defaultRadius: "sm",
	radius: { xs: "0.25rem" },
	spacing: {
		xs: "0.5rem",
		sm: "0.75rem",
		md: "1rem",
		lg: "1.5rem",
		xl: "2rem"
	},
	components: {
		Button: { defaultProps: {
			size: "sm",
			radius: "md"
		} },
		Select: { defaultProps: { withCheckIcon: false } },
		MultiSelect: { defaultProps: { withCheckIcon: false } },
		Autocomplete: { defaultProps: { withCheckIcon: false } },
		Tooltip: { defaultProps: { zIndex: layers.tooltip } },
		Menu: { defaultProps: { zIndex: layers.popover } }
	},
	other: {
		secondary: "indigo",
		success: "green",
		warning: "orange",
		danger: "red",
		info: "cyan"
	}
});
function designColors(theme) {
	const shade = typeof theme.primaryShade === "number" ? theme.primaryShade : theme.primaryShade.light;
	const tone = (name) => theme.colors[name]?.[shade] ?? DEFAULT_THEME.colors.blue[6];
	const roles = {
		...frameworkTheme.other,
		...theme.other
	};
	return {
		primary: tone(theme.primaryColor),
		secondary: tone(roles.secondary),
		success: tone(roles.success),
		warning: tone(roles.warning),
		danger: tone(roles.danger),
		info: tone(roles.info),
		text: theme.black,
		muted: theme.colors.gray[6]
	};
}
function cssVariablesResolver(theme) {
	const colors = designColors(theme);
	return {
		variables: {
			...Object.fromEntries(Object.entries(colors).map(([role, color]) => ["--df-" + role, color])),
			"--df-font-size-compact": "calc(var(--mantine-font-size-xs) - 0.0625rem)",
			"--df-font-size-label": "calc((var(--mantine-font-size-xs) + var(--mantine-font-size-sm)) / 2)",
			"--df-font-size-display": "calc(var(--mantine-h1-font-size) * 1.15)",
			"--df-input-height": "calc(2.25rem * var(--mantine-scale))"
		},
		light: {
			"--df-text": "var(--mantine-color-text)",
			"--df-muted": "var(--mantine-color-dimmed)"
		},
		dark: {
			"--df-text": "var(--mantine-color-text)",
			"--df-muted": "var(--mantine-color-dimmed)"
		}
	};
}
function FrameworkProvider({ children, theme, locale = "en", ...props }) {
	const resolved = useMemo(() => theme ? mergeThemeOverrides(frameworkTheme, theme) : frameworkTheme, [theme]);
	return /* @__PURE__ */ jsxs(MantineProvider, {
		theme: resolved,
		cssVariablesResolver,
		...props,
		children: [/* @__PURE__ */ jsx(FrameworkStyles, {}), /* @__PURE__ */ jsx(DatesProvider, {
			settings: { locale },
			children
		})]
	});
}

// src/lib/components/ThemeBoundary.js
function ThemeBoundary({ children }) {
	return useContext(MantineContext) ? children : /* @__PURE__ */ jsx(FrameworkProvider, { children });
}

// src/lib/components/Grid/tableGroups.js
function aggregateValues(records, model, functions, columns) {
	const result = {};
	const byField = columns instanceof Map ? columns : new Map(columns.map((column) => [column.field, column]));
	for (const [field, name] of Object.entries(model)) {
		const column = byField.get(field);
		if (!column) continue;
		const fn = functions?.[name];
		const values = records.map((record) => fn?.getCellValue ? fn.getCellValue({
			row: record.original,
			field,
			value: record.getValue(field)
		}) : record.getValue(field));
		if (fn?.apply) {
			result[field] = fn.apply({
				values,
				field,
				column,
				groupId: null
			});
			continue;
		}
		if (name === "size") {
			result[field] = values.length;
			continue;
		}
		const numbers = values.filter((value) => value != null && value !== "").map(Number).filter(Number.isFinite);
		if (!numbers.length) continue;
		if (name === "min" || name === "max") result[field] = numbers.reduce((a, b) => Math[name](a, b));
		if (name === "sum" || name === "avg") {
			const sum = numbers.reduce((a, b) => a + b, 0);
			result[field] = name === "avg" ? sum / numbers.length : sum;
		}
	}
	return result;
}
const groupKey = (value) => value instanceof Date ? value.getTime() : typeof value === "object" ? JSON.stringify(value) : value;
function localGroups(records, options, path = []) {
	const field = options.fields[path.length];
	if (!field && !options.treePath) return records;
	const buckets = /* @__PURE__ */ new Map();
	const ordered = [];
	for (const record of records) {
		const hierarchy = options.treePath?.(record.original);
		const value = hierarchy ? path.length < hierarchy.length - 1 ? hierarchy[path.length] : null : record.getValue(field);
		if (value == null) {
			ordered.push(record);
			continue;
		}
		const key = groupKey(value);
		if (!buckets.has(key)) {
			const group = {
				field,
				key,
				value,
				members: []
			};
			buckets.set(key, group);
			ordered.push(group);
		}
		buckets.get(key).members.push(record);
	}
	return ordered.map((entry) => {
		if (!entry.members) return entry;
		const { key, value, members } = entry;
		const next = [...path, [field, key]];
		return {
			id: JSON.stringify(next),
			group: true,
			depth: path.length,
			value,
			field,
			count: members.length,
			summary: aggregateValues(members, options.model, options.functions, options.columns),
			children: localGroups(members, options, next)
		};
	});
}
function serverGroups(records, field) {
	const groups = /* @__PURE__ */ new Map();
	const roots = [];
	for (const record of records) {
		const row = record.original;
		const value = row[field];
		if (value == null) {
			roots.push(record);
			continue;
		}
		if (!groups.has(value)) {
			const group = {
				id: "__group__" + value,
				group: true,
				depth: 0,
				field,
				value,
				children: []
			};
			groups.set(value, group);
			roots.push(group);
		}
		const group = groups.get(value);
		if (row.__isGroupRow) {
			group.summary = row;
			group.count = row.childrenCount;
		} else group.children.push(record);
	}
	return roots;
}
function groupRows(records, options) {
	if (!options.fields.length && !options.treePath) return records;
	if (options.serverField) return serverGroups(records, options.serverField);
	const columns = new Map(options.columns.map((column) => [column.field, column]));
	return localGroups(records, {
		...options,
		columns
	});
}
function isGroupExpanded(row, expansion, defaultDepth = 0) {
	return expansion[row.id] ?? (defaultDepth === -1 || row.depth < defaultDepth);
}
function expandRows(roots, expansion, defaultDepth = 0) {
	const rows = [];
	for (const row of roots) {
		if (!row.group) {
			rows.push(row);
			continue;
		}
		const expanded = isGroupExpanded(row, expansion, defaultDepth);
		rows.push({
			...row,
			expanded
		});
		if (expanded) rows.push(...expandRows(row.children, expansion, defaultDepth));
	}
	return rows;
}
function columnBands(groups, columns) {
	const paths = /* @__PURE__ */ new Map();
	function visit(nodes, path) {
		for (const node of nodes) if (node.children) visit(node.children, [...path, node]);
		else paths.set(node.field, path);
	}
	visit(groups ?? [], []);
	const depth = Math.max(0, ...[...paths.values()].map((path) => path.length));
	return Array.from({ length: depth }, (_, level) => {
		const bands = [];
		for (const column of columns) {
			const node = paths.get(column.id)?.[level];
			const last = bands.at(-1);
			if (last && last.node === node) last.span++;
			else bands.push({
				node,
				key: column.id,
				span: 1
			});
		}
		return bands;
	});
}

// src/lib/components/Grid/filterOperators.js
const MultiValueTagInput = ({ item, applyValue, slotProps, colDef, placeholder }) => /* @__PURE__ */ jsx(TagsInput, {
	"aria-label": colDef?.headerName ?? item.field,
	value: Array.isArray(item.value) ? item.value.map(String) : [],
	placeholder,
	splitChars: [",", ";"],
	onPaste: (event) => {
		slotProps?.root?.onPaste?.(event);
		if (event.defaultPrevented) return;
		const values = splitFilterValues(event.clipboardData.getData("text"));
		if (!values.length) return;
		event.preventDefault();
		applyValue({
			...item,
			value: [.../* @__PURE__ */ new Set([...(item.value ?? []).map(String), ...values])]
		});
	},
	onChange: (value) => applyValue({
		...item,
		value
	})
});
const withMultiValueTagInput = (operators) => operators.map((op) => op.value === "isAnyOf" ? {
	...op,
	InputComponent: MultiValueTagInput
} : op);
const getStringOperatorsStartsWithFirst = () => {
	const operators = withMultiValueTagInput(getGridStringOperators());
	const startsWithIndex = operators.findIndex((op) => op.value === "startsWith");
	if (startsWithIndex <= 0) return operators;
	return [operators[startsWithIndex], ...operators.filter((op) => op.value !== "startsWith")];
};
const DEFAULT_FILTER_OPERATORS_BY_TYPE = {
	date: getGridDateOperators,
	dateTime: () => getGridDateOperators(true),
	string: getStringOperatorsStartsWithFirst,
	number: getGridNumericOperators,
	boolean: getGridBooleanOperators,
	singleSelect: getGridSingleSelectOperators
};
const resolveFilterOperators = ({ overrides, column }) => overrides.filterOperators ?? DEFAULT_FILTER_OPERATORS_BY_TYPE[overrides.type ?? column.type ?? "string"]?.() ?? getStringOperatorsStartsWithFirst();

// src/lib/components/Grid/tableLayout.js
function parseFilterValue(column, value) {
	if (Array.isArray(value)) return value.map((item) => parseFilterValue(column, item)).filter((item) => item != null);
	if (column.type !== "number" || value == null) return value;
	if (typeof value === "string" && !value.trim()) return void 0;
	const number = Number(value);
	return Number.isFinite(number) ? number : void 0;
}
function layoutFrom(state = {}, previous = {}) {
	const { columns = {}, pinnedColumns } = state;
	const widths = { ...previous.columnSizing };
	for (const [field, dimension] of Object.entries(columns.dimensions ?? {})) if (dimension.flex) delete widths[field];
	else if (dimension.width > 0) widths[field] = dimension.width;
	return {
		columnVisibility: columns.columnVisibilityModel ?? previous.columnVisibility ?? {},
		columnOrder: columns.orderedFields ?? previous.columnOrder ?? [],
		columnPinning: pinnedColumns ?? previous.columnPinning ?? {
			left: [],
			right: []
		},
		columnSizing: widths
	};
}
function columnState(table) {
	const { columnVisibility, columnPinning, columnSizing } = table.getState();
	const columns = table.getAllLeafColumns();
	const lookup = Object.fromEntries(columns.map((column) => [column.id, {
		...column.columnDef.meta,
		width: column.getSize()
	}]));
	const dimensions = Object.fromEntries(columns.map((column) => [column.id, {
		width: column.getSize(),
		flex: columnSizing[column.id] ? 0 : column.columnDef.meta.flex ?? 0
	}]));
	return {
		columns: {
			columnVisibilityModel: columnVisibility,
			orderedFields: columns.map((column) => column.id),
			dimensions
		},
		pinnedColumns: columnPinning,
		lookup
	};
}
const collator = new Intl.Collator(void 0, {
	numeric: true,
	sensitivity: "base"
});
function compareValues(a, b) {
	if (a == null || b == null) return (a != null) - (b != null);
	if (typeof a === "string" || typeof b === "string") return collator.compare(String(a), String(b));
	return (a > b) - (a < b);
}
const numberOrNull = (value) => value == null || value === "" || Number.isNaN(Number(value)) ? null : Number(value);
const compareNumbers = (a, b) => compareValues(numberOrNull(a), numberOrNull(b));
function cellValue(column, row, apiRef) {
	const raw = row[column.field];
	return column.valueGetter ? column.valueGetter(raw, row, column, apiRef) : raw;
}
const optionKey = (option) => option?.value ?? option?.LookupId ?? option;
const optionLabel = (option) => option?.label ?? option?.DisplayValue ?? String(optionKey(option));
function columnOptions(column, params) {
	const options = typeof column.valueOptions === "function" ? column.valueOptions({
		field: column.field,
		...params
	}) : column.valueOptions;
	return Array.isArray(options) ? options : [];
}
function displayValue(column, value, row, apiRef) {
	if (value == null) return "";
	if (column.valueFormatter) return column.valueFormatter(value, row, column, apiRef) ?? "";
	const option = columnOptions(column, { row }).find((item) => String(optionKey(item)) === String(value));
	if (option !== void 0) return optionLabel(option);
	return value instanceof Date ? value.toISOString() : value;
}
function filterRows(props) {
	const { rows, filterMode, filterModel, columns, apiRef } = props;
	if (filterMode === "server" || !filterModel?.items?.length) return rows;
	const filters = filterModel.items.flatMap((item) => {
		const column = columns.find((col) => col.field === item.field);
		if (!column) return [];
		const operator = props.resolveFilterOperators(column).find((op) => op.value === item.operator);
		const value = parseFilterValue(column, item.value);
		const parsed = column.valueParser && value != null ? Array.isArray(value) ? value.map((entry) => column.valueParser(entry, null, column, apiRef)) : column.valueParser(value, null, column, apiRef) : value;
		const apply = operator?.getApplyFilterFn?.({
			...item,
			value: parsed
		}, column);
		if (!apply) return [];
		return [(row) => apply(cellValue(column, row, apiRef), row, column, apiRef)];
	});
	if (!filters.length) return rows;
	return rows.filter((row) => filterModel.logicOperator === "or" ? filters.some((filter) => filter(row)) : filters.every((filter) => filter(row)));
}

// src/lib/components/Grid/listState.js
const STORAGE_PREFIX = "grid-list-state:";
const LIST_STATE_PARAM = "ls";
function currentSearchParams() {
	const hashQueryIndex = window.location.hash.indexOf("?");
	const search = hashQueryIndex !== -1 ? window.location.hash.slice(hashQueryIndex) : window.location.search;
	return new URLSearchParams(search);
}
function generateId() {
	return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
function readListState(id) {
	if (!id) return null;
	try {
		return JSON.parse(sessionStorage.getItem(STORAGE_PREFIX + id) ?? "null");
	} catch {
		return null;
	}
}
function writeListState(id, snapshot) {
	try {
		sessionStorage.setItem(STORAGE_PREFIX + id, JSON.stringify(snapshot));
	} catch {}
}
function stripListStateFromUrl() {
	const hashQueryIndex = window.location.hash.indexOf("?");
	const url = new URL(window.location.href);
	if (hashQueryIndex !== -1) {
		const params = new URLSearchParams(window.location.hash.slice(hashQueryIndex));
		if (!params.has("ls")) return;
		params.delete("ls");
		const query = params.toString();
		url.hash = `${window.location.hash.slice(0, hashQueryIndex)}${query ? `?${query}` : ""}`;
	} else {
		const params = new URLSearchParams(window.location.search);
		if (!params.has("ls")) return;
		params.delete("ls");
		url.search = params.toString();
	}
	window.history.replaceState(window.history.state, "", url);
}
function clearListState(id) {
	if (!id) return;
	try {
		sessionStorage.removeItem(STORAGE_PREFIX + id);
	} catch {}
}
function clearAllListState() {
	try {
		Object.keys(sessionStorage).forEach((key) => {
			if (key.startsWith(STORAGE_PREFIX)) sessionStorage.removeItem(key);
		});
	} catch {}
}
function isReload() {
	try {
		const [entry] = performance.getEntriesByType("navigation");
		if (entry) return entry.type === "reload";
	} catch {}
	return typeof performance !== "undefined" && performance.navigation?.type === 1;
}
if (typeof window !== "undefined" && isReload()) {
	clearAllListState();
	stripListStateFromUrl();
}

// src/lib/components/Grid/helper.js
const convertDefaultSort = (defaultSort, constants, sortRegex) => {
	if (typeof defaultSort !== constants.string) return [];
	return defaultSort.split(",").flatMap((sortField) => {
		sortRegex.lastIndex = 0;
		const sortInfo = sortRegex.exec(sortField);
		if (!sortInfo) return [];
		const [, field, direction = "ASC"] = sortInfo;
		return [{
			field: field.trim(),
			sort: direction.trim().toLowerCase()
		}];
	});
};
const ExportMenuItem = ({ tTranslate, tOpts, handleExport, contentType, type, isPivotExport = false, exportKey, icon }) => /* @__PURE__ */ jsx("li", {
	role: "none",
	children: /* @__PURE__ */ jsxs("button", {
		type: "button",
		role: "menuitem",
		className: "df-grid-export",
		onClick: handleExport,
		"data-type": type,
		"data-content-type": contentType,
		"data-is-pivot-export": isPivotExport,
		"data-export-key": exportKey,
		children: [icon, tTranslate(type, tOpts)]
	})
});
const CustomExportButton = ({ exportFormats, customExportOptions, renderMenu, ...props }) => {
	const exportItems = [
		exportFormats.csv !== false && /* @__PURE__ */ jsx(ExportMenuItem, {
			...props,
			icon: /* @__PURE__ */ jsx(IconGridDots, { size: 16 }),
			type: "CSV",
			contentType: "text/csv",
			exportKey: "csvExport"
		}, "csv"),
		exportFormats.excel !== false && /* @__PURE__ */ jsx(ExportMenuItem, {
			...props,
			icon: /* @__PURE__ */ jsx(IconTable, { size: 16 }),
			type: "Excel",
			contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			exportKey: "excelExport"
		}, "excel"),
		props.showPivotExportBtn && /* @__PURE__ */ jsx(ExportMenuItem, {
			...props,
			icon: /* @__PURE__ */ jsx(IconTable, { size: 16 }),
			type: "Excel With Pivot",
			contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			isPivotExport: true,
			exportKey: "pivotExport"
		}, "pivot"),
		exportFormats.xml !== false && /* @__PURE__ */ jsx(ExportMenuItem, {
			...props,
			icon: /* @__PURE__ */ jsx(IconCode, { size: 16 }),
			type: "XML",
			contentType: "text/xml",
			exportKey: "xmlExport"
		}, "xml"),
		exportFormats.html !== false && /* @__PURE__ */ jsx(ExportMenuItem, {
			...props,
			icon: /* @__PURE__ */ jsx(IconWorld, { size: 16 }),
			type: "HTML",
			contentType: "text/html",
			exportKey: "htmlExport"
		}, "html"),
		exportFormats.json !== false && /* @__PURE__ */ jsx(ExportMenuItem, {
			...props,
			icon: /* @__PURE__ */ jsx(IconBraces, { size: 16 }),
			type: "JSON",
			contentType: "application/json",
			exportKey: "jsonExport"
		}, "json"),
		Array.isArray(customExportOptions) && customExportOptions.map((item) => /* @__PURE__ */ jsx(ExportMenuItem, {
			...props,
			icon: item.icon || /* @__PURE__ */ jsx(IconTable, { size: 16 }),
			type: item.label || "Excel",
			exportKey: item.key,
			contentType: item.contentType || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			handleExport: item.handleExport || props.handleExport
		}, item.key || item.label || item.contentType))
	].flat().filter(Boolean);
	if (exportItems.length === 0) return null;
	return renderMenu(exportItems);
};
const signedNumberText = /^[+-]\d[\d.,\s'’]*(?:e[+-]?\d+)?\s?%?$/i;
const csvCell = (value, source) => {
	const raw = value == null ? "" : String(value);
	const text = !(typeof source === "number" && signedNumberText.test(raw)) && /^[=+\-@\t\r\n]/.test(raw) ? `'${raw}` : raw;
	return /[",\r\n]|^\s|\s$/.test(text) ? `"${text.replaceAll("\"", "\"\"")}"` : text;
};
const buildCsv = ({ columns, rows, apiRef }) => {
	const lines = [columns.map((column) => csvCell(column.headerName ?? column.field))];
	for (const row of rows) lines.push(columns.map((column) => {
		const value = cellValue(column, row, apiRef);
		const shown = displayValue(column, value, row, apiRef);
		return csvCell(shown, value);
	}));
	return "﻿" + lines.map((line) => line.join(",")).join("\r\n");
};
const downloadText = (fileName, text, type = "text/csv;charset=utf-8") => {
	const url = URL.createObjectURL(new Blob([text], { type }));
	const link = document.createElement("a");
	link.href = url;
	link.download = fileName;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 100);
};
const getDefaultOperator = (type, customOperator) => {
	if (customOperator) return customOperator;
	switch (type) {
		case "string": return "startsWith";
		case "number": return "=";
		case "date":
		case "dateTime": return "is";
		case "boolean": return "is";
		case "select":
		case "lookup": return "isAnyOf";
		default: return "startsWith";
	}
};
const areEqual = (prevProps = {}, nextProps = {}) => {
	let equal = true;
	for (const o in prevProps) if (prevProps[o] !== nextProps[o]) equal = false;
	for (const o in nextProps) if (!(o in prevProps)) equal = false;
	return equal;
};
/**
* Height for a split panel being dragged, clamped so neither side can be dragged out of existence.
* `delta` is the pixels the handle has moved since the drag started - negative is upwards, which
* grows the panel, so it subtracts.
*
* The parent's floor wins when the container is too short to honour both: the panel gets squeezed to
* its own minimum rather than the clamp inverting and jumping the handle.
*/
const clampSplitHeight = ({ startHeight, delta, containerHeight, minPanelHeight, minSiblingHeight }) => {
	const maxHeight = Math.max(containerHeight - minSiblingHeight, minPanelHeight);
	return Math.min(Math.max(startHeight - delta, minPanelHeight), maxHeight);
};

// src/lib/components/Grid/TableControls.js
const localFormats = (formats) => ({
	csv: formats?.csv,
	excel: formats?.excel,
	xml: false,
	html: false,
	json: false
});
const PopupSurface = ({ className, children }) => /* @__PURE__ */ jsx(ThemeBoundary, { children: /* @__PURE__ */ jsx("div", {
	"data-grid-engine": "tanstack",
	children: /* @__PURE__ */ jsx("div", {
		className: `df-grid-panel ${className}`,
		children
	})
}) });
const operatorKey = (prefix, value) => prefix + String(value).charAt(0).toUpperCase() + String(value).slice(1);
const capitalizeFirst = (text) => text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
const spaceCamelCase = (value) => String(value).replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase();
const operatorLabel = (op, locale = {}) => {
	if (!op) return "";
	return op.label ?? locale[operatorKey("filterOperator", op.value)] ?? spaceCamelCase(op.value);
};
const headerOperatorLabel = (op, locale = {}) => {
	if (!op) return "";
	return op.headerLabel ?? locale[operatorKey("headerFilterOperator", op.value)] ?? capitalizeFirst(operatorLabel(op, locale));
};
function describeFilters({ items = [], logicOperator, quickFilterValues }, scope, columns, resolveOperators, locale) {
	const describe = ({ field, type, operator: name, value }) => {
		const column = columns.find((item) => item.field === field);
		const kind = column?.type ?? type;
		const operator = (column && resolveOperators(column).find((item) => item.value === name)) ?? { value: name };
		const caption = (column?.headerName ?? spaceCamelCase(field)) + " " + operatorLabel(operator, locale);
		const values = [value].flat().filter((item) => item != null && item !== "");
		if (operator.requiresFilterValue === false) return caption;
		if (!values.length || kind === "date" || kind === "dateTime") return null;
		const options = kind === "singleSelect" ? columnOptions(column) : [];
		return caption + " " + values.map((item) => {
			if (kind === "boolean") return ["1", "true"].includes(String(item)) ? locale.filterValueTrue : locale.filterValueFalse;
			const option = options.find((entry) => String(optionKey(entry)) === String(item));
			return option === void 0 ? item : optionLabel(option);
		}).join(", ");
	};
	const chosen = items.map(describe).filter(Boolean);
	return [
		...logicOperator === "or" ? [chosen.join(" " + (locale.filterPanelOperatorOr ?? "or").toLowerCase() + " ")] : chosen,
		quickFilterValues?.join(" "),
		...scope.map(describe)
	].filter(Boolean);
}
const ClearableNumber = ({ value, onClear, clearLabel, ...rest }) => /* @__PURE__ */ jsxs("span", {
	className: "df-grid-number-filter",
	children: [/* @__PURE__ */ jsx("input", {
		type: "number",
		value,
		...rest
	}), value !== "" && value != null && /* @__PURE__ */ jsx("button", {
		className: "df-grid-filter-clear",
		type: "button",
		"aria-label": clearLabel ?? "Clear",
		title: clearLabel ?? "Clear",
		onClick: onClear,
		children: "×"
	})]
});
const orderedColumns = (columns, order) => {
	if (!order?.length) return columns;
	const byId = new Map(columns.map((column) => [column.id, column]));
	const placed = order.map((id) => byId.get(id)).filter(Boolean);
	const placedIds = new Set(placed.map((column) => column.id));
	return [...placed, ...columns.filter((column) => !placedIds.has(column.id))];
};
const withOperator = (items, { field, type }, operator) => {
	const current = items.find((item) => item.field === field);
	const previous = operator.requiresFilterValue !== false && !["isEmpty", "isNotEmpty"].includes(operator.value) ? current?.value : void 0;
	const value = operator.value === "isAnyOf" ? Array.isArray(previous) ? previous : previous == null || previous === "" ? [] : [previous] : Array.isArray(previous) ? previous[0] ?? "" : previous ?? "";
	const item = {
		id: current?.id ?? field,
		field,
		type,
		operator: operator.value,
		value
	};
	return current ? items.map((entry) => entry.field === field ? item : entry) : [...items, item];
};
function ColumnControls({ table, toolbar, view, props, panel, setPanel }) {
	const { tTranslate, tOpts, effectivePermissions: permissions, clearFilters, handleExport, model } = toolbar;
	const label = (key) => tTranslate(key, tOpts);
	const hasValue = (value) => Array.isArray(value) ? value.length > 0 : value !== void 0 && value !== null && value !== "";
	const activeFilterCount = (props.filterModel?.items ?? []).filter((item) => {
		const column = props.columns?.find((col) => col.field === item.field);
		return (column && toolbar.resolveFilterOperators(column).find((op) => op.value === item.operator))?.requiresFilterValue === false || hasValue(item.value);
	}).length;
	const [open, setOpen] = useState(false);
	const filtersOpen = Boolean(panel);
	const setFiltersOpen = (next) => setPanel(next ? {} : null);
	const [search, setSearch] = useState("");
	const [dragIndex, setDragIndex] = useState(null);
	const movable = orderedColumns(table.getAllLeafColumns(), table.getState().columnOrder);
	const reorder = (from, to) => {
		if (from === to || to < 0 || to >= movable.length) return;
		const order = movable.map((col) => col.id);
		order.splice(to, 0, ...order.splice(from, 1));
		table.setColumnOrder(order);
	};
	const move = (index, delta) => reorder(index, index + delta);
	const pickerPress = useRef(false);
	useEffect(() => {
		const mark = (event) => {
			pickerPress.current = !!event.target?.closest?.("[role=listbox],[role=option],.mantine-Popover-dropdown");
			if (pickerPress.current) setTimeout(() => {
				pickerPress.current = false;
			}, 0);
		};
		document.addEventListener("mousedown", mark, true);
		document.addEventListener("touchstart", mark, true);
		return () => {
			document.removeEventListener("mousedown", mark, true);
			document.removeEventListener("touchstart", mark, true);
		};
	}, []);
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		permissions.showColumnsOrder && !props.disableColumnSelector && /* @__PURE__ */ jsxs(Popover, {
			opened: open,
			onDismiss: () => setOpen(false),
			position: "bottom-start",
			offset: 4,
			withinPortal: true,
			zIndex: layers.popover,
			shadow: "md",
			trapFocus: true,
			returnFocus: true,
			middlewares: {
				flip: true,
				shift: { padding: 8 }
			},
			children: [/* @__PURE__ */ jsx(Popover.Target, { children: /* @__PURE__ */ jsxs("button", {
				type: "button",
				"aria-expanded": open,
				onClick: () => setOpen(!open),
				children: [/* @__PURE__ */ jsx(IconColumns3, {
					size: 16,
					"aria-hidden": "true"
				}), label("Columns")]
			}) }), /* @__PURE__ */ jsx(Popover.Dropdown, {
				p: 0,
				children: /* @__PURE__ */ jsxs(PopupSurface, {
					className: "df-grid-columns",
					children: [
						/* @__PURE__ */ jsx("input", {
							type: "search",
							className: "df-grid-columns-search",
							autoFocus: true,
							"aria-label": props.localeText.columnsPanelTextFieldLabel,
							placeholder: props.localeText.columnsPanelTextFieldPlaceholder ?? props.localeText.columnsPanelTextFieldLabel,
							value: search,
							onChange: (e) => setSearch(e.target.value)
						}),
						/* @__PURE__ */ jsx("div", {
							className: "df-grid-columns-list",
							children: movable.map((col, index) => String(col.columnDef.meta.headerName ?? col.id).toLowerCase().includes(search.toLowerCase()) && /* @__PURE__ */ jsxs("div", {
								className: "df-grid-columns-row",
								draggable: true,
								"aria-grabbed": dragIndex === index || void 0,
								onDragStart: (event) => {
									setDragIndex(index);
									event.dataTransfer.effectAllowed = "move";
								},
								onDragOver: (event) => {
									if (dragIndex !== null) {
										event.preventDefault();
										event.dataTransfer.dropEffect = "move";
									}
								},
								onDrop: (event) => {
									event.preventDefault();
									reorder(dragIndex, index);
									setDragIndex(null);
								},
								onDragEnd: () => setDragIndex(null),
								children: [
									/* @__PURE__ */ jsx("span", {
										className: "df-grid-columns-grip",
										"aria-hidden": "true",
										children: /* @__PURE__ */ jsx(IconGripVertical, { size: 14 })
									}),
									/* @__PURE__ */ jsxs("label", { children: [/* @__PURE__ */ jsx("input", {
										type: "checkbox",
										disabled: !col.getCanHide(),
										checked: col.getIsVisible(),
										onChange: col.getToggleVisibilityHandler()
									}), col.columnDef.meta.headerName ?? col.id] }),
									!props.disableAggregation && col.columnDef.meta.aggregable !== false && !props.aggregationModel && /* @__PURE__ */ jsxs("select", {
										className: "df-grid-columns-aggregate",
										"aria-label": props.localeText.aggregationMenuItemHeader + " " + col.id,
										value: view.model[col.id] ?? "",
										onChange: (event) => {
											const next = { ...view.model };
											if (event.target.value) next[col.id] = event.target.value;
											else delete next[col.id];
											view.aggregate(next);
										},
										children: [/* @__PURE__ */ jsx("option", {
											value: "",
											children: "—"
										}), (col.columnDef.meta.type === "number" ? [
											"sum",
											"avg",
											"min",
											"max",
											"size"
										] : ["size"]).map((name) => /* @__PURE__ */ jsx("option", {
											value: name,
											children: props.localeText["aggregationFunctionLabel" + name[0].toUpperCase() + name.slice(1)]
										}, name))]
									}),
									/* @__PURE__ */ jsx("button", {
										className: "df-grid-icon-btn",
										type: "button",
										"aria-label": label("Move up") + " " + (col.columnDef.meta.headerName ?? col.id),
										title: label("Move up"),
										disabled: !index,
										onClick: () => move(index, -1),
										children: /* @__PURE__ */ jsx(IconArrowUp, {
											size: 15,
											"aria-hidden": "true"
										})
									}),
									/* @__PURE__ */ jsx("button", {
										className: "df-grid-icon-btn",
										type: "button",
										"aria-label": label("Move down") + " " + (col.columnDef.meta.headerName ?? col.id),
										title: label("Move down"),
										disabled: index === movable.length - 1,
										onClick: () => move(index, 1),
										children: /* @__PURE__ */ jsx(IconArrowDown, {
											size: 15,
											"aria-hidden": "true"
										})
									})
								]
							}, col.id))
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "df-grid-dialog-actions",
							children: [
								/* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => table.toggleAllColumnsVisible(true),
									children: props.localeText.columnsPanelShowAllButton
								}),
								/* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => table.toggleAllColumnsVisible(false),
									children: props.localeText.columnsPanelHideAllButton
								}),
								/* @__PURE__ */ jsx("span", { className: "df-grid-dialog-spacer" }),
								/* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => setOpen(false),
									children: label("Close")
								})
							]
						})
					]
				})
			})]
		}),
		permissions.filter && !props.disableColumnFilter && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Popover, {
			opened: filtersOpen,
			onDismiss: () => {
				if (!pickerPress.current) setFiltersOpen(false);
			},
			position: "bottom-start",
			offset: 4,
			withinPortal: true,
			zIndex: layers.popover,
			shadow: "md",
			trapFocus: true,
			returnFocus: true,
			middlewares: {
				flip: true,
				shift: { padding: 8 }
			},
			children: [/* @__PURE__ */ jsx(Popover.Target, { children: /* @__PURE__ */ jsxs("button", {
				type: "button",
				"aria-expanded": filtersOpen,
				onClick: () => setFiltersOpen(!filtersOpen),
				children: [
					/* @__PURE__ */ jsx(IconFilter, {
						size: 16,
						"aria-hidden": "true"
					}),
					label("Filters"),
					activeFilterCount > 0 && /* @__PURE__ */ jsx("span", {
						className: "df-grid-badge",
						"aria-hidden": "true",
						children: activeFilterCount
					})
				]
			}) }), /* @__PURE__ */ jsx(Popover.Dropdown, {
				p: 0,
				children: /* @__PURE__ */ jsx(FilterPanel, {
					columns: props.columns,
					toolbar,
					filters: props.filterModel,
					locale: props.localeText,
					focus: panel,
					change: (next) => {
						props.onFilterModelChange(next);
						view.firstPage();
						setFiltersOpen(false);
					}
				}, String(filtersOpen) + (panel?.field ?? "") + (panel?.operator ?? "") + JSON.stringify(props.filterModel.items))
			})]
		}), /* @__PURE__ */ jsxs("button", {
			type: "button",
			onClick: () => {
				clearFilters();
				view.firstPage();
			},
			children: [/* @__PURE__ */ jsx(IconFilterOff, {
				size: 16,
				"aria-hidden": "true"
			}), label("Clear Filters")]
		})] }),
		permissions.export && handleExport && /* @__PURE__ */ jsx(CustomExportButton, {
			showPivotExportBtn: !toolbar.localExport && model.pivotApi,
			exportFormats: toolbar.localExport ? localFormats(model.exportFormats) : model.exportFormats ?? {},
			customExportOptions: toolbar.localExport ? toolbar.customExportOptions?.filter((item) => item.handleExport) : toolbar.customExportOptions,
			tTranslate,
			tOpts,
			handleExport,
			renderMenu: (items) => /* @__PURE__ */ jsx(ExportMenu, {
				caption: props.localeText.toolbarExport,
				children: items
			})
		}),
		permissions.export && handleExport && toolbar.onSubscribe && model.exportFormats?.excel !== false && /* @__PURE__ */ jsx("button", {
			type: "button",
			"data-content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			"data-export-key": "excelExport",
			onClick: (event) => handleExport(event, (parameters) => toolbar.onSubscribe({
				parameters,
				preference: toolbar.currentPreference,
				filters: describeFilters(props.filterModel, toolbar.scopeFilters, props.columns, toolbar.resolveFilterOperators, props.localeText)
			})),
			children: tTranslate("action.subscribe", tOpts, { defaultValue: "Subscribe" })
		})
	] });
}
function ExportMenu({ caption, children }) {
	const menu = useRef(null);
	useEffect(() => {
		const closeOutside = (event) => {
			if (menu.current && !menu.current.contains(event.target)) menu.current.open = false;
		};
		document.addEventListener("pointerdown", closeOutside, true);
		return () => document.removeEventListener("pointerdown", closeOutside, true);
	}, []);
	return /* @__PURE__ */ jsxs("details", {
		ref: menu,
		className: "df-grid-export-menu",
		onClick: (event) => {
			if (event.target.closest(".df-grid-export")) event.currentTarget.open = false;
		},
		onKeyDown: (event) => {
			if (event.key !== "Escape" || !event.currentTarget.open) return;
			event.currentTarget.open = false;
			event.currentTarget.querySelector("summary").focus();
		},
		onBlur: (event) => {
			if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
		},
		children: [/* @__PURE__ */ jsxs("summary", {
			className: "df-grid-export-toggle",
			children: [/* @__PURE__ */ jsx(IconDownload, {
				size: 16,
				"aria-hidden": "true"
			}), caption]
		}), /* @__PURE__ */ jsx("ul", {
			className: "df-grid-export-list",
			children
		})]
	});
}
function FilterPanel({ columns, toolbar, filters, locale, change, focus }) {
	const label = (key) => toolbar.tTranslate(key, toolbar.tOpts);
	const choices = columns.filter((column) => column.type !== "actions" && column.filterable !== false);
	const build = (column, id, operator = toolbar.resolveFilterOperators(column)[0]?.value) => ({
		id,
		field: column.field,
		type: column.type,
		operator,
		value: operator === "isAnyOf" ? [] : ""
	});
	const [model, setModel] = useState(() => {
		const column = focus?.field && choices.find((col) => col.field === focus.field);
		if (column) {
			const operator = toolbar.resolveFilterOperators(column).find((op) => op.value === focus.operator);
			if (operator) return {
				...filters,
				items: withOperator(filters.items, column, operator)
			};
		}
		return filters.items.length || !choices.length ? filters : {
			...filters,
			items: [build(choices[0], generateId())]
		};
	});
	const replace = (index, item) => setModel({
		...model,
		items: model.items.map((entry, i) => i === index ? item : entry)
	});
	const remove = (index) => setModel({
		...model,
		items: model.items.filter((_, i) => index !== i)
	});
	const apply = () => change({
		...model,
		items: model.items.filter((item) => {
			const column = columns.find((col) => col.field === item.field);
			if (!column) return true;
			return toolbar.resolveFilterOperators(column).find((op) => op.value === item.operator)?.requiresFilterValue === false || item.value != null && String(item.value).trim() !== "";
		})
	});
	return /* @__PURE__ */ jsxs(PopupSurface, {
		className: "df-grid-dialog",
		children: [
			model.items.length > 1 && /* @__PURE__ */ jsxs("select", {
				"aria-label": locale.filterPanelOperator,
				value: model.logicOperator ?? "and",
				onChange: (event) => setModel({
					...model,
					logicOperator: event.target.value
				}),
				children: [/* @__PURE__ */ jsx("option", {
					value: "and",
					children: locale.filterPanelOperatorAnd
				}), /* @__PURE__ */ jsx("option", {
					value: "or",
					children: locale.filterPanelOperatorOr
				})]
			}),
			model.items.map((item, index) => {
				const column = choices.find((col) => col.field === item.field);
				return /* @__PURE__ */ jsxs("div", {
					className: "df-grid-dialog-row",
					children: [
						/* @__PURE__ */ jsx("select", {
							"aria-label": locale.filterPanelColumns,
							value: item.field,
							onChange: (event) => replace(index, build(choices[event.target.selectedIndex], item.id)),
							children: choices.map((col) => /* @__PURE__ */ jsx("option", {
								value: col.field,
								children: col.headerName ?? col.field
							}, col.field))
						}),
						column && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("select", {
							"aria-label": locale.filterPanelOperator,
							value: item.operator,
							onChange: (event) => replace(index, build(column, item.id, event.target.value)),
							children: toolbar.resolveFilterOperators(column).map((op) => /* @__PURE__ */ jsx("option", {
								value: op.value,
								children: operatorLabel(op, locale)
							}, op.value))
						}), /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(HeaderFilter, {
							index,
							column,
							model,
							change: setModel,
							locale,
							toolbar
						}, column.field + item.operator) })] }),
						/* @__PURE__ */ jsx("button", {
							className: "df-grid-icon-btn",
							type: "button",
							"aria-label": locale.filterPanelDeleteIconLabel,
							onClick: () => remove(index),
							children: "×"
						})
					]
				}, item.id ?? item.field);
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "df-grid-dialog-actions",
				children: [
					/* @__PURE__ */ jsx("button", {
						type: "button",
						disabled: !choices.length,
						onClick: () => setModel({
							...model,
							items: [...model.items, build(choices[0], generateId())]
						}),
						children: locale.filterPanelAddFilter
					}),
					/* @__PURE__ */ jsx("span", { className: "df-grid-dialog-spacer" }),
					/* @__PURE__ */ jsx("button", {
						className: "df-grid-danger",
						type: "button",
						onClick: () => change({
							...model,
							items: []
						}),
						children: locale.filterPanelRemoveAll
					}),
					/* @__PURE__ */ jsx("button", {
						className: "df-grid-primary",
						type: "button",
						onClick: apply,
						children: label("Apply")
					})
				]
			})
		]
	});
}
function HeaderFilter({ column, model, change, delay, toolbar, locale, index }) {
	const { field, type, headerName } = column;
	const position = index ?? model.items.findIndex((item) => item.field === field);
	const item = model.items[position];
	const operators = toolbar.resolveFilterOperators(column);
	const current = index == null && item?.operator === "isAnyOf" ? void 0 : item;
	const operator = operators.find((op) => op.value === current?.operator) ?? operators[0];
	const value = current?.value ?? "";
	const multiple = operator?.value === "isAnyOf";
	const [pending, setPending] = useState(null);
	const commit = (next) => {
		const items = [...model.items];
		const item = {
			...current,
			id: current?.id ?? field,
			field,
			type,
			operator: operator.value,
			value: parseFilterValue(column, next)
		};
		if (position === -1) items.push(item);
		else if (index == null && (next == null || next === "" || Array.isArray(next) && !next.length)) items.splice(position, 1);
		else items[position] = item;
		change({
			...model,
			items
		});
	};
	const split = (next) => splitFilterValues(next, type === "number");
	const apply = (next) => index == null ? setPending({ value: next }) : commit(next);
	const flush = () => {
		if (!pending) return;
		setPending(null);
		commit(pending.value);
	};
	const onDelay = useEffectEvent(flush);
	useEffect(() => {
		if (!pending) return void 0;
		const timer = setTimeout(onDelay, delay);
		return () => clearTimeout(timer);
	}, [pending, delay]);
	if (!operator) return null;
	if (operator.requiresFilterValue === false) return index == null ? /* @__PURE__ */ jsx("input", {
		type: "text",
		readOnly: true,
		"aria-label": headerName ?? field,
		value: headerOperatorLabel(operator, locale),
		title: headerOperatorLabel(operator, locale)
	}) : null;
	const shown = pending ? pending.value : value;
	const Input = operator.InputComponent;
	if (Input) return /* @__PURE__ */ jsx(Input, {
		...operator.InputComponentProps,
		item: {
			field,
			operator: operator.value,
			...current,
			value: pending ? pending.value : current?.value
		},
		colDef: column,
		placeholder: Array.isArray(shown) && shown.length ? void 0 : headerOperatorLabel(operator, locale),
		applyValue: (item) => apply(item.value)
	});
	if (type === "boolean" || type === "singleSelect") {
		const options = type === "boolean" ? [true, false] : columnOptions(column);
		if (multiple) {
			const data = options.map((item) => ({
				value: String(optionKey(item)),
				label: type === "boolean" ? item ? locale.filterValueTrue : locale.filterValueFalse : String(optionLabel(item))
			}));
			const chosen = Array.isArray(shown) ? shown.map(String) : [];
			return /* @__PURE__ */ jsx(MultiSelect, {
				"aria-label": headerName ?? field,
				data,
				value: chosen,
				searchable: true,
				clearable: true,
				hidePickedOptions: true,
				comboboxProps: {
					withinPortal: true,
					zIndex: layers.popover
				},
				placeholder: chosen.length ? void 0 : headerOperatorLabel(operator, locale),
				onChange: (next) => commit(next.map((entry) => optionKey(options[data.findIndex((item) => item.value === entry)])))
			});
		}
		return /* @__PURE__ */ jsxs("select", {
			"aria-label": headerName ?? field,
			style: { width: "100%" },
			value: String(shown),
			onChange: (event) => commit(event.target.selectedIndex ? optionKey(options[event.target.selectedIndex - 1]) : ""),
			children: [/* @__PURE__ */ jsx("option", { value: "" }), options.map((item) => /* @__PURE__ */ jsx("option", {
				value: String(optionKey(item)),
				children: type === "boolean" ? item ? locale.filterValueTrue : locale.filterValueFalse : optionLabel(item)
			}, String(optionKey(item))))]
		});
	}
	if (multiple) {
		const chosen = Array.isArray(shown) ? shown.map(String) : shown ? [String(shown)] : [];
		return /* @__PURE__ */ jsx(TagsInput, {
			"aria-label": headerName ?? field,
			value: chosen,
			splitChars: [",", ";"],
			placeholder: chosen.length ? void 0 : headerOperatorLabel(operator, locale),
			onPaste: (event) => {
				const values = split(event.clipboardData.getData("text"));
				if (!values.length) return;
				event.preventDefault();
				apply([.../* @__PURE__ */ new Set([...chosen, ...values])]);
			},
			onChange: (next) => apply(next)
		});
	}
	if (type === "number") return /* @__PURE__ */ jsx(ClearableNumber, {
		"aria-label": headerName ?? field,
		clearLabel: locale.filterPanelDeleteIconLabel,
		placeholder: headerOperatorLabel(operator, locale),
		title: headerOperatorLabel(operator, locale),
		value: Array.isArray(shown) ? shown.join(", ") : shown,
		onBlur: flush,
		onKeyDown: (event) => {
			if (event.key === "Enter") flush();
		},
		onChange: (event) => apply(event.target.value),
		onClear: () => commit("")
	});
	return /* @__PURE__ */ jsx("input", {
		type: "search",
		"aria-label": headerName ?? field,
		style: { width: "100%" },
		placeholder: headerOperatorLabel(operator, locale),
		title: headerOperatorLabel(operator, locale),
		value: Array.isArray(shown) ? shown.join(", ") : shown,
		onBlur: flush,
		onKeyDown: (event) => {
			if (event.key === "Enter") flush();
		},
		onChange: (event) => apply(event.target.value)
	});
}
function ColumnMenu({ column, def, toolbar, locale, filterModel, onFilterModelChange, firstPage, grouping, filterUi = true, openFilterPanel }) {
	const [open, setOpen] = useState(false);
	const label = (key) => toolbar.tTranslate(key, toolbar.tOpts);
	const operators = filterUi && def.filterable !== false && def.type !== "actions" ? toolbar.resolveFilterOperators(def).filter((op) => op.value !== "isAnyOf") : [];
	const items = filterModel?.items ?? [];
	const current = items.find((item) => item.field === column.id);
	const active = operators.find((op) => op.value === current?.operator) ?? operators[0];
	const sorted = column.getIsSorted();
	const pinned = column.getIsPinned();
	const columnName = def.headerName ?? column.id;
	const close = () => setOpen(false);
	const setOperator = (value) => {
		const operator = operators.find((op) => op.value === value);
		if (openFilterPanel) openFilterPanel({
			field: column.id,
			operator: value
		});
		else {
			onFilterModelChange({
				...filterModel,
				items: withOperator(items, {
					field: column.id,
					type: def.type
				}, operator)
			});
			firstPage?.();
		}
		close();
	};
	const action = (run) => () => {
		run();
		close();
	};
	return /* @__PURE__ */ jsxs(Popover, {
		opened: open,
		onDismiss: close,
		position: "bottom-start",
		offset: 2,
		withinPortal: true,
		zIndex: layers.popover,
		shadow: "md",
		trapFocus: true,
		returnFocus: true,
		middlewares: {
			flip: true,
			shift: { padding: 8 }
		},
		children: [/* @__PURE__ */ jsx(Popover.Target, { children: /* @__PURE__ */ jsx("button", {
			type: "button",
			className: "df-grid-column-menu-btn",
			"aria-expanded": open,
			"aria-haspopup": "menu",
			title: locale.columnMenuLabel ?? label("Menu"),
			"aria-label": columnName + " " + (locale.columnMenuLabel ?? label("Menu")),
			onClick: (event) => {
				event.stopPropagation();
				setOpen(!open);
			},
			children: /* @__PURE__ */ jsx(IconDotsVertical, {
				size: 14,
				"aria-hidden": "true"
			})
		}) }), /* @__PURE__ */ jsx(Popover.Dropdown, {
			p: 0,
			children: /* @__PURE__ */ jsxs(PopupSurface, {
				className: "df-grid-column-menu",
				children: [
					column.getCanSort() && /* @__PURE__ */ jsxs(Fragment, { children: [
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							"aria-pressed": sorted === "asc",
							onClick: action(() => column.toggleSorting(false)),
							children: [/* @__PURE__ */ jsx(IconSortAscending, {
								size: 15,
								"aria-hidden": "true"
							}), locale.columnMenuSortAsc ?? label("Sort ascending")]
						}),
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							"aria-pressed": sorted === "desc",
							onClick: action(() => column.toggleSorting(true)),
							children: [/* @__PURE__ */ jsx(IconSortDescending, {
								size: 15,
								"aria-hidden": "true"
							}), locale.columnMenuSortDesc ?? label("Sort descending")]
						}),
						sorted && /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: action(() => column.clearSorting()),
							children: locale.columnMenuUnsort ?? label("Unsort")
						}),
						/* @__PURE__ */ jsx("hr", {})
					] }),
					operators.length > 1 && /* @__PURE__ */ jsxs(Fragment, { children: [
						/* @__PURE__ */ jsx("span", {
							className: "df-grid-column-menu-head",
							children: locale.filterPanelOperator ?? label("Operator")
						}),
						operators.map((op) => /* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-pressed": op.value === active?.value,
							onClick: action(() => setOperator(op.value)),
							children: headerOperatorLabel(op, locale)
						}, op.value)),
						/* @__PURE__ */ jsx("hr", {})
					] }),
					grouping?.enabled && /* @__PURE__ */ jsxs("button", {
						type: "button",
						"aria-pressed": grouping.active,
						onClick: action(grouping.toggle),
						children: [/* @__PURE__ */ jsx(IconLayoutRows, {
							size: 15,
							"aria-hidden": "true"
						}), grouping.active ? locale.unGroupColumn?.(columnName) ?? label("Ungroup") : locale.groupColumn?.(columnName) ?? label("Group")]
					}),
					column.getCanHide() && /* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: action(() => column.toggleVisibility(false)),
						children: [/* @__PURE__ */ jsx(IconEyeOff, {
							size: 15,
							"aria-hidden": "true"
						}), locale.columnMenuHideColumn ?? label("Hide column")]
					}),
					column.getCanPin() && ["left", "right"].map((side) => def.alwaysPinned && pinned === side ? null : /* @__PURE__ */ jsxs("button", {
						type: "button",
						"aria-pressed": pinned === side,
						onClick: action(() => column.pin(pinned === side ? false : side)),
						children: [side === "left" ? /* @__PURE__ */ jsx(IconArrowBarToLeft, {
							size: 15,
							"aria-hidden": "true"
						}) : /* @__PURE__ */ jsx(IconArrowBarToRight, {
							size: 15,
							"aria-hidden": "true"
						}), pinned === side ? label("Unpin") : label(side === "left" ? "Pin to left" : "Pin to right")]
					}, side))
				]
			})
		})]
	});
}

// src/lib/components/Grid/TableCell.js
const pickers = {
	date: DatePicker,
	dateTime: DateTimePicker$1
};
const actionColors = {
	primary: "var(--mantine-primary-color-filled)",
	error: "var(--mantine-color-error)",
	success: "var(--mantine-color-green-filled)",
	warning: "var(--mantine-color-yellow-filled)",
	info: "var(--mantine-color-blue-filled)",
	inherit: "inherit"
};
const keepFocus = (event) => event.preventDefault();
const columnAlign = (definition) => definition.align ?? (definition.type === "number" ? "right" : void 0);
function dateValue(next, previous, type) {
	if (!next) return null;
	if (previous instanceof Date) return next.toDate();
	if (type === "date") return next.format("YYYY-MM-DD");
	return typeof previous === "string" && /(Z|[+-]\d\d:?\d\d)$/.test(previous) ? next.toISOString() : next.format("YYYY-MM-DDTHH:mm:ss");
}
function editorKind(definition) {
	if (definition.renderEditCell) return "custom";
	if (pickers[definition.type]) return "date";
	if (definition.type === "singleSelect" || definition.valueOptions) return "select";
	return definition.type === "boolean" || definition.type === "number" ? definition.type : "text";
}
function CellEditor({ params, definition, props, api, close }) {
	const toolbar = props.slotProps.toolbar;
	const label = (key) => toolbar.tTranslate(key, toolbar.tOpts);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const { type } = definition;
	const kind = editorKind(definition);
	const name = definition.headerName || params.field;
	const [draft, setDraft] = useState(() => kind === "date" ? params.value ? dayjs(params.value) : null : kind === "boolean" ? Boolean(params.value) : kind === "custom" || kind === "select" ? params.value : params.value ?? "");
	const edit = useRef({
		value: draft,
		dirty: false,
		closed: false
	});
	const editor = useRef(null);
	useEffect(() => {
		editor.current.querySelector("input,select,textarea")?.focus();
	}, []);
	const change = (value) => {
		edit.current = {
			...edit.current,
			value,
			dirty: true
		};
		setDraft(value);
	};
	const cancel = () => {
		edit.current.closed = true;
		close();
	};
	const save = async () => {
		if (busy || edit.current.closed) return;
		const unreadable = [...editor.current.querySelectorAll("input")].find((input) => input.validity.badInput);
		if (unreadable) {
			unreadable.reportValidity();
			return;
		}
		const field = params.field;
		const edited = edit.current.value;
		setBusy(true);
		try {
			let value = kind === "date" ? dateValue(edited, params.value, type) : kind === "number" ? edited === "" || edited == null ? null : Number(edited) : edited;
			if (definition.valueParser) value = definition.valueParser(value, params.row, definition, props.apiRef);
			const checked = await definition.preProcessEditCellProps?.({
				id: params.id,
				row: params.row,
				props: { value },
				hasChanged: value !== params.value
			});
			if (checked?.error) {
				setBusy(false);
				setError(typeof checked.error === "string" ? checked.error : label("Invalid value"));
				return;
			}
			if (checked && "value" in checked) value = checked.value;
			const next = definition.valueSetter ? definition.valueSetter(value, params.row, definition, props.apiRef) : {
				...params.row,
				[field]: value
			};
			const saved = await props.processRowUpdate?.(next, params.row, { rowId: params.id });
			api.updateRows([saved ?? next]);
			cancel();
		} catch (failure) {
			setBusy(false);
			setError(failure.message);
			props.onProcessRowUpdateError?.(failure);
		}
	};
	const options = kind === "select" ? columnOptions(definition, {
		row: params.row,
		id: params.id
	}) : [];
	const selected = options.findIndex((item) => String(optionKey(item)) === String(draft));
	const common = {
		"aria-label": name,
		disabled: busy,
		style: { width: "65%" }
	};
	const Picker = pickers[type];
	const editorApi = kind === "custom" ? Object.assign(Object.create(api), {
		setEditCellValue: async ({ value }) => {
			change(value);
			return true;
		},
		stopCellEditMode: ({ ignoreModifications } = {}) => ignoreModifications ? cancel() : save()
	}) : api;
	return /* @__PURE__ */ jsxs("div", {
		ref: editor,
		onKeyDown: (event) => {
			event.stopPropagation();
			if (busy) return;
			if (event.key === "Escape") cancel();
			else if (event.key === "Enter" && !event.defaultPrevented && !event.target.closest("button,textarea")) {
				event.preventDefault();
				save();
			}
		},
		onBlur: (event) => {
			const next = event.relatedTarget;
			if (busy || event.currentTarget.contains(next) || next?.closest?.("[data-portal],[data-mantine-shared-portal-node]")) return;
			if (!next && (kind === "date" || kind === "custom")) return;
			if (edit.current.dirty) save();
			else cancel();
		},
		children: [
			kind === "custom" ? definition.renderEditCell({
				...params,
				value: draft,
				error: Boolean(error),
				disabled: busy,
				hasFocus: true,
				api: editorApi
			}) : kind === "date" ? /* @__PURE__ */ jsx(Picker, {
				"aria-label": name,
				disabled: busy,
				value: draft,
				format: toolbar.dateFormats?.[type],
				onChange: change
			}) : kind === "select" ? /* @__PURE__ */ jsxs("select", {
				...common,
				value: selected,
				onChange: (event) => change(optionKey(options[event.target.value])),
				children: [selected < 0 && /* @__PURE__ */ jsx("option", { value: -1 }), options.map((item, index) => /* @__PURE__ */ jsx("option", {
					value: index,
					children: optionLabel(item)
				}, String(optionKey(item))))]
			}) : kind === "boolean" ? /* @__PURE__ */ jsx("input", {
				...common,
				type: "checkbox",
				checked: draft,
				onChange: (event) => change(event.target.checked)
			}) : /* @__PURE__ */ jsx("input", {
				...common,
				type: kind === "number" ? "number" : "text",
				step: kind === "number" ? "any" : void 0,
				value: draft,
				onChange: (event) => change(event.target.value)
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: save,
				disabled: busy,
				"aria-label": label("Save"),
				onMouseDown: keepFocus,
				children: "✓"
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				disabled: busy,
				onClick: cancel,
				"aria-label": label("Cancel"),
				onMouseDown: keepFocus,
				children: "×"
			}),
			error && /* @__PURE__ */ jsx("span", {
				role: "alert",
				children: error
			})
		]
	});
}
function DataCell({ column, record, props, style, api }) {
	const { apiRef, onCellClick, onCellDoubleClick } = props;
	const [editing, setEditing] = useState(false);
	const definition = column.columnDef.meta;
	const { field, valueFormatter, renderCell, getActions } = definition;
	const value = record.getValue(field);
	const options = valueFormatter || !definition.valueOptions ? [] : columnOptions(definition, { row: record.original });
	const option = options.length && value != null ? options.find((item) => String(optionKey(item)) === String(value)) : void 0;
	const formattedValue = valueFormatter ? valueFormatter(value, record.original, definition, apiRef) : option !== void 0 ? optionLabel(option) : definition.valueOptions ? "" : value;
	const params = {
		id: props.getRowId(record.original),
		field,
		value,
		formattedValue,
		row: record.original,
		colDef: definition,
		api,
		rowNode: { type: "leaf" },
		tabIndex: 0,
		hasFocus: false
	};
	const details = { api };
	const toolbar = props.slotProps.toolbar;
	const editable = definition.editable && !toolbar.isReadOnly && toolbar.canEdit && params.row.canEdit !== false && props.isCellEditable?.(params) !== false;
	const activate = (event) => {
		if (editable) setEditing(true);
		else onCellDoubleClick?.(params, event, details);
	};
	if (editing && editable) return /* @__PURE__ */ jsx("td", {
		"data-field": field,
		style,
		children: /* @__PURE__ */ jsx(CellEditor, {
			params,
			definition,
			api,
			props,
			close: () => setEditing(false)
		})
	});
	if (definition.type === "selection") return /* @__PURE__ */ jsx("td", {
		style,
		children: /* @__PURE__ */ jsx("input", {
			type: "checkbox",
			"aria-label": String(params.id),
			checked: props.rowSelectionModel.ids.has(params.id),
			disabled: props.isRowSelectable?.(params) === false,
			onChange: (event) => {
				const ids = new Set(props.rowSelectionModel.ids);
				if (event.target.checked) ids.add(params.id);
				else ids.delete(params.id);
				props.onRowSelectionModelChange({
					type: "include",
					ids
				});
			}
		})
	});
	const actions = getActions?.(params);
	const className = typeof definition.cellClassName === "function" ? definition.cellClassName(params) : definition.cellClassName;
	const cellStyle = {
		...style,
		textAlign: columnAlign(definition) ?? style.textAlign,
		...actions ? {
			textOverflow: "clip",
			paddingInline: "calc(var(--mantine-spacing-xs) * .5)"
		} : null
	};
	return /* @__PURE__ */ jsx("td", {
		tabIndex: -1,
		"data-editable": editable || void 0,
		className,
		style: cellStyle,
		"data-field": field,
		onKeyDown: (event) => {
			if (event.target !== event.currentTarget) return;
			if (event.key === "Enter") {
				event.preventDefault();
				event.currentTarget.click();
			}
			if (event.key === "F2") activate(event);
		},
		onClick: (event) => onCellClick?.(params, event, details),
		onDoubleClick: activate,
		children: actions ? actions.map((item) => {
			const action = item.props ?? item;
			return /* @__PURE__ */ jsx("button", {
				type: "button",
				style: {
					border: 0,
					padding: 0,
					background: "transparent",
					display: "inline-flex",
					alignItems: "center",
					verticalAlign: "middle",
					marginInline: 4,
					cursor: action.disabled ? "default" : "pointer",
					color: action.disabled ? "var(--mantine-color-dimmed)" : actionColors[action.color]
				},
				"data-action": action["data-action"],
				"aria-label": action.label,
				disabled: action.disabled,
				onClick: action.onClick,
				children: action.icon ?? action.label
			}, item.key);
		}) : renderCell ? renderCell(params) : formattedValue == null ? "" : String(formattedValue)
	});
}

// src/lib/components/Grid/useTableApi.js
function createApi(table, events, setLayout, initial) {
	let latest = initial;
	const now = () => latest;
	let rowCache = {};
	const rowsById = () => {
		const { props, view } = now();
		if (rowCache.rows !== view.rows) rowCache = {
			rows: view.rows,
			map: new Map(view.rows.filter((row) => !row.__isGroupRow).map((row) => [props.getRowId(row), row]))
		};
		return rowCache.map;
	};
	let columnCache = {};
	const layout = () => {
		const state = table.getState();
		if (columnCache.state !== state) columnCache = {
			state,
			...columnState(table)
		};
		return columnCache;
	};
	const state = () => {
		const { props, view } = now();
		const { columns, lookup } = layout();
		return {
			columns: {
				...columns,
				lookup
			},
			rowSelection: props.rowSelectionModel,
			rowGrouping: {
				model: view.fields,
				groupingExpansionModel: view.expansion
			},
			aggregation: { model: view.model },
			pagination: { paginationModel: props.paginationModel },
			sorting: { sortModel: props.sortModel },
			filter: { filterModel: props.filterModel }
		};
	};
	return {
		api: {
			get state() {
				return state();
			},
			setRowChildrenExpansion: (id, open) => now().view.toggle(id, open),
			setRowGroupingModel: (model) => now().props.onRowGroupingModelChange?.(model),
			setAggregationModel: (model) => now().view.aggregate(model),
			updateRows: (updates) => now().view.update(updates),
			getColumnIndex: (field) => layout().columns.orderedFields.indexOf(field),
			setColumnWidth: (field, width) => table.setColumnSizing((previous) => ({
				...previous,
				[field]: width
			})),
			setPinnedColumns: (pins) => table.setColumnPinning(pins),
			setColumnVisibilityModel: (visibility) => table.setColumnVisibility(visibility),
			setColumnIndex: (field, index) => {
				const order = layout().columns.orderedFields.filter((name) => name !== field);
				order.splice(index, 0, field);
				table.setColumnOrder(order);
			},
			getRowNode: (id) => now().view.nodes.get(String(id)),
			getSortModel: () => now().props.sortModel,
			getAllColumns: () => layout().columns.orderedFields.map((field) => layout().lookup[field]),
			getColumn: (field) => layout().lookup[field],
			getVisibleColumns: () => table.getVisibleLeafColumns().map((col) => layout().lookup[col.id]),
			getAllRowIds: () => [...rowsById().keys()],
			getSortedRowIds: () => table.getPrePaginationRowModel().rows.filter((row) => !row.original.__isGroupRow).map((row) => now().props.getRowId(row.original)),
			getRowsCount: () => rowsById().size,
			getCellValue: (id, field) => {
				const column = layout().lookup[field];
				return rowsById().has(id) && column ? cellValue(column, rowsById().get(id), now().props.apiRef) : void 0;
			},
			getRow: (id) => rowsById().get(id),
			getSelectedRows: () => new Map([...now().props.rowSelectionModel.ids].map((id) => [id, rowsById().get(id)])),
			setRowSelectionModel: (model) => now().props.onRowSelectionModelChange(model),
			selectRow: (id, isSelected = true) => {
				const ids = new Set(now().props.rowSelectionModel.ids);
				if (isSelected) ids.add(id);
				else ids.delete(id);
				now().props.onRowSelectionModelChange({
					type: "include",
					ids
				});
			},
			setPaginationModel: (model) => now().props.onPaginationModelChange(model),
			setPage: (page) => now().props.onPaginationModelChange({
				...now().props.paginationModel,
				page
			}),
			scrollToIndexes: ({ rowIndex } = {}) => {
				if (rowIndex != null) now().view.scrollToIndex(rowIndex);
			},
			upsertFilterItem: (item) => {
				const { filterModel, onFilterModelChange } = now().props;
				const items = [...filterModel.items];
				const index = items.findIndex((entry) => item.id != null ? entry.id === item.id : entry.field === item.field);
				if (index < 0) items.push(item);
				else items[index] = item;
				onFilterModelChange({
					...filterModel,
					items
				});
			},
			setFilterModel: (next) => now().props.onFilterModelChange(next ?? { items: [] }),
			setSortModel: (model) => now().props.onSortModelChange(model),
			setColumnVisibility: (field, visible) => table.getAllLeafColumns().find((column) => column.id === field)?.toggleVisibility(visible),
			exportState: () => {
				const { columns, pinnedColumns } = columnState(table);
				const { aggregation, pagination, sorting, filter } = state();
				const { view } = now();
				return {
					columns,
					pinnedColumns,
					rowGrouping: { model: view.fields },
					aggregation: Object.keys(view.model).length ? aggregation : void 0,
					pagination,
					sorting,
					filter
				};
			},
			restoreState: (snapshot) => {
				const { props, view } = now();
				setLayout((previous) => layoutFrom(snapshot, previous));
				if (snapshot.aggregation?.model) view.aggregate(snapshot.aggregation.model);
				if (snapshot.rowGrouping?.model) props.onRowGroupingModelChange?.(snapshot.rowGrouping.model);
				if (snapshot.sorting?.sortModel) props.onSortModelChange(snapshot.sorting.sortModel);
				if (!props.disableColumnFilter && snapshot.filter?.filterModel) props.onFilterModelChange(snapshot.filter.filterModel);
				if (snapshot.pagination?.paginationModel) props.onPaginationModelChange(snapshot.pagination.paginationModel);
			},
			subscribeEvent: (name, listener) => {
				if (!events.has(name)) events.set(name, /* @__PURE__ */ new Set());
				events.get(name).add(listener);
				return () => events.get(name).delete(listener);
			}
		},
		sync: (next) => {
			latest = next;
		}
	};
}
function useTableApi(table, props, setLayout, view) {
	const { apiRef, filterModel } = props;
	const [events] = useState(() => /* @__PURE__ */ new Map());
	const [{ api, sync }] = useState(() => createApi(table, events, setLayout, {
		props,
		view
	}));
	useLayoutEffect(() => {
		sync({
			props,
			view
		});
	});
	const previousColumns = useRef(props.columns);
	useEffect(() => {
		if (previousColumns.current !== props.columns) events.get("columnsChange")?.forEach((listener) => listener(props.columns));
		previousColumns.current = props.columns;
	}, [events, props.columns]);
	const previousFilter = useRef(filterModel);
	useEffect(() => {
		if (previousFilter.current !== filterModel) events.get("filterModelChange")?.forEach((listener) => listener(filterModel));
		previousFilter.current = filterModel;
	}, [events, filterModel]);
	useImperativeHandle(apiRef, () => api, [api]);
	return {
		api,
		notify: (event) => events.get(event)?.forEach((listener) => listener())
	};
}

// src/lib/components/Grid/TanStackGrid.js
const defaultRowHeight = 38;
const cellStyle = {
	padding: "var(--df-grid-cell-pad-y) var(--mantine-spacing-sm)",
	boxSizing: "border-box",
	textAlign: "start",
	whiteSpace: "nowrap",
	textOverflow: "ellipsis",
	overflow: "hidden",
	borderBottom: "1px solid var(--mantine-color-default-border, #ddd)"
};
const buttonStyle = {
	border: 0,
	background: "transparent",
	color: "inherit",
	cursor: "pointer"
};
const headerJustify = (definition) => ({
	center: "center",
	right: "end"
})[definition.headerAlign ?? columnAlign(definition)] ?? "start";
const compactFactor = .7;
const noRows = [];
const noOptions = {};
function measureRow(element, entry) {
	const detail = element.nextElementSibling?.hasAttribute("data-grid-detail-row") ? element.nextElementSibling : null;
	const height = (entry?.borderBoxSize?.[0]?.blockSize || element.getBoundingClientRect().height) + (detail?.getBoundingClientRect().height ?? 0);
	return Math.round(height) || defaultRowHeight;
}
function moveFocus(event) {
	if (event.defaultPrevented || event.target.closest("button,input,select,textarea,a")) return;
	const row = event.currentTarget;
	const cell = event.target === row ? null : event.target.closest("td");
	if (event.key === "Enter" && !cell) row.click();
	const sibling = (step) => {
		let next = row[step];
		while (next && !next.hasAttribute("data-grid-row")) next = next[step];
		return next;
	};
	const adjacentCell = (step) => {
		const next = cell?.[step];
		return next?.hasAttribute("data-grid-filler") ? next[step] : next;
	};
	const sameColumn = (target) => cell && target ? [...target.cells].find((item) => item.dataset.field === cell.dataset.field) ?? target : target;
	const next = {
		ArrowDown: () => sameColumn(sibling("nextElementSibling")),
		ArrowUp: () => sameColumn(sibling("previousElementSibling")),
		ArrowRight: () => cell ? adjacentCell("nextElementSibling") : row.querySelector("td[data-field][tabindex]"),
		ArrowLeft: () => adjacentCell("previousElementSibling") ?? row
	}[event.key]?.();
	if (!next?.hasAttribute("tabindex")) return;
	event.preventDefault();
	next.focus();
}
const filler = { id: "__grid_filler__" };
const checkboxWidth = 44;
const stickyLayer = 2;
function cellPosition(column, leftOffset) {
	const pinned = column.getIsPinned();
	return {
		...cellStyle,
		width: column.getSize(),
		position: pinned ? "sticky" : "relative",
		left: pinned === "left" ? leftOffset + column.getStart("left") : void 0,
		right: pinned === "right" ? column.getAfter("right") : void 0,
		zIndex: pinned ? stickyLayer : void 0,
		...pinned ? { backgroundColor: "inherit" } : null
	};
}
function TableView(props) {
	"use no memo";
	const { columns, rows, apiRef, getRowId, initialState, pagination, paginationMode, paginationModel, pageSizeOptions, onPaginationModelChange, rowCount, sortModel, sortingMode, onSortModelChange, rowSelectionModel, onRowSelectionModelChange, filterModel, filterMode, onFilterModelChange, headerFilters, showToolbar, slots, slotProps, loading, hideFooter, checkboxSelection, disableRowSelectionOnClick, getRowClassName, onRowClick, isRowSelectable, localeText } = props;
	const toolbar = slotProps.toolbar;
	const label = (key) => toolbar.tTranslate(key, toolbar.tOpts);
	const rowHeight = props.rowHeight || defaultRowHeight;
	const [activeRow, setActiveRow] = useState(null);
	const [filterPanel, setFilterPanel] = useState(null);
	const [layout, setLayout] = useState(() => layoutFrom(initialState));
	const scroll = useRef(null);
	const [viewportWidth, setViewportWidth] = useState(0);
	useEffect(() => {
		if (typeof ResizeObserver === "undefined" || !columns.some((column) => column.flex)) return void 0;
		const observer = new ResizeObserver(([entry]) => setViewportWidth(entry.contentRect.width));
		observer.observe(scroll.current);
		return () => observer.disconnect();
	}, [columns]);
	const { page, pageSize } = paginationModel;
	const server = paginationMode === "server";
	const { resolveFilterOperators, serverGroupField } = toolbar;
	const [localModel, setLocalModel] = useState(initialState?.aggregation?.model ?? {});
	const model = props.aggregationModel ?? localModel;
	const [expansion, setExpansion] = useState({});
	const toggle = (id, open) => setExpansion((previous) => ({
		...previous,
		[id]: open
	}));
	const [patch, setPatch] = useState(null);
	const currentRows = patch?.source === rows ? patch.rows : rows;
	const update = (updates) => setPatch((previous) => {
		const source = previous?.source === rows ? previous.rows : rows;
		const byId = new Map(source.map((row) => [getRowId(row), row]));
		for (const item of updates) {
			const id = getRowId(item);
			if (item._action === "delete") byId.delete(id);
			else byId.set(id, {
				...byId.get(id),
				...item
			});
		}
		return {
			source: rows,
			rows: [...byId.values()]
		};
	});
	const fields = useMemo(() => serverGroupField ? [serverGroupField] : props.rowGroupingModel ?? [], [serverGroupField, props.rowGroupingModel]);
	const aggregate = (next) => {
		if (!props.aggregationModel) setLocalModel(next);
		props.onAggregationModelChange?.(next);
	};
	const data = useMemo(() => filterRows({
		rows: currentRows,
		columns,
		apiRef,
		filterModel,
		filterMode,
		resolveFilterOperators
	}), [
		currentRows,
		columns,
		apiRef,
		filterModel,
		filterMode,
		resolveFilterOperators
	]);
	const groupWidth = props.groupingColDef?.width ?? 215;
	const treePath = props.treeData && !serverGroupField ? props.getTreeDataPath : void 0;
	const grouped = fields.length > 0 || Boolean(treePath);
	const detail = Boolean(props.getDetailPanelContent);
	const detailToggle = detail && !props.hideDetailPanelToggle;
	const extraWidth = (checkboxSelection ? checkboxWidth : 0) + (grouped ? groupWidth : 0) + (detailToggle ? 48 : 0);
	const definitions = useMemo(() => {
		let free = viewportWidth - extraWidth;
		let weight = 0;
		for (const column of columns) {
			if (layout.columnVisibility[column.field] === false) continue;
			if (column.flex && !layout.columnSizing[column.field]) weight += column.flex;
			else free -= Math.max(layout.columnSizing[column.field] ?? column.width ?? column.minWidth ?? 100, column.minWidth ?? 0);
		}
		return columns.map((column) => ({
			id: column.field,
			meta: column,
			accessorFn: (row) => cellValue(column, row, apiRef),
			size: column.flex && weight && free > 0 ? Math.floor(free * column.flex / weight) : column.width ?? column.minWidth ?? 100,
			minSize: column.minWidth ?? 50,
			maxSize: column.maxWidth,
			enableSorting: column.sortable !== false && column.type !== "actions",
			enableHiding: column.hideable !== false && column.hidable !== false,
			enablePinning: column.pinnable !== false,
			enableResizing: column.resizable !== false,
			sortingFn: column.sortComparator ? (a, b, field) => column.sortComparator(a.getValue(field), b.getValue(field)) : (a, b, field) => (column.type === "number" ? compareNumbers : compareValues)(a.getValue(field), b.getValue(field))
		}));
	}, [
		columns,
		apiRef,
		extraWidth,
		layout.columnSizing,
		layout.columnVisibility,
		viewportWidth
	]);
	const columnOrder = useMemo(() => {
		if (!layout.columnOrder.length) return layout.columnOrder;
		const order = [...layout.columnOrder];
		definitions.forEach(({ id }, index) => {
			if (!order.includes(id)) order.splice(index, 0, id);
		});
		return order;
	}, [definitions, layout.columnOrder]);
	const columnPinning = useMemo(() => {
		const action = columns.find((column) => column.alwaysPinned);
		const { left = [], right = [] } = layout.columnPinning;
		if (!action || left.includes(action.field) || right.includes(action.field)) return layout.columnPinning;
		return {
			left,
			right: [...right, action.field]
		};
	}, [columns, layout.columnPinning]);
	const change = (key, event) => (updater) => {
		setLayout((previous) => ({
			...previous,
			[key]: functionalUpdate(updater, previous[key])
		}));
		notify(event);
	};
	const navigate = (next) => {
		if (page !== next.page || pageSize !== next.pageSize) onPaginationModelChange(next);
		if (scroll.current) scroll.current.scrollTop = 0;
	};
	const pageInput = useRef(null);
	const jumpToPage = () => {
		const input = pageInput.current;
		if (input.reportValidity()) navigate({
			page: Number(input.value) - 1,
			pageSize
		});
	};
	const firstPage = () => navigate({
		page: 0,
		pageSize
	});
	const sorting = useMemo(() => sortModel.map((item) => ({
		id: item.field,
		desc: item.sort === "desc"
	})), [sortModel]);
	const paging = useMemo(() => ({
		pageIndex: page,
		pageSize
	}), [page, pageSize]);
	const table = useReactTable({
		data,
		columns: definitions,
		getRowId: (row) => String(getRowId(row)),
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		manualSorting: sortingMode === "server",
		manualPagination: server || !pagination,
		autoResetPageIndex: false,
		rowCount: server ? rowCount : data.length,
		sortDescFirst: false,
		state: {
			...layout,
			columnPinning,
			columnOrder,
			pagination: paging,
			sorting
		},
		onSortingChange: (updater) => {
			const next = functionalUpdate(updater, table.getState().sorting);
			onSortModelChange(next.map((item) => ({
				field: item.id,
				sort: item.desc ? "desc" : "asc"
			})));
			firstPage();
		},
		onColumnVisibilityChange: change("columnVisibility", "columnVisibilityModelChange"),
		onColumnSizingChange: change("columnSizing", "columnWidthChange"),
		onColumnOrderChange: change("columnOrder", "columnOrderChange"),
		onColumnPinningChange: change("columnPinning", "pinnedColumnsChange")
	});
	const sizingInfo = table.getState().columnSizingInfo;
	const columnsToRender = [
		...table.getLeftVisibleLeafColumns(),
		...table.getCenterVisibleLeafColumns(),
		filler,
		...table.getRightVisibleLeafColumns()
	];
	const visibleCount = columnsToRender.length - 1;
	const cells = (Tag, render) => columnsToRender.map((column) => column === filler ? /* @__PURE__ */ jsx(Tag, { "data-grid-filler": "" }, filler.id) : render(column));
	const sorted = table.getPrePaginationRowModel().rows;
	const functions = props.aggregationFunctions;
	const roots = useMemo(() => groupRows(sorted, {
		fields,
		serverField: serverGroupField,
		treePath,
		columns,
		model,
		functions
	}), [
		sorted,
		fields,
		serverGroupField,
		treePath,
		columns,
		model,
		functions
	]);
	const totalRows = props.aggregationRowsScope === "all" ? table.getCoreRowModel().rows : sorted;
	const totals = useMemo(() => !serverGroupField && Object.keys(model).length ? aggregateValues(totalRows, model, functions, columns) : null, [
		totalRows,
		model,
		functions,
		columns,
		serverGroupField
	]);
	const pageRows = table.getRowModel().rows;
	const defaultDepth = props.defaultGroupingExpansionDepth;
	const records = useMemo(() => grouped ? expandRows(!server && pagination ? roots.slice(page * pageSize, (page + 1) * pageSize) : roots, expansion, defaultDepth) : pageRows, [
		grouped,
		server,
		pagination,
		roots,
		page,
		pageSize,
		expansion,
		defaultDepth,
		pageRows
	]);
	const nodes = useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		function visit(list, depth) {
			for (const row of list) if (row.group) {
				map.set(row.id, {
					type: "group",
					depth,
					id: row.id,
					childrenExpanded: isGroupExpanded(row, expansion, defaultDepth),
					groupingField: row.field,
					groupingKey: row.value
				});
				visit(row.children, depth + 1);
			} else map.set(row.id, {
				id: getRowId(row.original),
				depth,
				type: "leaf"
			});
		}
		visit(roots, 0);
		return map;
	}, [
		roots,
		expansion,
		getRowId,
		defaultDepth
	]);
	const view = {
		firstPage,
		fields,
		expansion,
		toggle,
		model,
		aggregate,
		update,
		rows: currentRows,
		nodes,
		scrollToIndex
	};
	const { api, notify } = useTableApi(table, props, setLayout, view);
	const rightDetail = detailToggle && initialState?.pinnedColumns?.right?.includes("__detail_panel_toggle__");
	const leftDetail = detailToggle && !rightDetail;
	const count = Math.max(1, visibleCount + Number(checkboxSelection) + Number(grouped) + Number(detailToggle) + 1);
	const virtualized = records.length > 40 && !props.disableVirtualization && !props.getRowHeight;
	const virtual = useVirtualizer({
		count: records.length,
		getScrollElement: () => scroll.current,
		estimateSize: () => rowHeight,
		overscan: 6,
		measureElement: measureRow,
		enabled: virtualized,
		initialRect: {
			width: 900,
			height: 480
		}
	});
	const window = virtual.getVirtualItems();
	const start = window[0]?.index ?? 0;
	const end = window.length ? window[window.length - 1].index + 1 : records.length;
	const before = window[0]?.start ?? 0;
	const after = window.length ? Math.max(0, virtual.getTotalSize() - window[window.length - 1].end) : 0;
	const measure = virtualized ? virtual.measureElement : void 0;
	function scrollToIndex(index) {
		if (virtualized) virtual.scrollToIndex(index);
		else scroll.current?.querySelector(`tbody > tr[data-index="${Number(index)}"]`)?.scrollIntoView?.({ block: "nearest" });
	}
	const rendered = records.slice(start, end);
	const tabStop = (rendered.find((record) => !record.group && record.id === activeRow) ?? rendered.find((record) => !record.group))?.id;
	const total = server ? rowCount ?? 0 : roots.length;
	const lastPage = Math.max(0, Math.ceil(total / pageSize) - 1);
	const showLastPage = useEffectEvent(() => onPaginationModelChange({
		page: lastPage,
		pageSize
	}));
	useEffect(() => {
		if (pagination && !loading && total > 0 && page > lastPage) showLastPage();
	}, [
		pagination,
		loading,
		total,
		lastPage,
		page
	]);
	const paramsFor = (record) => ({
		rowNode: nodes.get(record.id),
		id: getRowId(record.original),
		row: record.original,
		columns,
		api
	});
	const selectable = (record) => !record.group && props.rowSelection !== false && isRowSelectable?.(paramsFor(record)) !== false;
	const select = (items, checked) => {
		const ids = new Set(rowSelectionModel.ids);
		for (const record of items.filter(selectable)) {
			const id = getRowId(record.original);
			if (checked) ids.add(id);
			else ids.delete(id);
		}
		onRowSelectionModelChange({
			type: "include",
			ids
		});
	};
	const selectAllRows = server ? records : sorted;
	const checkboxPinned = checkboxSelection && table.getLeftVisibleLeafColumns().length > 0;
	const leftOffset = checkboxPinned ? checkboxWidth : 0;
	const checkboxStyle = checkboxPinned ? {
		...cellStyle,
		position: "sticky",
		left: 0,
		zIndex: stickyLayer,
		backgroundColor: "inherit"
	} : cellStyle;
	const spacer = (height) => height > 0 && /* @__PURE__ */ jsx("tr", {
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("td", {
			colSpan: count,
			style: {
				height,
				padding: 0
			}
		})
	});
	const headers = table.getFlatHeaders();
	const toolbarControls = () => /* @__PURE__ */ jsx(ColumnControls, {
		table,
		toolbar,
		props,
		view,
		panel: filterPanel,
		setPanel: setFilterPanel
	});
	const summaryCells = (values) => cells("td", (column) => {
		const def = column.columnDef.meta;
		const value = values?.[column.id];
		const formatted = value != null && def.valueFormatter ? def.valueFormatter(value, values, def, apiRef) : value;
		return /* @__PURE__ */ jsx("td", {
			"data-field": column.id,
			style: {
				...cellPosition(column, leftOffset),
				textAlign: columnAlign(def) ?? cellStyle.textAlign
			},
			children: formatted == null ? "" : String(formatted)
		}, column.id);
	});
	const panelButton = (params) => {
		const expanded = props.detailPanelExpandedRowIds.has(params.id);
		return /* @__PURE__ */ jsx("td", {
			"data-field": "__detail_panel_toggle__",
			style: cellStyle,
			children: /* @__PURE__ */ jsx("button", {
				className: "df-grid-detail-toggle",
				type: "button",
				"aria-expanded": expanded,
				"aria-label": localeText.detailPanelToggle,
				onClick: () => props.onDetailPanelExpandedRowIdsChange(new Set(expanded ? [] : [params.id])),
				children: expanded ? "−" : "+"
			})
		});
	};
	const groupLabel = (record) => {
		const column = columns.find((col) => col.field === record.field);
		return String(column ? displayValue(column, record.value, record.summary ?? {}, apiRef) : record.value);
	};
	const headerHeight = props.columnHeaderHeight ? Math.round(props.columnHeaderHeight * compactFactor) : void 0;
	const from = total ? page * pageSize + 1 : 0;
	const to = Math.min(total, (page + 1) * pageSize);
	const groupHeader = props.groupingColDef?.headerName ?? fields.map((field) => columns.find((col) => col.field === field)?.headerName ?? field).join(" / ");
	return /* @__PURE__ */ jsxs(ThemeBoundary, { children: [/* @__PURE__ */ jsx(GridStyles, {}), /* @__PURE__ */ jsxs("div", {
		"data-grid-engine": "tanstack",
		className: props.className,
		style: {
			display: "flex",
			flexDirection: "column",
			minHeight: 0,
			height: "100%",
			fontSize: "var(--df-grid-font-size, var(--mantine-font-size-sm))",
			background: "var(--mantine-color-body, white)",
			border: "1px solid var(--mantine-color-default-border, #ddd)",
			...props.style
		},
		children: [
			showToolbar && /* @__PURE__ */ jsx(slots.toolbar, {
				...toolbar,
				preferenceRenderer: StandaloneGrid,
				renderGridControls: toolbarControls
			}),
			/* @__PURE__ */ jsxs("div", {
				style: {
					position: "relative",
					display: "flex",
					flexDirection: "column",
					minHeight: 0,
					flex: "1 1 auto"
				},
				children: [loading && /* @__PURE__ */ jsx(Progress, {
					value: 100,
					animated: true,
					size: 3,
					radius: 0,
					"aria-label": label("Loading"),
					style: {
						position: "absolute",
						insetInline: 0,
						top: 0,
						zIndex: 31
					}
				}), /* @__PURE__ */ jsxs("div", {
					"data-grid-scroll": "",
					ref: scroll,
					"data-empty": !loading && (!visibleCount || !records.length) || void 0,
					style: {
						overflow: "auto",
						minHeight: 0,
						flex: "1 1 auto"
					},
					"aria-busy": loading,
					children: [/* @__PURE__ */ jsxs("table", {
						"aria-label": props["aria-label"] ?? toolbar.model.title,
						style: {
							width: table.getTotalSize() + extraWidth,
							minWidth: "100%",
							tableLayout: "fixed",
							borderCollapse: "separate",
							borderSpacing: 0
						},
						children: [
							/* @__PURE__ */ jsxs("colgroup", { children: [
								grouped && /* @__PURE__ */ jsx("col", { style: { width: groupWidth } }),
								leftDetail && /* @__PURE__ */ jsx("col", { style: { width: 48 } }),
								checkboxSelection && /* @__PURE__ */ jsx("col", { style: { width: checkboxWidth } }),
								cells("col", (column) => /* @__PURE__ */ jsx("col", { style: { width: column.getSize() } }, column.id)),
								rightDetail && /* @__PURE__ */ jsx("col", { style: { width: 48 } })
							] }),
							/* @__PURE__ */ jsxs("thead", {
								"data-header-filters": headerFilters || void 0,
								onKeyDown: (event) => {
									if (event.key === "Enter" && event.target.tagName === "INPUT") event.preventDefault();
								},
								style: {
									position: "sticky",
									top: 0,
									zIndex: 30,
									background: "var(--mantine-color-body, white)",
									...headerHeight ? { "--df-grid-header-title-h": headerHeight + "px" } : null
								},
								children: [columnBands(props.columnGroupingModel, columnsToRender).map((bands, level) => /* @__PURE__ */ jsxs("tr", { children: [
									grouped && /* @__PURE__ */ jsx("th", {}),
									leftDetail && /* @__PURE__ */ jsx("th", {}),
									checkboxSelection && /* @__PURE__ */ jsx("th", {}),
									bands.map(({ key, span, node }) => /* @__PURE__ */ jsx("th", {
										scope: "colgroup",
										colSpan: span,
										style: {
											...cellStyle,
											textAlign: node ? headerJustify(node) : cellStyle.textAlign
										},
										children: node?.headerName ?? node?.groupId
									}, key)),
									rightDetail && /* @__PURE__ */ jsx("th", {})
								] }, level)), /* @__PURE__ */ jsxs("tr", {
									style: { background: "inherit" },
									children: [
										grouped && /* @__PURE__ */ jsx("th", {
											style: { width: groupWidth },
											children: groupHeader
										}),
										leftDetail && /* @__PURE__ */ jsx("th", {
											"data-field": "__detail_panel_toggle__",
											style: { width: 48 }
										}),
										checkboxSelection && /* @__PURE__ */ jsx("th", {
											style: {
												...checkboxStyle,
												width: checkboxWidth
											},
											children: /* @__PURE__ */ jsx("input", {
												type: "checkbox",
												"aria-label": label("Select All"),
												checked: selectAllRows.some(selectable) && selectAllRows.every((record) => !selectable(record) || rowSelectionModel.ids.has(getRowId(record.original))),
												onChange: (e) => select(selectAllRows, e.target.checked)
											})
										}),
										cells("th", (column) => {
											const def = column.columnDef.meta;
											const sorted = column.getIsSorted();
											const resize = headers.find((header) => header.id === column.id)?.getResizeHandler();
											const title = def.headerName ?? column.id;
											const filtered = headerFilters && def.filterable !== false && def.type !== "actions";
											return /* @__PURE__ */ jsxs("th", {
												style: {
													...cellPosition(column, leftOffset),
													verticalAlign: "top",
													height: 1,
													...filtered ? { paddingBottom: 0 } : null
												},
												"data-field": column.id,
												"data-align": def.headerAlign ?? columnAlign(def),
												"aria-sort": sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none",
												children: [/* @__PURE__ */ jsxs("div", {
													style: {
														display: "flex",
														flexDirection: "column",
														justifyContent: "space-between",
														gap: 4,
														minWidth: 0,
														height: "100%"
													},
													children: [/* @__PURE__ */ jsxs("div", {
														className: "df-grid-header-title",
														style: {
															display: "flex",
															alignItems: "center",
															minHeight: headerHeight,
															minWidth: 0,
															justifyContent: headerJustify(def)
														},
														children: [/* @__PURE__ */ jsxs("button", {
															"data-grid-title": "",
															type: "button",
															disabled: !column.getCanSort(),
															title,
															style: {
																...buttonStyle,
																flex: "1 1 auto",
																minWidth: 0,
																maxWidth: "100%",
																overflow: "hidden",
																textOverflow: "ellipsis",
																textAlign: {
																	center: "center",
																	end: "right"
																}[headerJustify(def)] ?? "start"
															},
															onClick: column.getToggleSortingHandler(),
															children: [def.renderHeader?.({
																field: column.id,
																colDef: def,
																api
															}) ?? title, sorted === "asc" ? " ↑" : sorted ? " ↓" : ""]
														}), !props.disableColumnMenu && /* @__PURE__ */ jsx(ColumnMenu, {
															column,
															def,
															toolbar,
															locale: localeText,
															filterModel,
															firstPage,
															filterUi: !props.disableColumnFilter && toolbar.effectivePermissions?.filter !== false,
															openFilterPanel: !headerFilters && showToolbar ? setFilterPanel : void 0,
															grouping: {
																enabled: !props.disableRowGrouping && def.groupable,
																active: fields.includes(column.id),
																toggle: () => props.onRowGroupingModelChange(fields.includes(column.id) ? fields.filter((field) => field !== column.id) : serverGroupField ? [column.id] : [...fields, column.id])
															},
															onFilterModelChange
														})]
													}), filtered && /* @__PURE__ */ jsx(HeaderFilter, {
														toolbar,
														locale: localeText,
														column: def,
														delay: props.filterDebounceMs,
														model: filterModel,
														change: (next) => {
															onFilterModelChange(next);
															firstPage();
														}
													}, column.id)]
												}), column.getCanResize() && /* @__PURE__ */ jsx("span", {
													role: "separator",
													"aria-orientation": "vertical",
													"aria-label": title,
													className: "df-grid-col-resizer",
													"data-resizing": sizingInfo.isResizingColumn === column.id ? "" : void 0,
													tabIndex: 0,
													"aria-valuenow": column.getSize(),
													"aria-valuemin": def.minWidth ?? 50,
													"aria-valuemax": def.maxWidth ?? Number.MAX_SAFE_INTEGER,
													onKeyDown: (event) => {
														if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
														event.preventDefault();
														const width = column.getSize() + (event.key === "ArrowRight" ? 10 : -10);
														table.setColumnSizing((previous) => ({
															...previous,
															[column.id]: Math.max(def.minWidth ?? 50, Math.min(def.maxWidth ?? 1e400, width))
														}));
													},
													onMouseDown: resize,
													onTouchStart: resize,
													style: {
														touchAction: "none",
														transform: sizingInfo.isResizingColumn === column.id ? `translateX(${sizingInfo.deltaOffset ?? 0}px)` : void 0
													}
												})]
											}, column.id);
										}),
										rightDetail && /* @__PURE__ */ jsx("th", {
											"data-field": "__detail_panel_toggle__",
											style: { width: 48 }
										})
									]
								})]
							}),
							/* @__PURE__ */ jsxs("tbody", { children: [
								loading && !records.length && visibleCount > 0 && Array.from({ length: Math.max(3, Math.min(pageSize || 8, 8)) }, (_, row) => /* @__PURE__ */ jsxs("tr", {
									"aria-hidden": "true",
									style: { height: rowHeight },
									children: [
										grouped && /* @__PURE__ */ jsx("td", {
											style: cellStyle,
											children: /* @__PURE__ */ jsx("span", { className: "df-grid-skeleton" })
										}),
										leftDetail && /* @__PURE__ */ jsx("td", { style: cellStyle }),
										checkboxSelection && /* @__PURE__ */ jsx("td", { style: checkboxStyle }),
										cells("td", (column) => /* @__PURE__ */ jsx("td", {
											style: {
												...cellStyle,
												...cellPosition(column, leftOffset)
											},
											children: /* @__PURE__ */ jsx("span", { className: "df-grid-skeleton" })
										}, column.id)),
										rightDetail && /* @__PURE__ */ jsx("td", { style: cellStyle })
									]
								}, "df-skeleton-" + row)),
								spacer(before),
								rendered.map((record, offset) => {
									const index = start + offset;
									if (record.group) {
										const name = groupLabel(record);
										return /* @__PURE__ */ jsxs("tr", {
											"data-id": record.id,
											"data-index": index,
											ref: measure,
											style: {
												background: "var(--mantine-color-default-hover, #eee)",
												height: rowHeight,
												fontWeight: 600
											},
											children: [
												/* @__PURE__ */ jsx("td", {
													"data-field": "__tree_data_group__",
													style: {
														...cellStyle,
														paddingInlineStart: 10 + 14 * record.depth
													},
													children: /* @__PURE__ */ jsxs("button", {
														type: "button",
														style: buttonStyle,
														"aria-expanded": record.expanded,
														"aria-label": name,
														onClick: () => toggle(record.id, !record.expanded),
														children: [
															record.expanded ? "▾" : "▸",
															" ",
															name,
															" (",
															record.count ?? record.children.length,
															")"
														]
													})
												}),
												leftDetail && /* @__PURE__ */ jsx("td", {}),
												checkboxSelection && /* @__PURE__ */ jsx("td", { style: checkboxStyle }),
												summaryCells(record.summary),
												rightDetail && /* @__PURE__ */ jsx("td", {})
											]
										}, "group:" + record.id);
									}
									const params = paramsFor(record);
									const selected = rowSelectionModel.ids.has(params.id);
									const height = props.getRowHeight?.({
										id: params.id,
										model: params.row,
										densityFactor: 1
									}) ?? rowHeight;
									const leafPath = treePath?.(record.original);
									const leaf = leafPath?.[leafPath.length - 1];
									return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("tr", {
										tabIndex: record.id === tabStop ? 0 : -1,
										"data-grid-row": "",
										"data-index": index,
										ref: measure,
										"data-id": params.id,
										"aria-selected": selected,
										className: getRowClassName?.(params),
										style: {
											height,
											background: selected ? "var(--mantine-primary-color-light, #e3efff)" : "var(--mantine-color-body, white)"
										},
										onFocus: () => setActiveRow(record.id),
										onKeyDown: moveFocus,
										onClick: (event) => {
											if (event.target.closest("button,input,a,select,textarea,[role=combobox]")) return;
											if (props.rowSelection !== false && !disableRowSelectionOnClick && selectable(record)) {
												if (checkboxSelection) select([record], !selected);
												else onRowSelectionModelChange({
													type: "include",
													ids: new Set(selected ? [] : [params.id])
												});
											}
											onRowClick?.(params, event, { api });
										},
										children: [
											grouped && /* @__PURE__ */ jsx("td", {
												style: {
													...cellStyle,
													whiteSpace: "normal",
													paddingInlineStart: 28
												},
												children: leaf == null ? null : props.groupingColDef?.valueFormatter?.(leaf, record.original) ?? String(leaf)
											}),
											leftDetail && panelButton(params),
											checkboxSelection && /* @__PURE__ */ jsx("td", {
												style: checkboxStyle,
												children: /* @__PURE__ */ jsx("input", {
													type: "checkbox",
													"aria-label": String(params.id),
													disabled: !selectable(record),
													checked: selected,
													onChange: (e) => select([record], e.target.checked)
												})
											}),
											cells("td", (column) => /* @__PURE__ */ jsx(DataCell, {
												record,
												column,
												props,
												api,
												style: {
													...cellPosition(column, leftOffset),
													...height === "auto" ? { whiteSpace: "normal" } : {}
												}
											}, column.id)),
											rightDetail && panelButton(params)
										]
									}), detail && props.detailPanelExpandedRowIds.has(params.id) && /* @__PURE__ */ jsx("tr", {
										"data-grid-detail-row": "",
										children: /* @__PURE__ */ jsx("td", {
											colSpan: count,
											children: /* @__PURE__ */ jsx("div", {
												"data-grid-detail": "",
												children: props.getDetailPanelContent(params)
											})
										})
									})] }, record.id);
								}),
								spacer(after)
							] }),
							totals && /* @__PURE__ */ jsx("tfoot", {
								style: {
									position: "sticky",
									bottom: 0,
									zIndex: 30,
									background: "var(--mantine-color-body, white)",
									fontWeight: 600,
									color: "var(--mantine-primary-color-filled)"
								},
								children: /* @__PURE__ */ jsxs("tr", {
									style: { background: "inherit" },
									children: [
										grouped && /* @__PURE__ */ jsx("td", {}),
										leftDetail && /* @__PURE__ */ jsx("td", {}),
										checkboxSelection && /* @__PURE__ */ jsx("td", { style: checkboxStyle }),
										summaryCells(totals),
										rightDetail && /* @__PURE__ */ jsx("td", {})
									]
								})
							})
						]
					}), loading ? null : !visibleCount ? /* @__PURE__ */ jsx("div", {
						role: "status",
						className: "df-grid-empty",
						children: localeText.noColumnsOverlayLabel
					}) : !records.length && /* @__PURE__ */ jsx("div", {
						role: "status",
						className: "df-grid-empty",
						children: localeText.noRowsLabel ?? label("No rows")
					})]
				})]
			}),
			!hideFooter && /* @__PURE__ */ jsxs("div", {
				"data-grid-footer": "",
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "end",
					flexWrap: "wrap",
					gap: 12,
					padding: 8
				},
				children: [!props.hideFooterSelectedRowCount && rowSelectionModel.ids.size > 0 && /* @__PURE__ */ jsx("span", { children: localeText.footerRowSelected?.(rowSelectionModel.ids.size) ?? rowSelectionModel.ids.size }), !pagination ? /* @__PURE__ */ jsxs("span", { children: [
					localeText.footerTotalRows,
					" ",
					total
				] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
					lastPage > 0 && /* @__PURE__ */ jsxs("div", {
						className: "df-grid-jump",
						style: { marginInlineEnd: "auto" },
						children: [
							/* @__PURE__ */ jsxs("label", {
								className: "df-grid-page-label",
								children: [label("Jump to page"), /* @__PURE__ */ jsx("input", {
									className: "df-grid-page-input",
									ref: pageInput,
									form: "",
									type: "number",
									required: true,
									onKeyDown: (event) => {
										if (event.key !== "Enter") return;
										event.preventDefault();
										jumpToPage();
									},
									min: 1,
									max: lastPage + 1,
									defaultValue: page + 1,
									disabled: !lastPage,
									style: { marginInlineStart: 6 }
								})]
							}),
							/* @__PURE__ */ jsxs("span", {
								className: "df-grid-page-label",
								children: [
									label("of"),
									" ",
									lastPage + 1
								]
							}),
							/* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: jumpToPage,
								children: label("Go")
							})
						]
					}, page),
					/* @__PURE__ */ jsxs("label", {
						className: "df-grid-page-label",
						children: [localeText.paginationRowsPerPage ?? label("Rows per page"), /* @__PURE__ */ jsx("select", {
							"aria-label": localeText.paginationRowsPerPage ?? label("Rows per page"),
							value: pageSize,
							style: { marginInlineStart: 6 },
							onChange: (event) => navigate({
								page: 0,
								pageSize: Number(event.target.value)
							}),
							children: [.../* @__PURE__ */ new Set([...pageSizeOptions, pageSize])].map((size) => /* @__PURE__ */ jsx("option", { children: size }, size))
						})]
					}),
					/* @__PURE__ */ jsx("span", {
						className: "df-grid-page-label",
						children: localeText.paginationDisplayedRows?.({
							from,
							to,
							count: total
						}) ?? `${from}–${to} / ${total}`
					}),
					/* @__PURE__ */ jsx("button", {
						className: "df-grid-page-step",
						type: "button",
						"aria-label": label("Go to previous page"),
						disabled: !page,
						onClick: () => navigate({
							page: page - 1,
							pageSize
						}),
						children: "‹"
					}),
					/* @__PURE__ */ jsx("button", {
						className: "df-grid-page-step",
						type: "button",
						"aria-label": label("Go to next page"),
						disabled: (page + 1) * pageSize >= total,
						onClick: () => navigate({
							page: page + 1,
							pageSize
						}),
						children: "›"
					})
				] })]
			})
		]
	})] });
}
function TanStackGrid(props) {
	return props.slotProps?.toolbar ? /* @__PURE__ */ jsx(TableView, { ...props }) : /* @__PURE__ */ jsx(StandaloneGrid, { ...props });
}
const byId = (row) => row.id;
const filterOperators = (column) => resolveFilterOperators({
	overrides: column,
	column
});
const identity = (label) => label;
function StandaloneGrid(props) {
	const { initialState, localeText = noOptions, pagination = false, disableColumnFilter, rowSelection, columns = noRows, tTranslate = identity, tOpts = noOptions } = props;
	const internal = useRef(null);
	const [page, setPage] = useState(initialState?.pagination?.paginationModel ?? {
		page: 0,
		pageSize: 50
	});
	const [sort, setSort] = useState(initialState?.sorting?.sortModel ?? []);
	const [filters, setFilters] = useState(initialState?.filter?.filterModel ?? { items: [] });
	const [selection, setSelection] = useState(() => ({
		type: "include",
		ids: /* @__PURE__ */ new Set()
	}));
	const toolbar = {
		canEdit: true,
		resolveFilterOperators: filterOperators,
		model: noOptions,
		tTranslate,
		tOpts,
		effectivePermissions: { filter: !disableColumnFilter }
	};
	return /* @__PURE__ */ jsx(TableView, {
		...props,
		columns,
		rows: props.rows ?? noRows,
		apiRef: props.apiRef ?? internal,
		getRowId: props.getRowId ?? byId,
		showToolbar: false,
		slotProps: { toolbar },
		headerFilters: props.headerFilters ?? (!disableColumnFilter && !!props.slots?.toolbar),
		disableRowSelectionOnClick: rowSelection === false || props.disableRowSelectionOnClick || props.disableSelectionOnClick,
		pagination,
		pageSizeOptions: props.pageSizeOptions ?? [
			5,
			10,
			20,
			50,
			100
		],
		paginationModel: props.paginationModel ?? page,
		onPaginationModelChange: (next) => {
			setPage(next);
			props.onPaginationModelChange?.(next);
		},
		sortModel: props.sortModel ?? sort,
		onSortModelChange: (next) => {
			setSort(next);
			props.onSortModelChange?.(next);
		},
		filterModel: props.filterModel ?? filters,
		onFilterModelChange: (next) => {
			setFilters(next);
			props.onFilterModelChange?.(next);
		},
		rowSelectionModel: props.rowSelectionModel ?? selection,
		onRowSelectionModelChange: (next) => {
			setSelection(next);
			props.onRowSelectionModelChange?.(next);
		},
		localeText
	});
}

export { frameworkTheme as C, designColors as S, displayValue as _, buildCsv as a, ThemeBoundary as b, downloadText as c, currentSearchParams as d, generateId as f, cellValue as g, writeListState as h, areEqual as i, getDefaultOperator as l, stripListStateFromUrl as m, TanStackGrid as n, clampSplitHeight as o, readListState as p, ClearableNumber as r, convertDefaultSort as s, StandaloneGrid as t, clearListState as u, resolveFilterOperators as v, FrameworkProvider as x, withMultiValueTagInput as y };
//# sourceMappingURL=TanStackGrid-hq1SPhnJ.js.map