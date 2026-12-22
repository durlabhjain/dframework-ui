import { DateInput, YearPickerInput, DateTimePicker as DateTime, TimePicker as Time, useDatesContext } from '@mantine/dates';
import { useEffect, useRef } from 'react';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';
import { layers } from '../layers';

// Typed text is parsed with the display format, which dayjs supports only through this plugin.
dayjs.extend(customParseFormat);

function CalendarField({ kind, value, onChange, onAccept, onError, minDate, maxDate, minDateTime, maxDateTime,
    disableFuture, disablePast, shouldDisableDate, disabled, readOnly, label, name, format, required, onBlur,
    'aria-label': accessibleLabel, views, slotProps, helperText, error, autoFocus, id, rightSection }) {
    const date = value ? dayjs(value) : null;
    const locale = useDatesContext().getLocale();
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
    const mandatory = required ?? field?.required;
    const failed = Boolean(error || field?.error || issue);
    const text = field?.helperText || helperText || undefined;
    // The input itself restores or commits typed text on blur; this only reports the blur.
    const props = {
        'aria-label': accessibleLabel, label, name, id: id ?? field?.id, disabled, readOnly, autoFocus, required: mandatory,
        onBlur: () => onBlur?.({ target: { name } }), size: field?.size === 'small' ? 'xs' : 'sm', style: field?.style,
        error: failed ? text || true : undefined, description: failed ? undefined : text,
        clearable: !readOnly && !mandatory && !rightSection, rightSection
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
    // Read typed text strictly with the display format, also without leading zeros. The input's own
    // parser rolls 31 February into March and falls back to the browser's parser, which reads
    // 5-1-2026 as 1 May whatever the format says. Text that is not a date commits nothing and the
    // input restores the last date on blur.
    const typed = Component === DateInput && typeof format === 'string' ? text => {
        const parsed = dayjs(text, [format, format.replace(/\bDD\b/, 'D').replace(/\bMM\b/, 'M')], locale, true);
        return parsed.isValid() ? parsed.format(pattern) : null;
    } : undefined;
    return <Component {...props} valueFormat={format} dateParser={typed} popoverProps={{ zIndex: layers.popover }}
        value={date?.isValid() ? date.format(pattern) : null}
        minDate={lower ? dayjs(lower).format(pattern) : undefined}
        maxDate={upper ? dayjs(upper).format(pattern) : undefined}
        excludeDate={shouldDisableDate ? next => shouldDisableDate(dayjs(next)) : undefined}
        onChange={next => change(next ? dayjs(next) : null)} />;
}

export const DatePicker = props => <CalendarField {...props} kind="date" />;
export const DateTimePicker = props => <CalendarField {...props} kind="datetime" />;
export const TimePicker = props => <CalendarField {...props} kind="time" />;
