// Preserve zero, empty labels and fields used by dependent controls.
export function mapLookupItem(record) {
    if (Array.isArray(record)) return { value: record[0], label: record[1] };
    const { LookupId, DisplayValue, value, label, id, name, ...rest } = record ?? {};
    return { value: LookupId ?? value ?? id, label: DisplayValue ?? label ?? name, ...rest };
}

// Opt in per column so existing apps keep their string casts and custom validators.
export function getSelectionSchema({ yup, resolveValidationMessage, column, formLabel, id, t, tTranslate, tOpts }) {
    const required = column.required || (column.requiredIfNew && !id);
    if (column.multiSelect) {
        const schema = yup.array().nullable().label(formLabel);
        if (!required) return schema;
        const message = column.requiredMessageKey
            ? tTranslate(column.requiredMessageKey, tOpts)
            : resolveValidationMessage('requiredSelectOption', { label: formLabel }, t);
        return schema.required(message).min(1, message);
    }
    const schema = yup.mixed().nullable().label(formLabel);
    if (!required) return schema;
    const message = resolveValidationMessage('requiredSelect', { label: formLabel }, t);
    return schema.test('required', message, value =>
        value != null && value !== '' && (column.treatZeroAsEmpty === false || (value !== 0 && value !== '0'))
    );
}

// Decorate one v2 column callback, leaving transport and domain side effects to the caller.
export function selectionChange({ reset = {}, copy = {}, afterChange }) {
    return context => {
        const { formik, value, options } = context;
        for (const [name, next] of Object.entries(reset)) formik.setFieldValue(name, next, false);
        const option = options?.find(item => item.value === value);
        if (option) {
            for (const [target, source] of Object.entries(copy)) formik.setFieldValue(target, option[source]);
        }
        return afterChange?.(context);
    };
}
