import { Box, InlineStyles, hashStyleProps, useMantineTheme } from '@mantine/core';

// Layout definitions belong to application code. Row values go in React style or CSS variables.
const aliases = { p: 'padding', m: 'margin', bgcolor: 'backgroundColor', pt: 'paddingTop', pb: 'paddingBottom',
    pl: 'paddingLeft', pr: 'paddingRight', px: 'paddingInline', py: 'paddingBlock', mt: 'marginTop',
    mb: 'marginBottom', ml: 'marginLeft', mr: 'marginRight', mx: 'marginInline', my: 'marginBlock' };
const colorNames = {
    'primary.main': 'var(--mantine-primary-color-filled)', 'primary.dark': 'var(--mantine-primary-color-filled-hover)',
    'secondary.main': 'var(--df-secondary)', 'success.main': 'var(--df-success)', 'error.main': 'var(--df-danger)',
    'warning.main': 'var(--df-warning)', 'info.main': 'var(--df-info)', 'error.dark': 'var(--mantine-color-red-8)',
    'common.white': 'var(--mantine-color-white)', 'error.contrastText': 'var(--mantine-color-white)',
    'text.primary': 'var(--mantine-color-text)', 'text.secondary': 'var(--mantine-color-dimmed)',
    'text.disabled': 'var(--mantine-color-disabled-color)', divider: 'var(--mantine-color-default-border)',
    'background.paper': 'var(--mantine-color-body)', 'background.default': 'var(--mantine-color-body)',
    'action.hover': 'var(--mantine-color-default-hover)', 'action.selected': 'var(--mantine-primary-color-light)',
    'action.disabledBackground': 'var(--mantine-color-disabled)', 'grey.50': 'var(--mantine-color-gray-0)',
    'grey.100': 'var(--mantine-color-gray-1)', 'grey.200': 'var(--mantine-color-gray-2)', 'grey.300': 'var(--mantine-color-gray-3)'
};
const unitless = /^(?:aspectRatio|flex|flexGrow|flexShrink|order|opacity|lineHeight|fontWeight|zIndex|gridArea|gridRow.*|gridColumn.*|WebkitLineClamp|scale|zoom|fillOpacity|strokeWidth|columnCount|--.*)$/;
const spacing = /^(padding|margin|gap$|rowGap$|columnGap$)/;
const dimensions = /^(width|height|minWidth|maxWidth|minHeight|maxHeight)$/;
const steps = ['xs', 'sm', 'md', 'lg', 'xl'];

function unit(prop, value, layout) {
    if (typeof value !== 'number') return layout && /color$|^fill$/i.test(prop) ? colorNames[value] ?? value : value;
    if (unitless.test(prop) || value === 0) return value;
    if (layout) {
        if (spacing.test(prop)) return 'calc(var(--mantine-spacing-xs) * ' + value + ')';
        if (prop === 'borderRadius') return 'calc(var(--mantine-radius-xs) * ' + value + ')';
        if (prop === 'boxShadow') return 'var(--mantine-shadow-' + steps[Math.min(4, Math.floor(value / 3))] + ')';
        if (/^border(Top|Left|Right|Bottom)?$/.test(prop)) return value + 'px solid';
        if (dimensions.test(prop) && value > 0 && value <= 1) return value * 100 + '%';
    }
    return value + 'px';
}

// Mantine emits the scoped CSS, including host CSP nonces and React 19 stylesheet deduplication.
function collect(input, theme, groups, layout, selector = '&', query = '') {
    if (typeof input === 'function') input = input(theme);
    if (!input) return;
    if (Array.isArray(input)) {
        for (const item of input) collect(item, theme, groups, layout, selector, query);
        return;
    }
    for (const [key, raw] of Object.entries(input)) {
        const value = typeof raw === 'function' ? raw(theme) : raw;
        if (value == null || typeof value === 'boolean') continue;
        if (key.startsWith('@media')) collect(value, theme, groups, layout, selector, key.slice(6));
        else if (key.startsWith('@container')) collect(value, theme, groups, layout, selector, key);
        else if (typeof value === 'object') {
            if (Object.keys(value).some(bp => steps.includes(bp))) {
                steps.forEach((bp, index) => {
                    if (bp in value) collect({ [key]: value[bp] }, theme, groups, layout, selector,
                        index ? '(min-width: ' + theme.breakpoints[steps[index - 1]] + ')' : query);
                });
            } else collect(value, theme, groups, layout, key.includes('&') ? key.replaceAll('&', selector) : selector + ' ' + key, query);
        } else {
            if (layout && key === 'typography') {
                const size = textSize(value);
                if (size) collect({ fontSize: size }, theme, groups, layout, selector, query);
                continue;
            }
            const prop = layout ? aliases[key] ?? key : key;
            const group = groups.get(selector) ?? new Map();
            const declarations = group.get(query) ?? {};
            if (typeof value === 'string' && /[{};]|<\/style/i.test(value)) continue;
            declarations[prop] = unit(prop, value, layout);
            group.set(query, declarations);
            groups.set(selector, group);
        }
    }
}

