import { useContext } from 'react';
import { MantineContext } from '@mantine/core';

import { FrameworkProvider } from '../theme';

// Standalone exports also work outside a host provider. Preserve the host theme when present.
export default function ThemeBoundary({ children }) {
    return useContext(MantineContext) ? children : <FrameworkProvider>{children}</FrameworkProvider>;
}
