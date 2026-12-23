import { getGridDateOperators } from './gridOperators';
import dayjs from 'dayjs';
import { DatePicker, DateTimePicker } from '../../optional/CalendarField';
import utcPlugin from 'dayjs/plugin/utc.js';
import { useStateContext } from '../useRouter/StateProvider';
import utils from '../utils';

dayjs.extend(utcPlugin);
const componentMap = {
    date: DatePicker,
    dateTime: DateTimePicker
};

const isValidDate = (date) => {
    const parsedDate = dayjs(date);
    return parsedDate.isValid() && parsedDate.year() > 1900;
};

const LocalizedDatePicker = (props) => {
    const { fixedFilterFormat } = utils;
    const { item, applyValue, convert, colDef: colDefProp, columnType: explicitColumnType, apiRef } = props;
    const { systemDateTimeFormat, stateData } = useStateContext();
    // The filter panel passes apiRef and item but never colDef, so column flags come from the lookup
    // oxlint-disable-next-line react/refs -- Filter inputs expose column metadata through their imperative apiRef.
    const colDef = colDefProp ?? (item?.field ? apiRef?.current?.getColumn?.(item.field) : null);
    const columnType = explicitColumnType || colDef?.type || 'date';
    const ComponentToRender = componentMap[columnType];
    const filterFormat = fixedFilterFormat[columnType];
    const localize = colDef?.localize ?? props.localize ?? false;
    const format = systemDateTimeFormat(columnType !== "dateTime", false, stateData.dateTime);

    const pendingValue = item?.value;
    const commitValue = (newValue) => {
        if (columnType !== "date" && columnType !== "dateTime") return;
        const isPartialDate = (value) => {
            if (typeof value !== 'string') return false;
            return !dayjs(value, format, true).isValid();
        };
        if (isPartialDate(newValue)) {
            return;
        }
        if (convert) {
            if (!newValue) {
                applyValue({ ...item, value: null });
                return;
            }
            newValue = dayjs(newValue).utc();
            applyValue({ ...item, value: newValue });
            return;
        }
        if (!isValidDate(newValue)) {
            applyValue({ ...item, value: null });
            return;
        }
        // A localized column is displayed in the viewer's timezone, so the picked wall clock has to go back as UTC to match what the column stores
        if (localize && columnType === 'dateTime') {
            applyValue({ ...item, value: dayjs(newValue).utc().format(filterFormat) });
            return;
        }
        applyValue({ ...item, value: newValue.format(filterFormat) });
    };
    // A committed localized value is UTC, so it is read back through UTC to show the viewer's own time again
    const readsBackAsUtc = localize && columnType === 'dateTime' && typeof pendingValue === 'string';
    let Dateformatvalue = null;
    if (pendingValue) {
        Dateformatvalue = readsBackAsUtc ? dayjs.utc(pendingValue).local() : dayjs(pendingValue);
    }
    // The field draws the calendar itself, on the leading edge. Marking it here as well put one on
    // each side, and a right section is what turns the clear button off, so the filter kept a value
    // that could only be retyped over.
    return <ComponentToRender aria-label={colDef?.headerName ?? item.field ?? 'date-input'}
        // Picking a day and a time is several changes; the filter runs once, on the check button.
        commitOnAccept={columnType === 'dateTime'}
        format={format} value={Dateformatvalue} onChange={commitValue} />;
};

const localizedDateFormat = (colProps) => getGridDateOperators(colProps?.columnType === 'dateTime').map((operator) => ({
    ...operator,
    InputComponent: operator.requiresFilterValue !== false
        ? (props) => <LocalizedDatePicker {...props} {...colProps} />
        : undefined
}));

export default localizedDateFormat;