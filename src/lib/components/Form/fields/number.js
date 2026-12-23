import { NumberInput } from '@mantine/core';

const bound = (value, values) => {
    const key = typeof value === 'string' && value.match(/^\{(.+)\}$/);
    const raw = key ? values[key[1]] : value;
    return raw == null || raw === '' || !Number.isFinite(Number(raw)) ? undefined : Number(raw);
};

const Field = ({ column, form, field, onBlur }) => (
    <NumberInput name={field} aria-label={column.accessibleLabel} value={form.values[field] ?? ''} readOnly={column.readOnly}
        min={bound(column.min, form.values)} max={bound(column.max, form.values)}
        decimalScale={column.precision} required={column.required} disabled={column.disabled}
        error={form.touched[field] && form.errors[field]}
        onChange={value => form.setFieldValue(field, value === '' ? null : value)}
        onBlur={event => {
            form.setFieldTouched(field);
            onBlur?.(event);
        }} />
);

export default Field;
