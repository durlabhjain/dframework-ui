import { useMemo } from 'react';
import { DateTimePicker } from '../../../optional/CalendarField.jsx';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { useStateContext } from '../../useRouter/StateProvider'

dayjs.extend(utc);

const EMPTY_FIELD_CONFIGS = {};

const Field = ({ column, field, form, otherProps, fieldConfigs = EMPTY_FIELD_CONFIGS }) => {
    const isReadOnly = column?.readOnly === true || Boolean(fieldConfigs.readOnly);
    const { systemDateTimeFormat, stateData } = useStateContext();
    const fieldValue = form.values[field];
    const dateTimeValue = useMemo(() => {
        if (!fieldValue) return null;
        return dayjs(fieldValue);
    }, [fieldValue]);
    
    return <DateTimePicker
        key={field}
        {...otherProps}
        variant="standard"
        readOnly={isReadOnly}
        fullWidth
        format={systemDateTimeFormat(false, false, stateData.dateTime)}
        name={field} aria-label={column.accessibleLabel}
        value={dateTimeValue}
        onChange={(value) => {
            // A half-typed value is an Invalid Date; toISOString() would throw, so clear it as date.js does.
            if (!value?.isValid()) {
                form.setFieldValue(field, null);
            } else if (column.localize) {
                form.setFieldValue(field, value.toISOString());
            } else {
                form.setFieldValue(field, value.utcOffset(0, true).toISOString());
            }
        }}
        onBlur={form.handleBlur}
        helperText={form.touched[field] && form.errors[field]}
        minDateTime={(column.min ? dayjs(column.min) : null)}
        maxDateTime={(column.max ? dayjs(column.max) : null)}
        slotProps={{ textField: { fullWidth: true, helperText: form.errors[field], variant: "standard" } }}
    />

}

export default Field;