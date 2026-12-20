import { MultiSelect } from '@mantine/core';
import useCascadingLookup from '../../../hooks/useCascadingLookup';

export default function Field({ column, field, form, lookups, dependsOn = [], fieldConfigs = {}, mode, model }) {
    const { options } = useCascadingLookup({ column, form, lookups, dependsOn, model, isAutoComplete: true });
    const byId = new Map(options.map(item => [String(item.value), item]));
    const raw = form.values[field] ?? [];
    const selected = Array.isArray(raw) ? raw.map(String) : String(raw).split(/,\s*/).filter(Boolean);
    const disabled = column.readOnly || (mode !== 'copy' && fieldConfigs.disabled);
    return <MultiSelect searchable clearable disabled={disabled} aria-label={column.accessibleLabel}
        comboboxProps={{ zIndex: 1600 }} value={selected}
        data={Array.from(byId, ([value, item]) => ({ value, label: String(item.label), disabled: item.isDisabled }))}
        error={form.touched[field] && form.errors[field]}
        onChange={ids => {
            if (disabled) return;
            const values = ids.map(id => byId.get(id)?.value ?? id);
            form.setFieldValue(field, column.dataFormat === 'array' ? values : values.join(', '));
        }} />;
}
