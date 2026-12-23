import { TagsInput } from '@mantine/core';

export default function Field({ isAdd, column, field, form, fieldConfigs = {} }) {
    const raw = form.values[field] || [];
    const tags = Array.isArray(raw) ? raw : raw.split(',').map(item => item.trim());
    const fixed = column.hasDefault && !isAdd ? tags[0] : undefined;
    const disabled = column.readOnly || (fieldConfigs.disabled ?? column.disabled);
    return <TagsInput value={tags} disabled={disabled} aria-label={column.accessibleLabel}
        acceptValueOnBlur maxTags={Number(column.max) || undefined}
        error={form.touched[field] && form.errors[field]}
        onChange={next => {
            if (disabled || (fixed && next[0] !== fixed)) return;
            form.setFieldValue(field, column.dataFormat === 'array' ? next : next.join(','));
        }} />;
}
