import { Checkbox } from '@mantine/core';

const Field = ({ column, field, form }) => (
    <Checkbox name={field} aria-label={column.accessibleLabel} disabled={column.readOnly || column.disabled === true}
        checked={Boolean(form.values[field] ?? column.defaultValue)}
        onChange={form.handleChange} onBlur={form.handleBlur}
        error={form.touched[field] && form.errors[field]} />
);

export default Field;
