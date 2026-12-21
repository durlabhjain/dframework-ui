import { useForm, useStore } from '@tanstack/react-form';
import { useRef, useState } from 'react';

// Model layouts also contain unmounted wizard steps and fields populated by lookups.
// Validate a single snapshot so those fields participate in cross-field rules.
export function useModelForm({ initialValues, validationSchema, validateOnBlur, onSubmit }) {
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [isValidating, setValidating] = useState(false);
    const [busy, setSubmitting] = useState(false);
    const revision = useRef(0);
    const [defaults, setDefaults] = useState(initialValues);
    const api = useForm({
        defaultValues: defaults,
        onSubmit: ({ value }) => onSubmit({ ...value }, { resetForm })
    });
    const values = useStore(api.store, state => state.values);
    const dirty = useStore(api.store, state => !state.isDefaultValue);
    const submitting = useStore(api.store, state => state.isSubmitting);

    function resetForm(next) {
        revision.current++;
        if (next?.values) setDefaults(next.values);
        api.reset(next?.values);
        setErrors({});
        setTouched({});
        setValidating(false);
    }

    async function validateForm() {
        const request = ++revision.current;
        setValidating(true);
        try {
            const result = await validationSchema?.safeParseAsync(api.state.values);
            const next = {};
            for (const issue of result?.error?.issues ?? []) next[issue.path[0] ?? '_form'] ??= issue.message;
            if (request === revision.current) setErrors(next);
            return next;
        } finally {
            if (request === revision.current) setValidating(false);
        }
    }

    function setFieldValue(name, value, validate = true) {
        api.setFieldValue(name, value);
        // Validate on every change so a field shows its error as soon as it is touched.
        if (validate) return validateForm();
    }

    function setFieldTouched(name, value = true) {
        setTouched(previous => ({ ...previous, [name]: value }));
        if (validateOnBlur) return validateForm();
    }

    return {
        api, values, errors, touched, dirty, setFieldValue, setFieldTouched, setTouched,
        isValidating, validateForm, resetForm, isSubmitting: busy || submitting, setSubmitting,
        setValues(next) {
            const record = typeof next === 'function' ? next(api.state.values) : next;
            for (const [key, value] of Object.entries(record)) api.setFieldValue(key, value);
        },
        handleChange({ target }) {
            return setFieldValue(target.name, target.type === 'checkbox' ? target.checked : target.value);
        },
        handleBlur: event => setFieldTouched(event.target.name),
        submitForm: () => api.handleSubmit(),
        async handleSubmit(event) {
            event.preventDefault();
            const issues = await validateForm();
            if (!Object.keys(issues).length) await api.handleSubmit();
        }
    };
}
