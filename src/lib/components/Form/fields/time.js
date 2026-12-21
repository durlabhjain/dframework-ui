import { TimePicker } from '../../../optional/CalendarField.jsx';
import dayjs from 'dayjs';
import utcPlugin from 'dayjs/plugin/utc.js';

dayjs.extend(utcPlugin);

const Field = ({ column, field, form, otherProps }) => {
    let inputValue = form.values[field];
    if (!column.localize && inputValue) {
        inputValue = dayjs.utc(inputValue).utcOffset(dayjs().utcOffset(), true).format();
    }
    const fieldError = form.touched[field] && form.errors[field];
    return <TimePicker
        key={field}
        {...otherProps}
        readOnly={column.readOnly === true}
        name={field} aria-label={column.accessibleLabel}
        value={inputValue ? dayjs(inputValue) : null}
        onChange={(value) => {
            if (!column.localize) {
                value = (value && value.isValid()) ? value.format('YYYY-MM-DDTHH:mm:ss') + '.000Z' : null;
            }
            return form.setFieldValue(field, value);
        }}
        onBlur={form.handleBlur}
        slotProps={{ textField: fieldError ? { error: true, helperText: fieldError } : {} }}
    />
}

export default Field;