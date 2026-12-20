import { Button, Checkbox, Group, NumberInput, Select, Stack, Textarea, TextInput } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';

const inputs = { text: TextInput, textarea: Textarea, number: NumberInput, select: Select, checkbox: Checkbox, date: DatePickerInput };

function Control({ column, field, form, disabled }) {
    const { type = 'text', label, name, props, render, required } = column;
    const error = field.state.meta.errors[0];
    const common = {
        ...props, name, label, disabled: disabled || props?.disabled, withAsterisk: required,
        error: error?.message ?? error, onBlur: field.handleBlur
    };
    if (render) return render({ field, form, inputProps: common });
    const Input = inputs[type];
    if (!Input) throw new Error(`Unsupported field type: ${type}`);
    if (type === 'checkbox') return <Checkbox {...common} checked={Boolean(field.state.value)}
        onChange={event => field.handleChange(event.currentTarget.checked)} />;
    const direct = type === 'date' || type === 'select' || type === 'number';
    return <Input {...common} value={field.state.value ?? (direct && type !== 'number' ? null : '')}
        onChange={direct ? value => field.handleChange(value) : event => field.handleChange(event.currentTarget.value)} />;
}

// The caller owns the record lifetime (key by record), schema and translated copy.
export function ConfigForm({ fields, initialValues, schema, onSubmit, onCancel, submitLabel, cancelLabel, disabled = false }) {
    const form = useForm({
        defaultValues: initialValues,
        validators: { onSubmitAsync: schema },
        onSubmit: async ({ value }) => {
            if (disabled) return;
            // Standard Schema validates inputs but does not pass transformations to onSubmit.
            await onSubmit(await z.parseAsync(schema, value));
        }
    });
    function submit(event) {
        event.preventDefault();
        event.stopPropagation();
        if (disabled || form.state.isSubmitting) return;
        return form.handleSubmit();
    }
    return (
        <form noValidate onSubmit={submit}>
            <Stack gap="sm">
                {fields.map(column => (
                    <form.Field key={column.name} name={column.name}>
                        {field => <Control column={column} form={form} field={field} disabled={disabled} />}
                    </form.Field>
                ))}
                <form.Subscribe selector={state => state.isSubmitting}>
                    {busy => (
                        <Group justify="flex-end">
                            <Button type="submit" loading={busy} disabled={disabled}>{submitLabel}</Button>
                            {onCancel && <Button type="button" variant="default" disabled={busy} onClick={onCancel}>{cancelLabel}</Button>}
                        </Group>
                    )}
                </form.Subscribe>
            </Stack>
        </form>
    );
}
