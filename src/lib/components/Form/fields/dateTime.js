import { useMemo } from 'react';
import { DateTimePicker } from '../../../optional/CalendarField.jsx';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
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
    const fieldError = form.touched[field] && form.errors[field];

    return <DateTimePicker
        key={field}
        {...otherProps}
        readOnly={isReadOnly}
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
        minDateTime={(column.min ? dayjs(column.min) : null)}
        maxDateTime={(column.max ? dayjs(column.max) : null)}
        slotProps={{ textField: fieldError ? { error: true, helperText: fieldError } : {} }}
    />

}

export default Field;