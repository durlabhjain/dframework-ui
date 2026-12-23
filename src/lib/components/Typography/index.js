import { Text } from '@mantine/core';
import ThemeBoundary from '../ThemeBoundary';

const bodySizes = { caption: 'xs', body2: 'sm', subtitle2: 'sm', body1: 'md', subtitle1: 'md' };
const textColors = { textSecondary: 'dimmed', textPrimary: undefined, error: 'red' };

// Earlier text props keep working without reaching the DOM: `noWrap` truncates, `gutterBottom` adds a
// bottom margin, `color` becomes Mantine `c` and `sx` is ignored (use `style`).
export default function Typography({ variant = 'h2', component = 'h2', text = '', name = null, style,
    noWrap, gutterBottom, color, sx: _sx, ...rest }) {
    const heading = /^h[1-6]$/.test(variant);
    return <ThemeBoundary>
        <Text component={component} fz={heading ? variant : bodySizes[variant]} fw={heading ? 700 : undefined}
            truncate={noWrap ? 'end' : undefined} mb={gutterBottom ? '0.35em' : undefined}
            c={color in textColors ? textColors[color] : color}
            style={style} {...rest}>{text}{name && ' ' + name}</Text>
    </ThemeBoundary>;
}
