import { Button, Group } from '@mantine/core';
import ThemeBoundary from './ThemeBoundary';
import { optionKey } from './options';

export default function ChoiceGroup({ options = [], value, onChange, clearable, disabled, className, 'aria-label': label }) {
    return <ThemeBoundary>
        <Group role="group" aria-label={label} className={className} gap={2}>
            {options.map(item => {
                if (!item || item.hidden) return null;
                const selected = item.value === value;
                return <Button type="button" key={optionKey(item)} size="compact-sm"
                    variant={selected ? 'light' : 'default'} aria-pressed={selected} aria-label={item.ariaLabel}
                    disabled={disabled || item.disabled} leftSection={item.icon}
                    onClick={() => {
                        if (!selected || clearable) onChange(selected ? null : item.value);
                    }}>
                    {item.label}
                </Button>;
            })}
        </Group>
    </ThemeBoundary>;
}
