import { LookupSelect } from '../forms';
import { MantineProvider } from '@mantine/core';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vite-plus/test';
import SelectField from '../src/lib/components/Form/fields/select';

vi.mock('../src/lib/hooks/useCascadingLookup', () => ({ default: ({ lookups }) => ({ options: lookups }) }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const options = [{ value: 0, label: 'Zero', IsDefault: false }, { value: 1, label: 'First', IsDefault: true }];
const field = (value, lookups, setFieldValue, column = {}) => (
    <MantineProvider><SelectField column={column} field="choice" lookups={lookups} tTranslate={key => key}
        form={{ values: { choice: value }, setFieldValue, touched: {}, errors: {} }} /></MantineProvider>
);

it('commits defaults after async choices render and leaves valid zero alone', () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
    const set = vi.fn();
    const { rerender } = render(field('', [], set));
    expect(set).not.toHaveBeenCalled();
    rerender(field('', options, set));
    expect(screen.getByRole('combobox').value).toBe('First');
    expect(set).toHaveBeenCalledWith('choice', 1);
    rerender(field(0, options, set, { treatZeroAsEmpty: false }));
    expect(screen.getByRole('combobox').value).toBe('Zero');
    expect(set).toHaveBeenCalledTimes(1);
});

it('keeps saved labels outside the remote page and returns the original typed id', async () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
    const change = vi.fn();
    const search = vi.fn();
    render(<MantineProvider env="test"><LookupSelect value={9} selected={[{ value: 9, label: 'Saved' }]}
        options={options} onChange={change} onSearch={search} /></MantineProvider>);
    const input = screen.getByRole('combobox');
    expect(input.value).toBe('Saved');
    fireEvent.focus(input);
    fireEvent.input(input, { target: { value: 'Zer' } });
    expect(search).toHaveBeenCalledWith('Zer');
    fireEvent.click(await screen.findByText('Zero'));
    expect(change).toHaveBeenCalledWith(0);
});

it('lets the user type into a select field to filter it, but not into a read-only one', () => {
    // A Mantine Select that is not searchable renders its box read-only: there is no way to type,
    // only to scroll, which is what made a field naming every brand or country unusable.
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
    const set = vi.fn();
    render(field(1, options, set));
    expect(screen.getByRole('combobox').readOnly).toBe(false);
    cleanup();
    // A field nobody can change is not a list to search either.
    render(field(1, options, set, { readOnly: true }));
    expect(screen.getByRole('combobox').readOnly).toBe(true);
});
