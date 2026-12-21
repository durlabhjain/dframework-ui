import { createTheme, DEFAULT_THEME, MantineProvider, mergeThemeOverrides } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { useMemo } from 'react';
import { layers } from './layers';

// Keep the host's application colors and locale separate from component configuration.
export const frameworkTheme = createTheme({
    primaryColor: 'blue',
    primaryShade: 6,
    colors: {
        blue: ['#e7f3ff', '#cfe7ff', '#a4d1ff', '#72b6fa', '#469bf1', '#2886e4', '#1976d2', '#1464b5', '#10559c', '#094583']
    },
    fontFamily: 'Roboto, "Helvetica Neue", Arial, sans-serif',
    fontSizes: { xs: '0.75rem', sm: '0.875rem', md: '1rem', lg: '1.125rem', xl: '1.25rem' },
    headings: { sizes: {
        h1: { fontSize: '2.1875rem' }, h2: { fontSize: '1.8125rem' }, h3: { fontSize: '1.5rem' },
        h4: { fontSize: '1.25rem' }, h5: { fontSize: '1rem' }, h6: { fontSize: '0.875rem' }
    } },
    defaultRadius: 'sm',
    radius: { xs: '0.25rem' },
    spacing: { xs: '0.5rem', sm: '0.75rem', md: '1rem', lg: '1.5rem', xl: '2rem' },
    components: {
        Button: { defaultProps: { size: 'sm' } },
        Tooltip: { defaultProps: { zIndex: layers.tooltip } },
        Menu: { defaultProps: { zIndex: layers.popover } }
    },
    other: { secondary: 'indigo', success: 'green', warning: 'orange', danger: 'red', info: 'cyan' }
});

// Canvas renderers require resolved color values. DOM controls use the matching CSS variables.
export function designColors(theme) {
    const shade = typeof theme.primaryShade === 'number' ? theme.primaryShade : theme.primaryShade.light;
    const tone = name => theme.colors[name]?.[shade] ?? DEFAULT_THEME.colors.blue[6];
    const roles = { ...frameworkTheme.other, ...theme.other };
    return {
        primary: tone(theme.primaryColor), secondary: tone(roles.secondary),
        success: tone(roles.success), warning: tone(roles.warning), danger: tone(roles.danger),
        info: tone(roles.info), text: theme.black, muted: theme.colors.gray[6]
    };
}

function cssVariablesResolver(theme) {
    const colors = designColors(theme);
    return {
        variables: {
            ...Object.fromEntries(Object.entries(colors).map(([role, color]) => ['--df-' + role, color])),
            '--df-font-size-compact': 'calc(var(--mantine-font-size-xs) - 0.0625rem)',
            '--df-font-size-label': 'calc((var(--mantine-font-size-xs) + var(--mantine-font-size-sm)) / 2)',
            '--df-font-size-display': 'calc(var(--mantine-h1-font-size) * 1.15)'
        },
        light: { '--df-text': 'var(--mantine-color-text)', '--df-muted': 'var(--mantine-color-dimmed)' },
        dark: { '--df-text': 'var(--mantine-color-text)', '--df-muted': 'var(--mantine-color-dimmed)' }
    };
}

export function FrameworkProvider({ children, theme, locale = 'en', ...props }) {
    const resolved = useMemo(() => theme ? mergeThemeOverrides(frameworkTheme, theme) : frameworkTheme, [theme]);
    return <MantineProvider theme={resolved} cssVariablesResolver={cssVariablesResolver} {...props}>
        <DatesProvider settings={{ locale }}>{children}</DatesProvider>
    </MantineProvider>;
}
