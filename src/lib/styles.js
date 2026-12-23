import { useMantineStyleNonce } from '@mantine/core';

// App-wide rules the Mantine stylesheet leaves out. Keep this small: anything that belongs to one
// component stays with that component.
export default function FrameworkStyles() {
    const nonce = useMantineStyleNonce();
    return <style href="df-base-v1" precedence="df-base" nonce={nonce?.()}>{`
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
`}</style>;
}
