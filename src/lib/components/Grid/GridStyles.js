import { useMantineStyleNonce } from '@mantine/core';

// React hoists and deduplicates this stylesheet across grids, including portaled dialogs.
export default function GridStyles() {
    const nonce = useMantineStyleNonce();
    return <style href="df-grid-v2" precedence="df-grid" nonce={nonce?.()}>{`
[data-grid-engine] {
  --df-ctl-h: 2rem;
  --df-ctl-radius: var(--mantine-radius-md);
  --df-ctl-border: var(--mantine-color-default-border);
  --df-ctl-bg: var(--mantine-color-default);
  color: var(--mantine-color-text);
  font-family: var(--mantine-font-family);
}
[data-grid-engine] :is(button,select,input,textarea) { font:inherit }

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
[data-grid-engine] :is(button,select,input,summary):focus-visible {
  outline:2px solid var(--mantine-primary-color-filled); outline-offset:1px;
}
[data-grid-engine] :is([data-grid-toolbar],[data-grid-footer],.df-grid-panel,thead) :is(input,select):focus {
  outline:none; border-color:var(--mantine-primary-color-filled);
  box-shadow:0 0 0 2px var(--mantine-primary-color-light);
}
/* Native number spinners crowd these short boxes and drag the control out of line. */
[data-grid-engine] input[type=number] { appearance:textfield; -moz-appearance:textfield }
[data-grid-engine] input[type=number]::-webkit-inner-spin-button,
[data-grid-engine] input[type=number]::-webkit-outer-spin-button { -webkit-appearance:none; margin:0 }
[data-grid-engine] input[type=search]::-webkit-search-cancel-button { cursor:pointer }

/* Column headers: a lighter title than the data, and a filter box that fills the cell. */
[data-grid-engine] thead { color:var(--mantine-color-text) }
[data-grid-engine] [data-grid-title] {
  white-space:normal; line-height:var(--mantine-line-height-sm); font-weight:500;
  padding:0; border:0; background:none;
}
[data-grid-engine] [data-grid-title]:not(:disabled) { cursor:pointer }
[data-grid-engine] [data-grid-title]:not(:disabled):hover { color:var(--mantine-primary-color-filled) }
[data-grid-engine] thead :is(select,input:not([type=checkbox])) {
  width:100%; font-size:var(--mantine-font-size-xs); font-weight:400;
}
/* Columns whose filter is a Mantine control keep the same box as the native ones. */
[data-grid-engine] thead :is(.mantine-Input-input,.mantine-InputBase-input) {
  --input-height:var(--df-ctl-h); min-height:var(--df-ctl-h); height:var(--df-ctl-h);
  border-radius:var(--df-ctl-radius); font-size:var(--mantine-font-size-xs);
}

/* Rows */
[data-grid-engine] tbody tr[data-grid-row]:hover { background:var(--mantine-color-default-hover) !important }
[data-grid-engine] .df-grid-link { color:var(--mantine-primary-color-filled); cursor:pointer }
[data-grid-engine] .df-grid-link:hover { text-decoration:underline }
[data-grid-engine] .df-grid-wrap { white-space:normal !important; overflow-wrap:anywhere }
[data-grid-engine] .child-grid-selected-row { background:var(--mantine-primary-color-light) !important }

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
[data-grid-engine] .df-grid-export-list {
  position:absolute; right:0; top:calc(100% + 4px); z-index:20; margin:0; padding:4px; list-style:none;
  min-width:11rem; background:var(--mantine-color-body,white);
  border:1px solid var(--df-ctl-border); border-radius:var(--df-ctl-radius); box-shadow:var(--mantine-shadow-md);
}
.df-grid-export {
  display:flex; align-items:center; gap:var(--mantine-spacing-xs);
  padding:0.375rem var(--mantine-spacing-xs); border-radius:var(--mantine-radius-sm);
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
/* A column row's label should not stretch the whole panel away from its buttons. */
[data-grid-engine] .df-grid-popup label { max-width:28rem; display:flex; align-items:center; gap:6px }
[data-grid-engine] .df-grid-panel button[aria-pressed=true] {
  background:var(--mantine-primary-color-filled); border-color:var(--mantine-primary-color-filled); color:var(--mantine-color-white);
}
[data-grid-engine] .df-grid-primary {
  background:var(--mantine-primary-color-filled); border-color:var(--mantine-primary-color-filled); color:var(--mantine-color-white);
}
[data-grid-engine] .df-grid-primary:hover:not(:disabled) {
  background:var(--mantine-primary-color-filled-hover); border-color:var(--mantine-primary-color-filled-hover);
}
[data-grid-engine] .df-grid-icon-btn { width:var(--df-ctl-h); padding:0; font-size:1rem; line-height:1 }

/* Footer: one right-aligned run of controls, so the page box no longer floats off on its own. */
[data-grid-engine] [data-grid-footer] { border-top:1px solid var(--df-ctl-border) }
[data-grid-engine] .df-grid-page-label {
  color:var(--mantine-color-dimmed); font-size:var(--mantine-font-size-sm);
  white-space:nowrap; display:inline-flex; align-items:center;
}
[data-grid-engine] .df-grid-page-input { width:3.25rem; text-align:center }
[data-grid-engine] .df-grid-page-step { width:var(--df-ctl-h); padding:0; font-size:1rem }
[data-grid-engine] [data-grid-footer] form { display:flex; align-items:center; gap:0.375rem }

[data-grid-engine] .df-grid-resizer .split-resizer-grip { width:3rem; height:4px; border-radius:var(--mantine-radius-sm); background:var(--mantine-color-default-border) }
[data-grid-engine] .df-grid-resizer:is(:hover,:focus-visible) .split-resizer-grip { background:var(--mantine-primary-color-filled) }
[data-grid-engine] .df-grid-resizer:focus-visible { outline:2px solid var(--mantine-primary-color-filled); outline-offset:2px }
`}</style>;
}
