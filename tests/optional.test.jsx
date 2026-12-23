import { afterEach, expect, it, vi } from 'vite-plus/test';
import { cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { z } from 'zod';
import { ConfigForm, DateRangeField } from '../forms';
import { useLookup } from '../lookups';
import { dateIssue } from '../dates';
import { VirtualList } from '../virtual';
import { SeriesChart } from '../charts';

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

it('checks inclusive calendar bounds and invalid days', () => {
    expect(dateIssue('2026-02-30')).toBe('invalid');
    expect(dateIssue('2026-03-02', { min: '2026-03-03' })).toBe('min');
    expect(dateIssue('2026-03-04', { max: '2026-03-03' })).toBe('max');
    expect(dateIssue('2026-03-04', { min: '2026-03-01', maxRangeDays: 3 })).toBeNull();
    expect(dateIssue('2026-03-05', { min: '2026-03-01', maxRangeDays: 3 })).toBe('range');
});

it('isolates selected labels and search by scope, including ID zero', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    const { result, rerender } = renderHook(scope => useLookup({
        queryKey: ['items', scope], selectedId: 0, load: async ({ lookupId }) => [{ value: lookupId ?? 5, label: scope }]
    }), { wrapper, initialProps: 'first' });
    await waitFor(() => expect(result.current.selected?.label).toBe('first'));
    rerender('second');
    expect(result.current.selected).toBeNull();
    await waitFor(() => expect(result.current.options[0]?.label).toBe('second'));
    expect(result.current.selected.value).toBe(0);
    client.clear();
});

function browser() {
    vi.stubGlobal('ResizeObserver', class {
        observe() {}
        unobserve() {}
        disconnect() {}
    });
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
}

it('validates form fields and submits the parsed payload', async () => {
    browser();
    const submit = vi.fn();
    render(<MantineProvider env="test"><ConfigForm initialValues={{ title: '' }} fields={[{ name: 'title', label: 'Title' }]}
        schema={z.object({ title: z.string().trim().min(1, 'Missing') })} onSubmit={submit} submitLabel="Save" /></MantineProvider>);
    fireEvent.click(screen.getByText('Save'));
    await screen.findByText('Missing');
    expect(submit).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: ' Test ' } });
    fireEvent.click(screen.getByText('Save'));
    await waitFor(() => expect(submit).toHaveBeenCalledWith({ title: 'Test' }));
});

it('cancels a calendar draft without emitting a change', () => {
    browser();
    const accept = vi.fn();
    render(<MantineProvider env="test"><DateRangeField value={['2026-01-01', '2026-01-03']} format="YYYY-MM-DD"
        labels={{ start: 'From', end: 'To', accept: 'Apply', cancel: 'Cancel' }} onAccept={accept} /></MantineProvider>);
    fireEvent.click(screen.getByText(/2026-01-01/));
    fireEvent.click(screen.getByText('Cancel'));
    expect(accept).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText(/2026-01-01/));
    fireEvent.click(screen.getByText('Apply'));
    expect(accept).toHaveBeenCalledWith(['2026-01-01', '2026-01-03']);
});

it('renders a bounded window and a named chart', () => {
    browser();
    const draw = vi.fn(({ index }) => String(index));
    const size = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(200);
    render(<VirtualList count={10000} estimateSize={40} renderRow={draw} />);
    size.mockRestore();
    expect(draw.mock.calls.length).toBeGreaterThan(0);
    expect(draw.mock.calls.length).toBeLessThan(10000);
    render(<SeriesChart categories={['A', 'B']} values={[0, 12]} label="Totals" />);
    expect(screen.getByLabelText('Totals')).toBeTruthy();
});
