import { DateInput, YearPickerInput, DateTimePicker as DateTime, TimePicker as Time } from '@mantine/dates';
import { useEffect, useRef } from 'react';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
dayjs.extend(customParseFormat);

function CalendarField({ kind, value, onChange, onAccept, onError, minDate, maxDate, minDateTime, maxDateTime,
    disableFuture, disablePast, shouldDisableDate, disabled, readOnly, label, name, format, required, onBlur,
    'aria-label': accessibleLabel, views, slotProps, helperText, error, autoFocus, id }) {
    const date = value ? dayjs(value) : null;
    const min = minDateTime || minDate;
    const max = maxDateTime || maxDate;
    const lower = disablePast && (!min || dayjs(min).isBefore(dayjs(), 'day')) ? dayjs() : min;
    const upper = disableFuture && (!max || dayjs(max).isAfter(dayjs(), 'day')) ? dayjs() : max;
    const unit = kind === 'datetime' ? 'second' : 'day';
    const issue = !date ? null : !date.isValid() ? 'invalidDate' :
        lower && date.isBefore(lower, unit) ? 'minDate' : upper && date.isAfter(upper, unit) ? 'maxDate' : null;
    const lastIssue = useRef();
    useEffect(() => {
        if (lastIssue.current === issue) return;
        lastIssue.current = issue;
        onError?.(issue);
    }, [issue, onError]);
    const field = typeof slotProps?.textField === 'function' ? slotProps.textField({ error: Boolean(issue) }) : slotProps?.textField;
    const props = {
        'aria-label': accessibleLabel, label, name, id: id ?? field?.id, disabled, readOnly, autoFocus, required: required ?? field?.required,
        onBlur: event => {
            if (kind === 'date' && !views && !readOnly && !disabled && format && event.target.value &&
                event.target.value !== date?.format(format) && !dayjs(event.target.value, format, true).isValid()) change(null);
            onBlur?.({ target: { name } });
        }, size: field?.size === 'small' ? 'xs' : 'sm', style: field?.style,
        error: error || field?.error || issue ? field?.helperText || helperText || true : field?.helperText || helperText,
        clearable: !readOnly && !required
    };
    const change = next => {
        if (disabled || readOnly) return;
        onChange?.(next);
        onAccept?.(next);
    };
    if (kind === 'time') return <Time {...props} value={date?.format('HH:mm:ss') ?? ''}
        onChange={next => change(next ? dayjs((date ?? dayjs()).format('YYYY-MM-DD') + 'T' + next) : null)} />;
    const Component = kind === 'datetime' ? DateTime : views?.length === 1 && views[0] === 'year' ? YearPickerInput : DateInput;
    const pattern = kind === 'datetime' ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD';
    return <Component {...props} valueFormat={format} popoverProps={{ zIndex: 1600 }}
        value={date?.isValid() ? date.format(pattern) : null}
        minDate={lower ? dayjs(lower).format(pattern) : undefined}
        maxDate={upper ? dayjs(upper).format(pattern) : undefined}
        excludeDate={shouldDisableDate ? next => shouldDisableDate(dayjs(next)) : undefined}
        onChange={next => change(next ? dayjs(next) : null)} />;
}

export const DatePicker = props => <CalendarField {...props} kind="date" />;
export const DateTimePicker = props => <CalendarField {...props} kind="datetime" />;
export const TimePicker = props => <CalendarField {...props} kind="time" />;