export function surface(Component, defaults, omit = []) {
    function Surface({ rules, className, ...props }) {
        const theme = useMantineTheme();
        const groups = new Map();
        collect(typeof defaults === 'function' ? defaults({ ...props, theme }) : defaults, theme, groups, false);
        collect(rules, theme, groups, true);
        for (const prop of omit) delete props[prop];
        if (!groups.size) return <Component {...props} className={className} />;
        const base = groups.get('&');
        if (groups.size === 1 && base?.size === 1 && base.has('') && typeof props.style !== 'function'
            && !Object.values(base.get('')).some(value => String(value).includes('!important'))) {
            return <Component {...props} className={className} style={{ ...base.get(''), ...props.style }} />;
        }
        const sheets = Array.from(groups, ([selector, group]) => {
            const queries = Array.from(group, ([query, styles]) => ({ query, styles })).filter(item => item.query);
            return {
                selector, styles: group.get(''),
                media: queries.filter(item => !item.query.startsWith('@container')),
                container: queries.filter(item => item.query.startsWith('@container'))
                    .map(item => ({ ...item, query: item.query.slice(10).trim() }))
            };
        });
        const name = sheets.length ? hashStyleProps({ rules: JSON.stringify(sheets) }) : '';
        return <>
            {sheets.map(({ selector, ...sheet }) => <InlineStyles key={selector} deduplicate
                selector={selector.replaceAll('&', '.' + name)} {...sheet} />)}
            <Component {...props} className={[className, name].filter(Boolean).join(' ') || undefined} />
        </>;
    }
    return Surface;
}

export const Panel = surface(Box);

const bodySizes = { caption: 'xs', body2: 'sm', subtitle2: 'sm', body1: 'md', subtitle1: 'md' };
export function textSize(variant) {
    if (/^h[1-6]$/.test(variant)) return 'var(--mantine-' + variant + '-font-size)';
    const size = bodySizes[variant];
    return size ? 'var(--mantine-font-size-' + size + ')' : undefined;
}

export const colorFor = color => ({
    primary: 'var(--mantine-primary-color-filled)', secondary: 'var(--df-secondary)', error: 'var(--df-danger)', success: 'var(--df-success)',
    warning: 'var(--df-warning)', info: 'var(--df-info)', default: 'gray', actionBlue: 'var(--mantine-primary-color-filled)'
})[color] ?? color;
export const tint = (color, fraction) => 'color-mix(in srgb, ' + color + ' ' + (fraction * 100) + '%, transparent)';

// Flex rows also support fractional column widths and standalone items in injected layouts.
const basis = span => typeof span === 'number'
        ? 'calc(' + (span / 12 * 100) + '% * var(--column-scale, 1) - var(--column-gap, 0px) * (1 - ' + span / 12 + ' * var(--column-scale, 1)))'
        : span === 'grow' ? '0px' : span;

function ColumnLayout({ container, item: _item, spacing: gap = 0, columns = 12, size, xs, sm, direction,
    flexWrap, alignItems, justifyContent, marginLeft, rules: style, ...props }) {
    const spans = size ?? (xs || sm ? { xs, sm } : undefined);
    const width = spans && typeof spans === 'object'
        ? Object.fromEntries(Object.entries(spans).map(([k, v]) => [k, basis(v)])) : basis(spans);
    return <Panel {...props} rules={[
        { minWidth: 0, width, flexGrow: spans === 'grow' ? 1 : undefined, marginLeft },
        container && { display: 'flex', flexWrap: flexWrap ?? 'wrap', flexDirection: direction, alignItems, justifyContent, gap,
            '--column-gap': 'calc(var(--mantine-spacing-xs) * ' + gap + ')', '--column-scale': 12 / columns },
        style
    ]} />;
}

export { ColumnLayout };
