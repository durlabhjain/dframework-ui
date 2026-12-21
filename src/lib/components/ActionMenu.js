import { Menu } from '@mantine/core';
import ThemeBoundary from './ThemeBoundary';
import { layers } from '../layers';
import { optionKey } from './options';

// A single focusable trigger owns the menu. Hosts decide which actions are available.
export default function ActionMenu({ trigger, options, onSelect, position = 'bottom-end', withinPortal = true }) {
    const visible = options.filter(item => item && !item.hidden);
    if (!visible.length) return trigger;
    return <ThemeBoundary>
        <Menu position={position} withinPortal={withinPortal} zIndex={layers.popover} returnFocus>
            <Menu.Target>{trigger}</Menu.Target>
            <Menu.Dropdown style={{ maxHeight: "min(22rem, 70vh)", overflowY: "auto" }}>
                {visible.map(item => (
                    <Menu.Item key={optionKey(item)} disabled={item.disabled} leftSection={item.icon}
                        color={item.color} onClick={event => {
                            if (item.disabled) return;
                            if (item.onClick) item.onClick(event);
                            else onSelect?.(item.value, event);
                        }}>
                        {item.label}
                    </Menu.Item>
                ))}
            </Menu.Dropdown>
        </Menu>
    </ThemeBoundary>;
}
