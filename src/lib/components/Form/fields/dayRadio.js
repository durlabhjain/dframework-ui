import { useState } from 'react';
import { Button, Group, Radio } from '@mantine/core';

const days = [
    { label: 'Sunday', value: 0, display: 'S' },
    { label: 'Monday', value: 1, display: 'M' },
    { label: 'Tuesday', value: 2, display: 'T' },
    { label: 'Wednesday', value: 3, display: 'W' },
    { label: 'Thursday', value: 4, display: 'T' },
    { label: 'Friday', value: 5, display: 'F' },
    { label: 'Saturday', value: 6, display: 'S' },
];

const presets = { '1000001': 'Weekends (Sat - Sun)', '0111110': 'Weekdays (Mon - Fri)', Custom: 'Specific days' };

export default function DaySelection({ name, field, form, expired, column, tTranslate = text => text, tOpts }) {
    const disabled = Boolean(expired || column.readOnly);
    const key = name || field;
    const value = form.values[key];
    const [presetSelected, setPresetSelected] = useState(false);
    const empty = '0000000';
    const update = (next, preset) => {
        if (disabled) return;
        form.setFieldValue(key, next);
        setPresetSelected(preset);
    };
    // Presets and the day buttons read as one control, so they share a row and wrap together.
    return <Group gap="md" align="center">
        <Radio.Group name={key} value={!value ? '' : presets[value] ? value : 'Custom'}
            error={form.touched[field] && form.errors[field]}
            onChange={next => update(next === 'Custom' ? empty : next, next !== 'Custom')}>
            <Group>{Object.entries(presets).map(([id, label]) =>
                <Radio key={id} value={id} label={tTranslate(label, tOpts)} disabled={disabled} />)}</Group>
        </Radio.Group>
        <Group gap={4}>
            {days.map(day => {
                const selected = value?.[day.value] === '1';
                return <Button key={day.value} size="compact-sm" radius="xl" aria-label={tTranslate(day.label, tOpts)}
                    disabled={disabled} aria-disabled={disabled} aria-pressed={selected} variant={selected ? 'filled' : 'light'}
                    onClick={() => {
                        const mask = (presetSelected ? empty : value || empty).split('');
                        mask[day.value] = mask[day.value] === '1' ? '0' : '1';
                        update(mask.join(''), false);
                    }}>{day.display}</Button>;
            })}
        </Group>
    </Group>;
}
