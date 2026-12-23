import { useState } from 'react';
import { Button } from '@mantine/core';
import { IconCaretDownFilled } from '@tabler/icons-react';
import ActionMenu from './ActionMenu';
import ThemeBoundary from './ThemeBoundary';

// The main button runs the chosen action; the attached menu chooses another one.
export default function SplitButton({ options, onAction, menuLabel, menuIcon = <IconCaretDownFilled size={16} />, disabled, ...props }) {
    const [value, setValue] = useState();
    const visible = options.filter(item => item && !item.hidden);
    const selected = visible.find(item => item.value === value) ?? visible[0];
    if (!selected) return null;
    return <ThemeBoundary>
        <Button.Group>
            <Button {...props} color={selected.color} className={selected.className} leftSection={selected.icon}
                disabled={disabled || selected.disabled} onClick={event => onAction(selected.value, event)}>{selected.label}</Button>
            <ActionMenu options={visible} onSelect={setValue} trigger={
                <Button {...props} color={selected.color} className={selected.className} px={8} disabled={disabled}
                    aria-label={menuLabel}>{menuIcon}</Button>
            } />
        </Button.Group>
    </ThemeBoundary>;
}
