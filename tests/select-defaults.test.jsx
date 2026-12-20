import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vite-plus/test';
import SelectField from '../src/lib/components/Form/fields/select';

vi.mock('../src/lib/hooks/useCascadingLookup', () => ({ default: ({ lookups }) => ({ options: lookups }) }));
afterEach(cleanup);

const options = [{ value: 0, label: 'Zero', IsDefault: false }, { value: 1, label: 'First', IsDefault: true }];
const field = (value, lookups, setFieldValue, column = {}) => (
    <SelectField column={column} field="choice" lookups={lookups} tTranslate={key => key}
        formik={{ values: { choice: value }, setFieldValue, touched: {}, errors: {} }} />
);

it('commits defaults after async choices render and leaves valid zero alone', () => {
    const set = vi.fn(() => expect(screen.getByRole('combobox').textContent).toBe('First'));
    const { rerender } = render(field('', [], set));
    expect(set).not.toHaveBeenCalled();
    rerender(field('', options, set));
    expect(set).toHaveBeenCalledWith('choice', 1);
    rerender(field(0, options, set, { treatZeroAsEmpty: false }));
    expect(screen.getByRole('combobox').textContent).toBe('Zero');
    expect(set).toHaveBeenCalledTimes(1);
});
