import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vite-plus/test';
import { MantineProvider } from '@mantine/core';
import { DatePicker, DateTimePicker } from '../forms';

afterEach(cleanup);
const mount = props => render(<MantineProvider><DatePicker aria-label="Start" name="start" format="DD-MM-YYYY" {...props} /></MantineProvider>);

it('reads typed text with the display format, keeps the date on blur and reports the blur', () => {
    const onChange = vi.fn();
    const onBlur = vi.fn();
    mount({ value: null, onChange, onBlur });
    const input = screen.getByLabelText('Start');
    fireEvent.change(input, { target: { value: '5-1-2026' } });
    fireEvent.blur(input);
    expect(onChange.mock.calls.map(([value]) => value?.format('YYYY-MM-DD'))).toEqual(['2026-01-05']);
    expect(onBlur).toHaveBeenCalledWith({ target: { name: 'start' } });
});

it('commits nothing for text that is not a date and restores the last date on blur', () => {
    const onChange = vi.fn();
    mount({ value: '2026-01-05', onChange });
    const input = screen.getByLabelText('Start');
    for (const text of ['5-1', '31-02-2026']) fireEvent.change(input, { target: { value: text } });
    fireEvent.blur(input);
    expect(onChange).not.toHaveBeenCalled();
    expect(input.value).toBe('05-01-2026');
});

it('shows helper text as a description until there is an error', () => {
    const view = mount({ value: '2026-01-05', helperText: 'Local time' });
    expect(screen.getByText('Local time').className).toContain('description');
    view.rerender(<MantineProvider><DatePicker aria-label="Start" name="start" format="DD-MM-YYYY" value="2026-01-05" helperText="Start: required" error /></MantineProvider>);
    expect(screen.getByText('Start: required').className).toContain('error');
});

it('offers the clear button unless the field is required, including through slotProps', () => {
    const clear = () => document.querySelector('button');
    mount({ value: '2026-01-05' });
    expect(clear()).toBeTruthy();
    cleanup();
    mount({ value: '2026-01-05', slotProps: { textField: { required: true } } });
    expect(clear()).toBeNull();
});

// The clock in the dropdown has to offer every part the box displays. Without seconds a filter on an
// exact moment can only ask for :00, which matches no row whose seconds differ.
const openClock = async format => {
    render(<MantineProvider><DateTimePicker aria-label="At" name="at" format={format}
        value="2026-01-05 14:30:37" onChange={vi.fn()} /></MantineProvider>);
    fireEvent.click(screen.getByLabelText('At'));
    await waitFor(() => expect(document.querySelectorAll('.mantine-TimePicker-field').length).toBeGreaterThan(0));
    return [...document.querySelectorAll('.mantine-TimePicker-field')].map(field => field.value);
};

it('picks seconds and the day period the display format promises', async () => {
    expect(await openClock('DD-MM-YYYY hh:mm:ss A')).toEqual(['02', '30', '37', 'PM']);
});

it('keeps the clock at hours and minutes in 24h when the format shows neither', async () => {
    expect(await openClock('DD-MM-YYYY HH:mm')).toEqual(['14', '30']);
});
