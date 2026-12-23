import { createTheme, DEFAULT_THEME, MantineProvider, mergeThemeOverrides } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { useMemo } from 'react';
import { layers } from './layers';
import FrameworkStyles from './styles';

// Keep the host's application colors and locale separate from component configuration.
export const frameworkTheme = createTheme({
    primaryColor: 'blue',
    primaryShade: 6,
    colors: {
        blue: ['#e7f3ff', '#cfe7ff', '#a4d1ff', '#72b6fa', '#469bf1', '#2886e4', '#1976d2', '#1464b5', '#10559c', '#094583'],
        // Shade 6 is what filled controls and the --df-* roles resolve to; shade 8 is the darker
        // destructive tone the delete actions use.
        green: ['#e8f5e9', '#c8e6c9', '#a5d6a7', '#81c784', '#66bb6a', '#43a047', '#2e7d32', '#27702b', '#216526', '#1b5e20'],
        red: ['#ffebee', '#ffcdd2', '#ef9a9a', '#e57373', '#ef5350', '#e53935', '#d32f2f', '#c62828', '#b32828', '#b71c1c'],
        cyan: ['#e1f5fe', '#b3e5fc', '#81d4fa', '#4fc3f7', '#29b6f6', '#039be5', '#0288d1', '#0277bd', '#01619b', '#01579b'],
        orange: ['#fff3e0', '#ffe0b2', '#ffcc80', '#ffb74d', '#ffa726', '#fb8c00', '#ed6c02', '#e65100', '#d84315', '#bf360c']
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
        // md matches the grid toolbar (--df-ctl-radius), so every action button in a screen -
        // toolbar, form actions, filter bar, dialog - carries the same corner.
        Button: { defaultProps: { size: 'sm', radius: 'md' } },
        // The chosen option is tinted (see FrameworkStyles), so it needs no tick as well.
        Select: { defaultProps: { withCheckIcon: false } },
        MultiSelect: { defaultProps: { withCheckIcon: false } },
        Autocomplete: { defaultProps: { withCheckIcon: false } },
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
            '--df-font-size-display': 'calc(var(--mantine-h1-font-size) * 1.15)',
            // Mantine scopes --input-height-* to the input wrapper, so a caption or button
            // beside a field cannot line up with it. Republish the default size at the root.
            '--df-input-height': 'calc(2.25rem * var(--mantine-scale))'
        },
        light: { '--df-text': 'var(--mantine-color-text)', '--df-muted': 'var(--mantine-color-dimmed)' },
        dark: { '--df-text': 'var(--mantine-color-text)', '--df-muted': 'var(--mantine-color-dimmed)' }
    };
}

export function FrameworkProvider({ children, theme, locale = 'en', ...props }) {
    const resolved = useMemo(() => theme ? mergeThemeOverrides(frameworkTheme, theme) : frameworkTheme, [theme]);
    return <MantineProvider theme={resolved} cssVariablesResolver={cssVariablesResolver} {...props}>
        <FrameworkStyles />
        <DatesProvider settings={{ locale }}>{children}</DatesProvider>
    </MantineProvider>;
}
