import { Tabs } from '@mantine/core';
import ThemeBoundary from './ThemeBoundary';
import { optionKey } from './options';

// Keep selection under host control. Panels may be routes, lazy views or persistent grids.
// The strip marks which view is open; the theme colour is spent on what the page can act on,
// so the rule and the caption under it read in the text colour unless a host asks for another.
export default function ViewTabs({ options, value, onChange, grow, color = 'var(--mantine-color-text)', className, style, iconPosition = 'start', compact = false, 'aria-label': label }) {
    const visible = options.filter(item => item && !item.hidden);
    const active = visible.findIndex(item => item.value === value);
    const stacked = iconPosition === 'top';
    return <ThemeBoundary>
        {/* Mantine gives the caption flex:1, which in a grown tab strands the icon at the far edge
            while the caption centres; keep the pair together and let a long one shorten instead.
            iconPosition="top" stacks the icon over the caption instead of placing it alongside. */}
        <Tabs value={active < 0 ? null : String(active)} color={color} className={className} style={style}
            styles={{ tabLabel: { flex: '0 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' },
                ...(stacked && { tabSection: { marginInlineEnd: 0 } }) }}
            onChange={index => {
                const item = index == null ? null : visible[Number(index)];
                if (item && !item.disabled && item.value !== value) onChange?.(item.value);
            }}>
            <Tabs.List grow={grow} aria-label={label} style={{ flexWrap: 'nowrap', overflowX: 'auto' }}>
                {visible.map((item, index) => (
                    <Tabs.Tab key={optionKey(item)} value={String(index)} disabled={item.disabled}
                        {...(item.id && { id: item.id })} aria-controls={item.panelId} leftSection={item.icon} className={item.className}
                        style={{ minHeight: compact ? 36 : 48, flexShrink: grow ? 1 : 0, minWidth: 0, justifyContent: 'center',
                            ...(compact && { padding: '0.25rem 0.625rem' }),
                            // Child strips sit under a record, so they stay quieter than a page's own tabs.
                            textTransform: 'uppercase', fontWeight: 500, letterSpacing: '0.02857em',
                            fontSize: compact ? 'var(--mantine-font-size-xs)' : 'var(--mantine-font-size-sm)',
                            // Only the selected tab carries the text colour; the rest read as choices.
                            color: index === active ? undefined : 'var(--mantine-color-dimmed)',
                            ...(stacked && { flexDirection: 'column', gap: 4 }) }}
                        onFocus={event => event.currentTarget.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })}>
                        {item.label}
                    </Tabs.Tab>
                ))}
            </Tabs.List>
        </Tabs>
    </ThemeBoundary>;
}
