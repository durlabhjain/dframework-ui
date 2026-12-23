import { TagsInput } from '@mantine/core';
import { getGridStringOperators, getGridNumericOperators, getGridBooleanOperators, getGridSingleSelectOperators, getGridDateOperators, splitFilterValues } from './gridOperators';

const MultiValueTagInput = ({ item, applyValue, slotProps, colDef, placeholder }) => (
    <TagsInput aria-label={colDef?.headerName ?? item.field} value={Array.isArray(item.value) ? item.value.map(String) : []}
        placeholder={placeholder} splitChars={[',', ';']} onPaste={event => {
            slotProps?.root?.onPaste?.(event);
            if (event.defaultPrevented) return;
            const values = splitFilterValues(event.clipboardData.getData('text'));
            if (!values.length) return;
            event.preventDefault();
            applyValue({ ...item, value: [...new Set([...(item.value ?? []).map(String), ...values])] });
        }}
        onChange={value => applyValue({ ...item, value })} />
);
// Replaces the isAnyOf operator's InputComponent with MultiValueTagInput on any operator list (string, or a custom string-like column type)
export const withMultiValueTagInput = (operators) => operators.map(op => (op.value === 'isAnyOf' ? { ...op, InputComponent: MultiValueTagInput } : op));
// The grid applies filterOperators[0] as the default operator for new filters, so move startsWith to the front when it's present; otherwise the list is returned unchanged
const getStringOperatorsStartsWithFirst = () => {
    const operators = withMultiValueTagInput(getGridStringOperators());
    const startsWithIndex = operators.findIndex(op => op.value === 'startsWith');
    if (startsWithIndex <= 0) {
        return operators;
    }
    const startsWith = operators[startsWithIndex];
    return [startsWith, ...operators.filter(op => op.value !== 'startsWith')];
};
const DEFAULT_FILTER_OPERATORS_BY_TYPE = {
    date: getGridDateOperators,
    dateTime: () => getGridDateOperators(true),
    string: getStringOperatorsStartsWithFirst,
    number: getGridNumericOperators,
    boolean: getGridBooleanOperators,
    singleSelect: getGridSingleSelectOperators
};
// Operators a column ends up with before any further narrowing: its own, else the default list for its type
export const resolveFilterOperators = ({ overrides, column }) => overrides.filterOperators
    ?? DEFAULT_FILTER_OPERATORS_BY_TYPE[overrides.type ?? column.type ?? 'string']?.()
    ?? getStringOperatorsStartsWithFirst();
