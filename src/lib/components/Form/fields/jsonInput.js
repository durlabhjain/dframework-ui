import { TextInput, Stack } from '@mantine/core';

const parseJson = (raw) => {
    if (!raw) return {};
    try { return JSON.parse(raw); } catch { return {}; }
};

export default function Field({ column, field, form }) {
    const record = parseJson(form.values[field]);
    return <Stack gap="xs">
        {Object.entries(record ?? {}).map(([key, value]) =>
            <TextInput key={key} label={key} name={key} value={value ?? ''} readOnly={column.readOnly}
                onChange={event => {
                    if (!column.readOnly) form.setFieldValue(field, JSON.stringify({ ...record, [key]: event.currentTarget.value }));
                }} />
        )}
    </Stack>;
}
