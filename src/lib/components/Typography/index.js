import { Text } from '@mantine/core';
import ThemeBoundary from '../ThemeBoundary';

export default function MuiTypography({ variant = 'h2', component = 'h2', text = '', name = null, sx, ...rest }) {
    const heading = /^h[1-6]$/.test(variant);
    return <ThemeBoundary>
        <Text component={component} fz={heading ? 'var(--mantine-' + variant + '-font-size)' : undefined}
            fw={heading ? 700 : undefined} style={sx} {...rest}>{text}{name && ' ' + name}</Text>
    </ThemeBoundary>;
}
