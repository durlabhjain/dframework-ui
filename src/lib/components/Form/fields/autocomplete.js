import * as React from 'react';
import { FormHelperText } from '@mui/material';
import FormControl from '@mui/material/FormControl';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import useCascadingLookup from '../../../hooks/useCascadingLookup';

const consts = {
    limitTags: 5
}

const Field = React.memo(({ column, field, form, lookups, dependsOn = [], fieldConfigs = {}, mode, model, ...otherProps }) => {
    const { options } = useCascadingLookup({ column, form, lookups, dependsOn, model, isAutoComplete: true });
    let inputValue = form.values[field] || [];
    if (!Array.isArray(inputValue)) {
        inputValue = inputValue.split(", ").map(Number);
    }
    const selectedValues = new Set(inputValue);
    const filteredCombos = options.filter(option => selectedValues.has(option.value)) || [];
    const isDisabled = column.readOnly || (mode !== 'copy' && fieldConfigs.disabled);
    const handleAutoCompleteChange = (_, newValue) => {
        if (isDisabled) return;
        let toSave = newValue?.map(val => val.value) || [];
        // multi-select values are stored as array or as comma-separated-string based on dataFormat
        if (column.dataFormat !== 'array') {
            toSave = toSave.length ? toSave.join(', ') : '';
        }
        form.setFieldValue(field, toSave);
    };

    return (
        <FormControl
            fullWidth
            key={field}
            variant="standard"
            error={form.touched[field] && Boolean(form.errors[field])}
        >
            <Autocomplete
                {...otherProps}
                multiple
                id={field}
                limitTags={column.limitTags || consts.limitTags}
                options={options || []}
                getOptionLabel={(option) => option.label || ''}
                defaultValue={filteredCombos}
                renderInput={(params) => <TextField {...params} variant="standard" />}
                onChange={handleAutoCompleteChange}
                value={filteredCombos}
                size="small"
                disabled={isDisabled}
            />
            {form.touched[field] && form.errors[field] && <FormHelperText>{form.errors[field]}</FormHelperText>}
        </FormControl>
    )
});

export default Field;

