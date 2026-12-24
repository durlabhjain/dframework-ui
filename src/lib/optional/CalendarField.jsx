import { DateInput, YearPickerInput, DateTimePicker as DateTime, TimePicker as Time, useDatesContext } from '@mantine/dates';
import { IconCalendar, IconClock } from '@tabler/icons-react';
import { useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';
import { layers } from '../layers';

// Typed text is parsed with the display format, which dayjs supports only through this plugin.
dayjs.extend(customParseFormat);

function CalendarField({ kind, value, onChange, onAccept, onError, minDate, maxDate, minDateTime, maxDateTime,
    disableFuture, disablePast, shouldDisableDate, disabled, readOnly, label, name, format, required, onBlur,
    'aria-label': accessibleLabel, views, slotProps, helperText, error, autoFocus, id, rightSection, commitOnAccept,
    placeholder }) {
    const committed = value ? dayjs(value) : null;
    // A date and a time are picked in several clicks. Where every change costs a query, the calendar
    // holds the draft and reports it once, when the check button or closing the dropdown says so.
    const [draft, setDraft] = useState();
    // The check button and the dropdown's own close both report a submit, so the draft is read
    // through a ref and taken away as it is committed; a second report then has nothing to send.
    const draftRef = useRef();
    const date = commitOnAccept && draft !== undefined ? draft : committed;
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
    // The icon says the box holds a date before anyone clicks it. It sits on the trailing edge and
    // steps aside for the clear button once there is something to clear, so the two never contend
    // for the same slot. The display format doubles as the placeholder, so an empty box shows the
    // order the reader is expected to type in - their own format, which is what `format` carries.
    const clearable = !readOnly && !mandatory && !rightSection;
    const icon = kind === 'time' ? <IconClock size={16} aria-hidden="true" /> : <IconCalendar size={16} aria-hidden="true" />;
    const props = {
        'aria-label': accessibleLabel, label, name, id: id ?? field?.id, disabled, readOnly, autoFocus, required: mandatory,
        onBlur: () => onBlur?.({ target: { name } }), size: field?.size === 'small' ? 'xs' : 'sm',
        // A field never narrower than its own box: a date reads as one control with its label.
        style: { width: '100%', ...field?.style },
        placeholder: placeholder ?? (typeof format === 'string' ? format : undefined),
        error: failed ? text || true : undefined, description: failed ? undefined : text,
        clearable,
        rightSection: rightSection ?? (clearable && date?.isValid() ? undefined : icon),
        rightSectionPointerEvents: rightSection || (clearable && date?.isValid()) ? undefined : 'none'
    };
    const change = next => {
        if (disabled || readOnly) return;
        draftRef.current = undefined;
        setDraft(undefined);
        onChange?.(next);
        onAccept?.(next);
    };
    const commitDraft = () => { if (draftRef.current !== undefined) change(draftRef.current); };
    if (kind === 'time') return <Time {...props} value={date?.format('HH:mm:ss') ?? ''}
        onChange={next => change(next ? dayjs((date ?? dayjs()).format('YYYY-MM-DD') + 'T' + next) : null)} />;
    const Component = kind === 'datetime' ? DateTime : views?.length === 1 && views[0] === 'year' ? YearPickerInput : DateInput;
    const pattern = kind === 'datetime' ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD';
    // The time control offers what the display format promises. Without this it is hours and minutes
    // in 24h, so a box reading "24-12-2026 02:30:00 PM" could only be set to 14:30:00 - and a filter
    // on an exact moment then misses every row whose seconds are not 00.
    const clock = kind === 'datetime' && typeof format === 'string' ? {
        withSeconds: format.includes('ss'),
        timePickerProps: { format: /(^|[^A-Za-z])[Aa]([^A-Za-z]|$)/.test(format) ? '12h' : '24h' }
    } : undefined;
    // Read typed text strictly with the display format, also without leading zeros. The input's own
    // parser rolls 31 February into March and falls back to the browser's parser, which reads
    // 5-1-2026 as 1 May whatever the format says. Text that is not a date commits nothing and the
    // input restores the last date on blur.
    const typed = Component === DateInput && typeof format === 'string' ? text => {
        const parsed = dayjs(text, [format, format.replace(/\bDD\b/, 'D').replace(/\bMM\b/, 'M')], locale, true);
        return parsed.isValid() ? parsed.format(pattern) : null;
    } : undefined;
    // Clearing is one click and empties the filter, so it is never held back.
    const pick = next => {
        if (!commitOnAccept || !next) return change(next ? dayjs(next) : null);
        draftRef.current = dayjs(next);
        setDraft(draftRef.current);
    };
    return <Component {...props} {...clock} valueFormat={format} dateParser={typed} popoverProps={{ zIndex: layers.popover }}
        {...(commitOnAccept && { submitButtonProps: { onClick: commitDraft }, onDropdownClose: commitDraft })}
        value={date?.isValid() ? date.format(pattern) : null}
        minDate={lower ? dayjs(lower).format(pattern) : undefined}
        maxDate={upper ? dayjs(upper).format(pattern) : undefined}
        excludeDate={shouldDisableDate ? next => shouldDisableDate(dayjs(next)) : undefined}
        onChange={pick} />;
}

export const DatePicker = props => <CalendarField {...props} kind="date" />;
export const DateTimePicker = props => <CalendarField {...props} kind="datetime" />;
export const TimePicker = props => <CalendarField {...props} kind="time" />;
