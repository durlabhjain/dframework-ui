import React from 'react';
import { MultiSelect, Select } from '@mantine/core';
import useCascadingLookup from '../../../hooks/useCascadingLookup';
import { layers } from '../../../layers';
import { optionsById, typedValue } from '../../options';

const EMPTY_FIELD_CONFIGS = {};

const SelectField = React.memo(({ column, field, form, lookups, dependsOn = [], model, tTranslate, tOpts, fieldConfigs = EMPTY_FIELD_CONFIGS }) => {
    const isReadOnly = column.readOnly === true || Boolean(fieldConfigs.readOnly);
    const userSelected = React.useRef(false);
    const [userHasSelected, setUserHasSelected] = React.useState(false);
    const { placeHolder } = column;
    const { options } = useCascadingLookup({ column, form, lookups, dependsOn, userSelected, model });

    const current = form.values[field];
    const hasSelection = current || (column.treatZeroAsEmpty === false && current === 0);
    const configured = !hasSelection && !userHasSelected && column.defaultValue != null && column.defaultValue !== ''
        ? options.find(option => String(option.value) === String(column.defaultValue))
        : undefined;
    const fallback = !hasSelection && !userHasSelected && !column.multiSelect && options.length && 'IsDefault' in options[0]
        ? options.find(option => option.IsDefault)
        : undefined;
    const defaultOption = configured ?? fallback;
    const value = defaultOption ? defaultOption.value : current;
    const { setFieldValue } = form;

    // Options can arrive after mount. Synchronize the displayed default after React commits.
    React.useEffect(() => {
        if (defaultOption && !Object.is(current, value)) setFieldValue(field, value);
    }, [current, defaultOption, field, setFieldValue, value]);

    const inputValue = column.multiSelect && !Array.isArray(value)
        ? (value ? String(value).split(',').map(item => parseInt(item, 10)) : [])
        : value;

    const Control = column.multiSelect ? MultiSelect : Select;
    const byId = optionsById(options);
    const data = Array.from(byId, ([id, option]) => ({
        value: id, label: String(option.label ?? ''),
        disabled: Boolean(option.isDisabled || fieldConfigs.disabledOptions?.some(item => String(item) === id))
    }));
    const handleChange = next => {
        const original = id => typedValue(byId, id);
        const selected = column.multiSelect ? next.map(original) : next == null ? '' : original(next);
        userSelected.current = true;
        setUserHasSelected(true);
        form.setFieldValue(field, selected);
        if (typeof column.onChange === 'function') column.onChange({ form, value: selected, options, t: tTranslate, tOpts });
    };

    // Typing filters the list, as the remote lookup and the grid's own pickers already allow: a
    // field naming every brand or country is unusable when the only way in is scrolling.
    return <Control name={field} aria-label={column.accessibleLabel} placeholder={placeHolder} readOnly={isReadOnly}
        searchable={!isReadOnly} data={data} disabled={column.disabled || fieldConfigs.disabled}
        value={column.multiSelect ? inputValue.map(String) : inputValue == null ? null : String(inputValue)}
        onChange={handleChange} onBlur={() => form.setFieldTouched(field)}
        comboboxProps={{ zIndex: layers.popover }} clearable={!isReadOnly} {...(column.multiSelect ? {} : { allowDeselect: false })}
        clearButtonProps={{ 'aria-label': tTranslate('Clear selection', tOpts) }}
        error={form.touched[field] && form.errors[field]} />;
});

export default SelectField;
