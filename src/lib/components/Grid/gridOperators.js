import dayjs from 'dayjs';

// One rule for typed and pasted multi-value filters: comma, semicolon, tab and line breaks.
// Spaces separate numbers only, so text such as "New York" stays whole.
export const splitFilterValues = (text, numeric = false) => String(text ?? '')
    .split(numeric ? /[,;\s]+/ : /[,;\t\r\n]+/).map(value => value.trim()).filter(Boolean);

const empty = value => value == null || value === '';
const text = value => String(value).toLowerCase();
const boolean = value => value === true || value === 1 || value === '1' || value === 'true';
const comparisons = {
    '=': (a, b) => a === b,
    '!=': (a, b) => a !== b,
    '>': (a, b) => a > b,
    '>=': (a, b) => a >= b,
    '<': (a, b) => a < b,
    '<=': (a, b) => a <= b
};

// Operator names are part of the saved filter and server request formats.
function operators(normalize, predicates, { blanks = true, multiple = false } = {}) {
    const result = Object.entries(predicates).map(([value, compare]) => ({
        value,
        getApplyFilterFn(item) {
            if (empty(item.value)) return null;
            const expected = normalize(item.value);
            if (Number.isNaN(expected)) return null;
            return actual => {
                if (empty(actual)) return false;
                const normalized = normalize(actual);
                return !Number.isNaN(normalized) && compare(normalized, expected);
            };
        }
    }));
    if (blanks) result.push(
        { value: 'isEmpty', requiresFilterValue: false, getApplyFilterFn: () => empty },
        { value: 'isNotEmpty', requiresFilterValue: false, getApplyFilterFn: () => value => !empty(value) }
    );
    if (multiple) result.push({
        value: 'isAnyOf',
        getApplyFilterFn(item) {
            if (!Array.isArray(item.value) || !item.value.length) return null;
            const values = new Set(item.value.filter(value => !empty(value)).map(normalize).filter(value => !Number.isNaN(value)));
            return value => !empty(value) && values.has(normalize(value));
        }
    });
    return result;
}

export const getGridStringOperators = () => operators(text, {
    contains: (a, b) => a.includes(b),
    doesNotContain: (a, b) => !a.includes(b),
    equals: comparisons['='],
    doesNotEqual: comparisons['!='],
    startsWith: (a, b) => a.startsWith(b),
    endsWith: (a, b) => a.endsWith(b)
}, { multiple: true });

export const getGridNumericOperators = () => operators(Number, comparisons, { multiple: true });
export const getGridBooleanOperators = () => operators(boolean, { is: comparisons['='] }, { blanks: false });
export const getGridSingleSelectOperators = () => operators(String, {
    is: comparisons['='], not: comparisons['!=']
}, { multiple: true, blanks: false });

export const getGridDateOperators = (showTime = false) => operators(
    value => dayjs(value).startOf(showTime ? 'minute' : 'day').valueOf(),
    { is: comparisons['='], not: comparisons['!='], after: comparisons['>'], onOrAfter: comparisons['>='],
        before: comparisons['<'], onOrBefore: comparisons['<='] }
);
