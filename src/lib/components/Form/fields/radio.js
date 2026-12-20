import { FormControl, FormControlLabel, Radio, RadioGroup, FormHelperText, useTheme } from "@mui/material";

const EMPTY_FIELD_CONFIGS = {};

const Field = ({ field, form, orientation = "row", label, lookups, fieldConfigs = EMPTY_FIELD_CONFIGS, mode, tTranslate, tOpts, ...otherProps }) => {
    const handleChange = (event) => {
        if (isDisabled) return;
        form.setFieldValue(field, event.target.value);
    }

    const options = lookups ? lookups[otherProps.column.lookup] : [];
    const theme = useTheme();
    const isError = form.touched[field] && Boolean(form.errors[field]);
    const isDisabled = otherProps.column.readOnly || (mode !== 'copy' && fieldConfigs.disabled);
    const disableForCurrentValue = Boolean(otherProps?.column?.disableForValues?.includes?.(form.values[field]));
    return (
        <>
            <FormControl component="fieldset" error={isError}>
                <RadioGroup
                    row={orientation === "row"}
                    aria-label={label}
                    name={field}
                    value={form.values[field] ?? ""}
                    onChange={handleChange}
                >
                    {options?.map((option) => (
                        <FormControlLabel
                            key={option.value}
                            value={option.value}
                            control={<Radio />}
                            label={tTranslate(option.label, tOpts)}
                            disabled={isDisabled || disableForCurrentValue}
                        />
                    ))}
                </RadioGroup>
            </FormControl>
            {isError && <FormHelperText style={{ color: theme.palette.error.main }}>{form.errors[field]}</FormHelperText>}
        </>
    );
};

export default Field;
