// Preserve zero, empty labels and fields used by dependent controls.
export function mapLookupItem(record) {
    if (Array.isArray(record)) return { value: record[0], label: record[1] };
    const { LookupId, DisplayValue, value, label, id, name, ...rest } = record ?? {};
    return { value: LookupId ?? value ?? id, label: DisplayValue ?? label ?? name, ...rest };
}

// Opt in per column so existing apps keep their string casts and custom validators.
export function getSelectionSchema({ z, resolveValidationMessage, column, formLabel, id, t, tTranslate, tOpts }) {
    const required = column.required || (column.requiredIfNew && (!id || id === '0'));
    if (column.multiSelect) {
        const schema = z.array(z.unknown()).nullish();
        if (!required) return schema;
        const message = column.requiredMessageKey
            ? tTranslate(column.requiredMessageKey, tOpts)
            : resolveValidationMessage('requiredSelectOption', { label: formLabel }, t);
        return z.array(z.unknown(), { error: message }).min(1, message);
    }
    const schema = z.unknown();
    if (!required) return schema;
    const message = resolveValidationMessage('requiredSelect', { label: formLabel }, t);
    return schema.refine(value =>
        value != null && String(value).trim() !== '' && (column.treatZeroAsEmpty === false || (value !== 0 && value !== '0'))
    , message);
}

// Decorate one v2 column callback, leaving transport and domain side effects to the caller.
export function selectionChange({ reset = {}, copy = {}, afterChange }) {
    return context => {
        const { form, value, options } = context;
        for (const [name, next] of Object.entries(reset)) form.setFieldValue(name, next, false);
        const option = options?.find(item => item.value === value);
        if (option) {
            for (const [target, source] of Object.entries(copy)) form.setFieldValue(target, option[source]);
        }
        return afterChange?.(context);
    };
}
