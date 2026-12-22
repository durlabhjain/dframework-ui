import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vite-plus/test';

const picker = vi.hoisted(() => ({ props: {} }));
vi.mock('@mantine/dates', () => ({
    DateInput: props => { picker.props = props; return null; },
    YearPickerInput: props => { picker.props = props; return null; },
    DateTimePicker: props => { picker.props = props; return null; },
    TimePicker: props => { picker.props = props; return null; },
    useDatesContext: () => ({ getLocale: () => 'en' })
}));
const { DateTimePicker } = await import('../src/lib/optional/CalendarField.jsx');

afterEach(cleanup);
const mount = props => render(<DateTimePicker aria-label="At" name="at" format="DD-MM-YYYY HH:mm"
    value="2026-01-05 10:00" {...props} />);

it('reports every change while the filter is free to run on each one', () => {
    const onChange = vi.fn();
    mount({ onChange });
    picker.props.onChange('2026-01-07 00:00:00');
    expect(onChange.mock.calls.map(([value]) => value.format('YYYY-MM-DD HH:mm'))).toEqual(['2026-01-07 00:00']);
});

it('holds a date-time draft until the check button commits it, and commits it once', () => {
    const onChange = vi.fn();
    mount({ onChange, commitOnAccept: true });
    picker.props.onChange('2026-01-07 00:00:00');
    picker.props.onChange('2026-01-07 09:30:00');
    expect(onChange).not.toHaveBeenCalled();
    // The picker reports the check button and the closing dropdown as two separate submits.
    picker.props.submitButtonProps.onClick();
    picker.props.onDropdownClose();
    expect(onChange.mock.calls.map(([value]) => value.format('YYYY-MM-DD HH:mm'))).toEqual(['2026-01-07 09:30']);
});

it('shows the draft in the input while it is uncommitted', () => {
    mount({ onChange: vi.fn(), commitOnAccept: true });
    expect(picker.props.value).toBe('2026-01-05 10:00:00');
    act(() => picker.props.onChange('2026-01-07 09:30:00'));
    expect(picker.props.value).toBe('2026-01-07 09:30:00');
});

it('clears straight away, so emptying a filter needs no second click', () => {
    const onChange = vi.fn();
    mount({ onChange, commitOnAccept: true });
    act(() => picker.props.onChange(null));
    expect(onChange.mock.calls).toEqual([[null]]);
});
