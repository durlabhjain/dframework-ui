import { TimePicker } from '../../../optional/CalendarField.jsx';
import dayjs from 'dayjs';
import utcPlugin from 'dayjs/plugin/utc.js';

dayjs.extend(utcPlugin);

const Field = ({ column, field, form, otherProps }) => {
    let inputValue = form.values[field];
    if (!column.localize && inputValue) {
        inputValue = dayjs.utc(inputValue).utcOffset(dayjs().utcOffset(), true).format();
    }
    return <TimePicker
        key={field}
        {...otherProps}
        variant="standard"
        readOnly={column.readOnly === true}
        fullWidth
        name={field} aria-label={column.accessibleLabel}
        value={inputValue ? dayjs(inputValue) : null}
        onChange={(value) => {
            if (!column.localize) {
                value = (value && value.isValid()) ? value.format('YYYY-MM-DDTHH:mm:ss') + '.000Z' : null;
            }
            return form.setFieldValue(field, value);
        }}
        onBlur={form.handleBlur}
        helperText={form.touched[field] && form.errors[field]}
        slotProps={{ textField: { fullWidth: true, helperText: form.errors[field], variant: "standard" } }}
    />
}

export default Field;