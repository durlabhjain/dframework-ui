import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vite-plus/test';
import { MantineProvider } from '@mantine/core';
import StringField from '../src/lib/components/Form/fields/string.js';

afterEach(cleanup);

const raw = '{"imageTimeOne":"09:00:00","counts":{"one":1}}';

const mount = (column, value = raw) => {
    const form = { values: { DeviceSettings: value }, touched: {}, errors: {}, handleChange: vi.fn(), handleBlur: vi.fn() };
    render(<MantineProvider><StringField field="DeviceSettings" form={form}
        column={{ type: 'string', accessibleLabel: 'settings', ...column }} /></MantineProvider>);
    return screen.getByLabelText('settings');
};

it('indents a read-only json column over several lines', () => {
    const input = mount({ contentType: 'json', readOnly: true });
    expect(input.tagName).toBe('TEXTAREA');
    expect(input.value).toBe(JSON.stringify(JSON.parse(raw), null, 2));
});

it.each([
    ['without the key', { multiline: true }],
    ['that can still be edited', { contentType: 'json' }]
])('leaves a column %s as stored', (_, column) => {
    expect(mount(column).value).toBe(raw);
});

it.each(['not json at all', '', null])('shows %p unchanged when it does not parse', value => {
    expect(mount({ contentType: 'json', readOnly: true }, value).value).toBe(value ?? '');
});
