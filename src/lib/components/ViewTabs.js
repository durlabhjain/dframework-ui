import { Tabs } from '@mantine/core';
import ThemeBoundary from './ThemeBoundary';
import { optionKey } from './options';

// Keep selection under host control. Panels may be routes, lazy views or persistent grids.
export default function ViewTabs({ options, value, onChange, grow, color, className, style, 'aria-label': label }) {
    const visible = options.filter(item => item && !item.hidden);
    const active = visible.findIndex(item => item.value === value);
    return <ThemeBoundary>
        <Tabs value={active < 0 ? null : String(active)} color={color} className={className} style={style}
            onChange={index => {
                const item = index == null ? null : visible[Number(index)];
                if (item && !item.disabled && item.value !== value) onChange?.(item.value);
            }}>
            <Tabs.List grow={grow} aria-label={label} style={{ flexWrap: 'nowrap', overflowX: 'auto' }}>
                {visible.map((item, index) => (
                    <Tabs.Tab key={optionKey(item)} value={String(index)} disabled={item.disabled}
                        {...(item.id && { id: item.id })} aria-controls={item.panelId} leftSection={item.icon} className={item.className}
                        style={{ minHeight: 40, flexShrink: 0 }}
                        onFocus={event => event.currentTarget.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })}>
                        {item.label}
                    </Tabs.Tab>
                ))}
            </Tabs.List>
        </Tabs>
    </ThemeBoundary>;
}
