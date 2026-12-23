import { MultiSelect, Select, Loader } from '@mantine/core';
import { layers } from '../layers';
import { optionsById, typedValue } from '../components/options';

// The host controls fetching and the value type. Saved ids may be outside the current page.
export function LookupSelect({ multiple, options = [], selected = [], value, onChange, onSearch, loading,
    disabled, optionDisabled, optionStyle, emptyValue = '', ...props }) {
    const Control = multiple ? MultiSelect : Select;
    const rows = optionsById(options);
    const visible = new Set(rows.keys());
    for (const row of selected) {
        if (!rows.has(String(row.value))) rows.set(String(row.value), row);
    }
    const original = id => typedValue(rows, id);
    // Picking the current option again keeps it; the clear button empties the field.
    return <Control searchable clearable comboboxProps={{ zIndex: layers.popover }} maxDropdownHeight={280}
        {...(multiple ? {} : { allowDeselect: false })} {...props} disabled={disabled}
        data={Array.from(rows, ([id, row]) => ({ value: id, label: String(row.label ?? ''), disabled: optionDisabled?.(row) }))}
        value={multiple ? (value ?? []).map(String) : value == null || value === emptyValue ? null : String(value)}
        onInput={event => onSearch?.(event.target.value)}
        onDropdownClose={() => { onSearch?.(''); props.onDropdownClose?.(); }}
        filter={onSearch ? ({ options: items }) => items.filter(item => visible.has(item.value)) : undefined}
        rightSection={loading ? <Loader size={16} /> : undefined}
        renderOption={({ option }) => <span style={optionStyle?.(rows.get(option.value))}>{option.label}</span>}
        onChange={next => {
            if (disabled) return;
            onSearch?.('');
            onChange(multiple ? next.map(original) : next == null ? emptyValue : original(next));
        }} />;
}
