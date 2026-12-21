import { useMantineStyleNonce } from '@mantine/core';

// React hoists and deduplicates this stylesheet across grids, including portaled dialogs.
export default function GridStyles() {
    const nonce = useMantineStyleNonce();
    return <style href="df-grid-v2" precedence="df-grid" nonce={nonce?.()}>{`
[data-grid-engine] { color:var(--mantine-color-text); font-family:var(--mantine-font-family) }
[data-grid-engine] :is(button,select,input) { font:inherit }
[data-grid-engine] [data-grid-title] { white-space:normal; line-height:var(--mantine-line-height-sm); font-weight:600 }
[data-grid-engine] .df-grid-link { color:var(--mantine-primary-color-filled); cursor:pointer }
[data-grid-engine] .df-grid-link:hover { text-decoration:underline }
[data-grid-engine] .df-grid-wrap { white-space:normal !important; overflow-wrap:anywhere }
[data-grid-engine] .child-grid-selected-row { background:var(--mantine-primary-color-light) !important }
.df-grid-export { display:flex; align-items:center; gap:var(--mantine-spacing-xs); padding:var(--mantine-spacing-xs); background:none; color:inherit; border:0; width:100%; white-space:nowrap; cursor:pointer }
.df-grid-export:hover { background:var(--mantine-color-default-hover) }
.df-grid-resizer .split-resizer-grip { width:3rem; height:4px; border-radius:var(--mantine-radius-sm); background:var(--mantine-color-default-border) }
.df-grid-resizer:is(:hover,:focus-visible) .split-resizer-grip { background:var(--mantine-primary-color-filled) }
.df-grid-resizer:focus-visible { outline:2px solid var(--mantine-primary-color-filled); outline-offset:2px }
`}</style>;
}
