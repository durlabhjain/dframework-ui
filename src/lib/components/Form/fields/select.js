import React, { useMemo, useCallback } from 'react';
import { FormHelperText, useTheme, IconButton, Box } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ClearIcon from '@mui/icons-material/Clear';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import useCascadingLookup from '../../../hooks/useCascadingLookup';

const EMPTY_FIELD_CONFIGS = {};

const SelectField = React.memo(({ column, field, formik, lookups, dependsOn = [], model, tTranslate, tOpts, fieldConfigs = EMPTY_FIELD_CONFIGS, ...otherProps }) => {
    const isReadOnly = column.readOnly === true || Boolean(fieldConfigs.readOnly);
    const userSelected = React.useRef(false);
    const [userHasSelected, setUserHasSelected] = React.useState(false);
    const { placeHolder } = column;
    const { options } = useCascadingLookup({ column, formik, lookups, dependsOn, userSelected, model });
    const theme = useTheme();

    const current = formik.values[field];
    const hasSelection = current || (column.treatZeroAsEmpty === false && current === 0);
    const configured = !hasSelection && !userHasSelected && column.defaultValue != null && column.defaultValue !== ''
        ? options.find(option => String(option.value) === String(column.defaultValue))
        : undefined;
    const fallback = !hasSelection && !column.multiSelect && options.length && 'IsDefault' in options[0]
        ? options.find(option => option.IsDefault)
        : undefined;
    const defaultOption = configured ?? fallback;
    const value = defaultOption ? defaultOption.value : current;
    const { setFieldValue } = formik;

    // Options can arrive after mount. Synchronize the displayed default after React commits.
    React.useEffect(() => {
        if (defaultOption && !Object.is(current, value)) setFieldValue(field, value);
    }, [current, defaultOption, field, setFieldValue, value]);

    const inputValue = column.multiSelect && !Array.isArray(value)
        ? (value ? String(value).split(',').map(item => parseInt(item, 10)) : [])
        : value;

    const handleChange = useCallback((event) => {
        formik.handleChange(event);
        if (typeof column.onChange === 'function') {
            column.onChange({ formik, value: event.target.value, options, event , t: tTranslate, tOpts});
        }
        userSelected.current = true;
        setUserHasSelected(true);
    }, [formik, column, options, tTranslate, tOpts]);

    // Determine if the current value is valid and should show the clear button
    const hasValue = column.multiSelect
        ? inputValue.length > 0
        : inputValue !== '' && inputValue != null && options.some(option => String(option.value) === String(inputValue));

    const disabledOptionValues = useMemo(() => {
        return Array.isArray(fieldConfigs.disabledOptions)
            ? new Set(fieldConfigs.disabledOptions.map((v) => String(v)))
            : null;
    }, [fieldConfigs.disabledOptions]);

    const clearSelection = useCallback((e) => {
        e.stopPropagation();
        const newValue = column.multiSelect ? [] : '';
        formik.setFieldValue(field, newValue);
        if (typeof column.onChange === 'function') {
            column.onChange({ formik, value: newValue, options, event: e, t: tTranslate, tOpts });
        }
        userSelected.current = true;
        setUserHasSelected(true);
    }, [column, formik, field, options, tTranslate, tOpts]);

    return (
        <FormControl
            fullWidth
            key={field}
            error={formik.touched[field] && formik.errors[field]}
            variant="standard">
            <InputLabel>{placeHolder ? placeHolder : ""}</InputLabel>
            <Box sx={{ position: 'relative' }}>
                <Select
                    IconComponent={KeyboardArrowDownIcon}
                    {...otherProps}
                    name={field}
                    multiple={column.multiSelect === true}
                    readOnly={isReadOnly}
                    value={column.multiSelect ? (Array.isArray(inputValue) ? inputValue : []) : `${inputValue ?? ''}`}
                    onChange={handleChange}
                    onBlur={formik.handleBlur}
                    sx={{
                        width: '100%',
                        backgroundColor: isReadOnly ? theme.palette?.action?.disabled : ''
                    }}
                >
                    {Array.isArray(options) && options.map(option => (
                        <MenuItem key={option.value} value={option.value} disabled={option.isDisabled || Boolean(disabledOptionValues?.has(String(option.value)))}>
                            {option.label}
                        </MenuItem>
                    ))}
                </Select>
                {hasValue && !isReadOnly && (
                    <IconButton
                        size="small"
                        onClick={clearSelection}
                        tabIndex={-1}
                        sx={{ position: 'absolute', right: 24, top: '50%', transform: 'translateY(-50%)', p: '2px' }}
                        aria-label={tTranslate('Clear selection', tOpts)}
                    >
                        <ClearIcon fontSize="small" />
                    </IconButton>
                )}
            </Box>
            <FormHelperText>{formik.touched[field] && formik.errors[field]}</FormHelperText>
        </FormControl>
    );
});

export default SelectField;