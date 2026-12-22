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
`}</style>;
}
