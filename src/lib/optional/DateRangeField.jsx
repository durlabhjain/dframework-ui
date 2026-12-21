import { useState } from 'react';
import { Button, Group, Popover, Stack } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import dayjs from 'dayjs';
import { dateIssue } from './dateIssue';
import { layers } from '../layers';

const iso = value => dayjs(value).format('YYYY-MM-DD');

export function DateRangeField({ value, onAccept, min, max, maxRangeDays, labels, disabled, format, size, fullWidth }) {
    const [draft, setDraft] = useState(null);
    const [start, end] = draft ?? value;
    const capped = start && maxRangeDays > 0 ? iso(dayjs(start).add(maxRangeDays, 'day')) : null;
    const limit = capped && (!max || capped < max) ? capped : max;
    const valid = Boolean(start && end && !dateIssue(start, { min, max }) && !dateIssue(end, { min: start, max: limit }));
    const close = accept => {
        setDraft(null);
        if (accept && valid && !disabled) onAccept([start, end]);
    };
    const changeStart = next => {
        let nextEnd = end;
        if (next && maxRangeDays > 0) {
            const suggested = iso(dayjs(next).add(maxRangeDays, 'day'));
            nextEnd = max && suggested > max ? max : suggested;
        } else if (next && end && next > end) nextEnd = null;
        setDraft([next, nextEnd]);
    };
    const props = { size, disabled, valueFormat: format, clearable: true, popoverProps: { withinPortal: false } };
    const caption = value.map((date, index) => date ? dayjs(date).format(format) : index ? labels.end : labels.start).join(' – ');
    return (
        <Popover opened={draft !== null} onDismiss={() => close(true)} position="bottom-start" trapFocus returnFocus
            closeOnEscape={false} zIndex={layers.modal}>
            <Popover.Target>
                <Button variant="default" size={size} disabled={disabled} fullWidth={fullWidth}
                    onClick={() => draft ? close(true) : setDraft(value)}>{caption}</Button>
            </Popover.Target>
            <Popover.Dropdown onKeyDown={event => {
                if (event.key === 'Escape') {
                    event.stopPropagation();
                    close(false);
                }
            }}>
                <Stack gap="xs">
                    <DateInput {...props} label={labels.start} value={start} onChange={changeStart} minDate={min} maxDate={max} />
                    <DateInput {...props} label={labels.end} value={end} onChange={next => setDraft([start, next])}
                        minDate={start ?? min} maxDate={limit} />
                    <Group justify="flex-end">
                        <Button variant="default" onClick={() => close(false)}>{labels.cancel}</Button>
                        <Button disabled={!valid || disabled} onClick={() => close(true)}>{labels.accept}</Button>
                    </Group>
                </Stack>
            </Popover.Dropdown>
        </Popover>
    );
}
