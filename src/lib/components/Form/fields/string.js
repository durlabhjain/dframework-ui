import { TextInput, Textarea, PasswordInput } from '@mantine/core';

const Field = ({ column, field, form }) => {
    const Input = column.type === 'password' ? PasswordInput : column.multiline ? Textarea : TextInput;
    return <Input name={field} aria-label={column.accessibleLabel} disabled={column.disabled} readOnly={column.readOnly === true} required={column.required}
        rows={column.rows || (column.multiline ? 5 : undefined)}
        value={form.values[field] ?? column.defaultValue ?? ''}
        onChange={form.handleChange} onBlur={form.handleBlur}
        error={form.touched[field] && form.errors[field]}
        autoComplete={column.autoComplete} />;
};

export default Field;
