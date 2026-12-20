import dayjs from 'dayjs';

// Calendar bounds are inclusive. Requiredness and messages belong to the caller.
export function dateIssue(value, { min, max, maxRangeDays } = {}) {
    if (value == null || value === '') return null;
    const date = dayjs(value);
    if (!date.isValid() || (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && date.format('YYYY-MM-DD') !== value)) return 'invalid';
    if (min != null && date.isBefore(min, 'day')) return 'min';
    if (max != null && date.isAfter(max, 'day')) return 'max';
    if (min != null && maxRangeDays != null && date.startOf('day').diff(dayjs(min).startOf('day'), 'day') > maxRangeDays) return 'range';
    return null;
}
