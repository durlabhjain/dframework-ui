import { Text } from '@mantine/core';
import { textSize } from '../layout';
import ThemeBoundary from '../ThemeBoundary';

export default function Typography({ variant = 'h2', component = 'h2', text = '', name = null, style, ...rest }) {
    const heading = /^h[1-6]$/.test(variant);
    return <ThemeBoundary>
        <Text component={component} fz={textSize(variant)}
            fw={heading ? 700 : undefined} style={style} {...rest}>{text}{name && ' ' + name}</Text>
    </ThemeBoundary>;
}
