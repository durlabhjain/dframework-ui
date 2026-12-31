import { useMantineStyleNonce } from '@mantine/core';

// React hoists and deduplicates this stylesheet across grids, including portaled dialogs.
export default function GridStyles() {
    const nonce = useMantineStyleNonce();
    return <style href="df-grid-v3" precedence="df-grid" nonce={nonce?.()}>{`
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
`}</style>;
}
