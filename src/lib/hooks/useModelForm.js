import { evaluate, useForm, useStore } from '@tanstack/react-form';
import { useEffect, useRef, useState } from 'react';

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
    // Compared here because form-core resolves dotted field names as paths when it tracks defaults.
    const dirty = !evaluate(values, defaults);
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

    // Field names are record keys: the array path and the wrapped value keep form-core from
    // reading 'a.b' or 'a[0]' as a nested path and a function value as an updater.
    function write(name, value) {
        api.setFieldValue([name], () => value);
    }

    // The host can change the initial values of a mounted form (a loaded record, base save data, a
    // value pushed by a custom field). A clean form takes them whole; a form being edited takes
    // only the changed keys the user has not edited.
    const seeded = useRef(initialValues);
    useEffect(() => {
        const previous = seeded.current;
        if (evaluate(previous, initialValues)) return;
        seeded.current = initialValues;
        if (evaluate(initialValues, defaults)) return;
        const current = api.state.values;
        if (evaluate(current, defaults)) {
            resetForm({ values: initialValues });
            return;
        }
        for (const key of Object.keys(initialValues)) {
            if (!evaluate(initialValues[key], previous?.[key]) && evaluate(current[key], defaults?.[key])) write(key, initialValues[key]);
        }
        setDefaults(initialValues);
        // oxlint-disable-next-line react/exhaustive-deps -- runs only when the host supplies different initial values; defaults and the form api are read as they are at that moment
    }, [initialValues]);

    function setFieldValue(name, value, validate = true) {
        write(name, value);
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
            for (const [key, value] of Object.entries(record)) write(key, value);
        },
        handleChange({ target }) {
            return setFieldValue(target.name, target.type === 'checkbox' ? target.checked : target.value);
        },
        handleBlur: event => setFieldTouched(event.target.name),
        submitForm: () => api.handleSubmit(),
        async handleSubmit(event) {
            event.preventDefault();
            // A form inside another one (a dialog in a record form) must not submit both.
            event.stopPropagation?.();
            const issues = await validateForm();
            if (!Object.keys(issues).length) await api.handleSubmit();
        }
    };
}
