import { TextInput, Textarea, PasswordInput } from '@mantine/core';

// A string column carrying JSON reads as one unbroken run. Indent it where it is only ever read,
// and leave anything that does not parse, or that can still be typed into, exactly as stored.
const indentJson = value => {
    try { return JSON.stringify(JSON.parse(value), null, 2); } catch { return value; }
};

const Field = ({ column, field, form }) => {
    const json = column.contentType === 'json' && column.readOnly === true;
    const Input = column.type === 'password' ? PasswordInput : (column.multiline || json) ? Textarea : TextInput;
    const value = form.values[field] ?? column.defaultValue ?? '';
    return <Input name={field} aria-label={column.accessibleLabel} disabled={column.disabled} readOnly={column.readOnly === true} required={column.required}
        rows={column.rows || (column.multiline || json ? 5 : undefined)}
        styles={json ? { input: { fontFamily: 'var(--mantine-font-family-monospace)' } } : undefined}
        value={json ? indentJson(value) : value}
        onChange={form.handleChange} onBlur={form.handleBlur}
        error={form.touched[field] && form.errors[field]}
        autoComplete={column.autoComplete} />;
};

export default Field;
