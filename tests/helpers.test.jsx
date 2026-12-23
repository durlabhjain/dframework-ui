import { cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vite-plus/test';
import { MantineProvider } from '@mantine/core';
import { throwIfAborted, throwIfQueryFailed } from '../src/lib/queryResult';
import { buildCsv } from '../src/lib/components/Grid/helper';
import SplitButton from '../src/lib/components/SplitButton';
import GridCellButton from '../src/lib/components/GridCellButton';
import { dialogWidths } from '../src/lib/components/Dialog';
import { useTranslationOptions } from '../src/lib/hooks/useModelTranslation';

afterEach(cleanup);

it('turns a cancelled or failed request result into a thrown error', () => {
    expect(() => throwIfAborted({ error: true, aborted: true })).toThrow(expect.objectContaining({ name: 'AbortError' }));
    expect(() => throwIfQueryFailed({ error: true, aborted: true })).toThrow(expect.objectContaining({ name: 'AbortError' }));
    expect(() => throwIfQueryFailed({ error: true, message: 'Network error' })).toThrow('Network error');
    expect(() => throwIfQueryFailed({ success: false, errors: ['a', 'b'] })).toThrow('a, b');
    expect(() => throwIfQueryFailed({ success: false }, 'Try again')).toThrow('Try again');
    expect(() => throwIfQueryFailed({ success: true, records: [] })).not.toThrow();
    expect(() => throwIfQueryFailed(undefined)).not.toThrow();
});

it('runs the chosen action and labels the menu button from props', () => {
    const onAction = vi.fn();
    render(<MantineProvider><SplitButton menuLabel="More actions" onAction={onAction}
        options={[{ value: 'save', label: 'Save' }, { value: 'send', label: 'Send', color: 'red' }, { value: 'x', label: 'Hidden', hidden: true }]} /></MantineProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onAction).toHaveBeenCalledWith('save', expect.anything());
    expect(screen.getByRole('button', { name: 'More actions' })).toBeTruthy();
});

it('activates a grid cell button by click and keyboard unless disabled', () => {
    const onActivate = vi.fn();
    const view = render(<GridCellButton onActivate={onActivate}>Open</GridCellButton>);
    const button = screen.getByRole('button', { name: 'Open' });
    expect(button.className).toBe('df-grid-link');
    fireEvent.click(button);
    fireEvent.keyDown(button, { key: 'Enter' });
    fireEvent.keyDown(button, { key: 'a' });
    expect(onActivate).toHaveBeenCalledTimes(2);
    view.rerender(<GridCellButton onActivate={onActivate} disabled>Open</GridCellButton>);
    fireEvent.click(button);
    fireEvent.keyDown(button, { key: ' ' });
    expect(onActivate).toHaveBeenCalledTimes(2);
    expect(button.tabIndex).toBe(-1);
});

it('keeps translation options stable until the translator or language changes', () => {
    const t = key => key;
    const i18n = { language: 'en' };
    const { result, rerender } = renderHook(() => useTranslationOptions(t, i18n));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
    i18n.language = 'de';
    rerender();
    expect(result.current).not.toBe(first);
    expect(dialogWidths.sm).toBe(600);
});

it('escapes formula-like CSV headers and labels while preserving negative numbers', () => {
    const columns = [
        { field: 'id', headerName: '=Title', valueOptions: [{ value: 1, label: '=Name' }] },
        { field: 'amount' }, { field: 'code', valueFormatter: () => '+Label' }
    ];
    expect(buildCsv({ columns, rows: [{ id: 1, amount: -2, code: 3 }] }))
        .toBe("\uFEFF'=Title,amount,code\r\n'=Name,-2,'+Label");
});

it.each([["-1 234,5"], ["-1’234.5"], ['-1e-7'], ['-12.5 %']])('exports the negative number %s without an apostrophe', shown => {
    const csv = buildCsv({ columns: [{ field: 'n', valueFormatter: () => shown }], rows: [{ n: -1 }] });
    expect(csv.split('\r\n')[1].replaceAll('"', '')).toBe(shown);
});
