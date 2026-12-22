import { Tabs } from '@mantine/core';
import ThemeBoundary from './ThemeBoundary';
import { optionKey } from './options';

// Keep selection under host control. Panels may be routes, lazy views or persistent grids.
export default function ViewTabs({ options, value, onChange, grow, color, className, style, 'aria-label': label }) {
    const visible = options.filter(item => item && !item.hidden);
    const active = visible.findIndex(item => item.value === value);
    return <ThemeBoundary>
        {/* Mantine gives the caption flex:1, which in a grown tab strands the icon at the far edge
            while the caption centres; keep the pair together and let a long one shorten instead. */}
        <Tabs value={active < 0 ? null : String(active)} color={color} className={className} style={style}
            styles={{ tabLabel: { flex: '0 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' } }}
            onChange={index => {
                const item = index == null ? null : visible[Number(index)];
                if (item && !item.disabled && item.value !== value) onChange?.(item.value);
            }}>
            <Tabs.List grow={grow} aria-label={label} style={{ flexWrap: 'nowrap', overflowX: 'auto' }}>
                {visible.map((item, index) => (
                    <Tabs.Tab key={optionKey(item)} value={String(index)} disabled={item.disabled}
                        {...(item.id && { id: item.id })} aria-controls={item.panelId} leftSection={item.icon} className={item.className}
                        style={{ minHeight: 48, flexShrink: grow ? 1 : 0, minWidth: 0, justifyContent: 'center',
                            textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.02857em' }}
                        onFocus={event => event.currentTarget.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })}>
                        {item.label}
                    </Tabs.Tab>
                ))}
            </Tabs.List>
        </Tabs>
    </ThemeBoundary>;
}
