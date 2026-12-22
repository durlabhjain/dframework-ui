import { useCallback, useMemo } from 'react';
import { TextInput, NativeSelect } from '@mantine/core';
import { DatePicker, DateTimePicker } from '../../optional/CalendarField';
import { LookupSelect } from '../../optional/LookupSelect';
import dayjs from 'dayjs';
import utcPlugin from 'dayjs/plugin/utc.js';
import { useStateContext } from '../useRouter/StateProvider';
import utils from '../utils';
import { getDefaultOperator } from './helper';

dayjs.extend(utcPlugin);

const ToolbarFilter = ({
    column,
    filterModel,
    setFilterModel,
    lookupData,
    tTranslate,
    tOpts
}) => {
    const { systemDateTimeFormat, stateData } = useStateContext();
    const { fixedFilterFormat } = utils;

    // Find existing filter for this column
    const existingFilter = useMemo(() => {
        return filterModel?.items?.find(item => item.field === column.field);
    }, [filterModel, column.field]);

    const operator = existingFilter?.operator || column.toolbarFilter?.defaultOperator || getDefaultOperator(column.type);
    const isMultiple = operator === 'isAnyOf';

    // Get current filter value
    // If there's an existing filter, use its value (even if it's falsy like 0, false, "")
    const filterValue = useMemo(() => {
        if (['isEmpty', 'isNotEmpty'].includes(operator)) {
            return '';
        }

        if (!existingFilter) {
            return isMultiple ? [] : '';
        }
        
        // Ensure we always return a valid controlled value (never undefined)
        const value = existingFilter.value;
        if (value === undefined || value === null) {
            return isMultiple ? [] : '';
        }
        return value;
    }, [existingFilter, isMultiple, operator]);
    // Handle filter change - use functional update to avoid filterModel dependency
    const handleFilterChange = useCallback((newValue) => {
        
        setFilterModel((prevFilterModel) => {
            const currentItems = prevFilterModel?.items || [];

            // If value is empty, remove filter
            if (newValue === '' || newValue === null || (Array.isArray(newValue) && newValue.length === 0)) {
                const newItems = currentItems.filter((item) => item.field !== column.field);
                return {
                    ...prevFilterModel,
                    items: newItems,
                };
            }

            // Update or add filter
            const newFilter = {
                field: column.field,
                operator: operator,
                value: newValue,
                type: column.type,
            };

            const otherFilters = currentItems.filter((item) => item.field !== column.field);
            return {
                ...prevFilterModel,
                items: [...otherFilters, newFilter],
            };
        });
    }, [column, setFilterModel, operator]);

    // Get operator label/symbol for display
    const getOperatorLabel = useCallback((operator, type) => {
        // For number operators, use symbols
        if (type === 'number') {
            const symbolMap = {
                '=': '=',
                '!=': '≠',
                '>': '>',
                '>=': '≥',
                '<': '<',
                '<=': '≤'
            };
            return symbolMap[operator] || operator;
        }
        
        // For string operators, use verbose labels for non-obvious ones
        // Note: 'startsWith' is included for completeness but won't be displayed
        // due to shouldShowOperator logic below (it's the default and doesn't need a label)
        if (type === 'string') {
            const labelMap = {
                'contains': 'contains',
                'equals': 'exact match',
                'startsWith': 'starts with',
                'endsWith': 'ends with',
                'isEmpty': 'is empty',
                'isNotEmpty': 'is not empty'
            };
            return labelMap[operator] || operator;
        }
        
        // For other types, return the operator as-is or a readable version
        const labelMap = {
            'is': 'is',
            'not': 'is not',
            'isAnyOf': 'any of',
            'after': 'after',
            'onOrAfter': 'on or after',
            'before': 'before',
            'onOrBefore': 'on or before'
        };
        return labelMap[operator] || operator;
    }, []);

    // Render based on column type
    const renderFilterInput = () => {
        const baseLabel = column.toolbarFilter?.label || column.headerName || column.label || column.field;
        const operatorLabel = getOperatorLabel(operator, column.type);
        
        // For number fields, prepend operator symbol. For others, append operator text if verbose
        const shouldShowOperator = column.type === 'number' || (column.type === 'string' && operator !== 'startsWith');
        const label = shouldShowOperator 
            ? (column.type === 'number' ? `${operatorLabel} ${baseLabel}` : `${baseLabel} (${operatorLabel})`)
            : baseLabel;

        const fieldLabel = tTranslate(label, tOpts);
        // Capped as well as floored, so one multi-select holding a long value does not
        // stretch far past the fields beside it.
        const common = { label: fieldLabel, size: 'xs', miw: 150, maw: 240 };
        switch (column.type) {
            case 'boolean':
                return <NativeSelect {...common} value={String(filterValue ?? '')}
                    data={['All', 'True', 'False'].map((key, idx) => ({ label: tTranslate(key, tOpts), value: idx ? key.toLowerCase() : '' }))}
                    onChange={({ currentTarget: { value } }) => handleFilterChange(value === '' ? '' : value === 'true')} />;
            case 'select':
            case 'singleSelect':
            case 'lookup': {
                const options = column.customLookup || lookupData?.[column.lookup] || [];
                return <LookupSelect {...common}
                    styles={{ input: { fontSize: 'var(--df-grid-font-size, var(--mantine-font-size-sm))' },
                        option: { fontSize: 'var(--df-grid-font-size, var(--mantine-font-size-sm))' } }} multiple={isMultiple} onChange={handleFilterChange}
                    value={utils.normalizeFilterValue({ value: filterValue, operator, isMultiple })}
                    options={options.map(option => ({ ...option, label: tTranslate(option.label ?? '', tOpts) }))} />;
            }
            case 'date':
            case 'dateTime': {
                const Picker = column.type === 'dateTime' ? DateTimePicker : DatePicker;
                const format = systemDateTimeFormat(column.type === 'date', false, stateData.dateTime);
                return <Picker label={fieldLabel} format={format} value={filterValue || null}
                    slotProps={{ textField: { size: 'small', style: { minWidth: 150 } } }}
                    onChange={value => handleFilterChange(value?.isValid() ? value.format(fixedFilterFormat[column.type]) : null)} />;
            }
            default:
                return <TextInput {...common} value={filterValue} inputMode={column.type === 'number' ? 'numeric' : undefined}
                    onChange={event => handleFilterChange(event.currentTarget.value)} />;
        }
    };

    return renderFilterInput();
};

export default ToolbarFilter;
