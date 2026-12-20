import { MantineProvider } from '@mantine/core';
import { cleanup, render, screen } from '@testing-library/react';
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
