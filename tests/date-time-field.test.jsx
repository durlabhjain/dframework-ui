import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vite-plus/test';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import DateTimeField from '../src/lib/components/Form/fields/dateTime.js';

dayjs.extend(utc);

const picker = vi.hoisted(() => ({ props: {} }));
vi.mock('@mui/x-date-pickers/DateTimePicker', () => ({ DateTimePicker: props => { picker.props = props; return null; } }));
vi.mock('../src/lib/components/useRouter/StateProvider', () => ({
    useStateContext: () => ({ systemDateTimeFormat: () => 'DD-MMM-YYYY HH:mm', stateData: { dateTime: {} } })
}));
afterEach(cleanup);

const mount = (column = {}) => {
    const formik = { values: {}, touched: {}, errors: {}, setFieldValue: vi.fn(), handleBlur: vi.fn() };
    render(<DateTimeField column={column} field="at" formik={formik} />);
    return formik;
};

it.each([null, dayjs('invalid')])('clears the field for %s without throwing (#76432)', value => {
    const formik = mount();
    picker.props.onChange(value);
    expect(formik.setFieldValue.mock.calls).toEqual([['at', null]]);
});

it('stores a localized value as an ISO string and a non-localized one as wall-clock UTC', () => {
    const date = dayjs('2026-10-27T03:15:00');
    const localized = mount({ localize: true });
    picker.props.onChange(date);
    expect(localized.setFieldValue).toHaveBeenCalledWith('at', date.toISOString());
    const plain = mount();
    picker.props.onChange(date);
    expect(plain.setFieldValue).toHaveBeenCalledWith('at', date.utcOffset(0, true).toISOString());
});
