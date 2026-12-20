import { useContext } from 'react';
import { MantineContext, MantineProvider } from '@mantine/core';

// Standalone exports also work outside a host provider. Preserve the host theme when present.
export default function ThemeBoundary({ children }) {
    return useContext(MantineContext) ? children : <MantineProvider>{children}</MantineProvider>;
}
