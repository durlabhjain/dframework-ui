// Whole-number columns are narrowed once, by their filter inputs (withIntegerFilterValues).
export function parseFilterValue(column, value) {
    if (Array.isArray(value)) return value.map(item => parseFilterValue(column, item)).filter(item => item != null);
    if (column.type !== 'number' || value == null) return value;
    if (typeof value === 'string' && !value.trim()) return undefined;
    const number = Number(value);
    return Number.isFinite(number) ? number : undefined;
}

// GridBase owns server state. Only uncontrolled column layout belongs to the renderer.
export function layoutFrom(state = {}, previous = {}) {
    const { columns = {}, pinnedColumns } = state;
    const widths = { ...previous.columnSizing };
    for (const [field, dimension] of Object.entries(columns.dimensions ?? {})) {
        // A column that still flexes keeps no fixed width, so it goes on filling the grid.
        if (dimension.flex) delete widths[field];
        else if (dimension.width > 0) widths[field] = dimension.width;
    }
    return {
        columnVisibility: columns.columnVisibilityModel ?? previous.columnVisibility ?? {},
        columnOrder: columns.orderedFields ?? previous.columnOrder ?? [],
        columnPinning: pinnedColumns ?? previous.columnPinning ?? { left: [], right: [] },
        columnSizing: widths
    };
}

export function columnState(table) {
    const { columnVisibility, columnPinning, columnSizing } = table.getState();
    const columns = table.getAllLeafColumns();
    const lookup = Object.fromEntries(columns.map(column => [column.id, {
        ...column.columnDef.meta, width: column.getSize()
    }]));
    const dimensions = Object.fromEntries(columns.map(column => [column.id, {
        width: column.getSize(), flex: columnSizing[column.id] ? 0 : column.columnDef.meta.flex ?? 0
    }]));
    return {
        columns: { columnVisibilityModel: columnVisibility, orderedFields: columns.map(column => column.id), dimensions },
        pinnedColumns: columnPinning,
        lookup
    };
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
// Default sort: empty values first, numbers, dates and booleans by value, text by natural order.
export function compareValues(a, b) {
    if (a == null || b == null) return (a != null) - (b != null);
    if (typeof a === 'string' || typeof b === 'string') return collator.compare(String(a), String(b));
    return (a > b) - (a < b);
}

const numberOrNull = value => value == null || value === '' || Number.isNaN(Number(value)) ? null : Number(value);
// Number columns may carry their values as text, which natural order sorts wrongly (-5, -10).
export const compareNumbers = (a, b) => compareValues(numberOrNull(a), numberOrNull(b));

export function cellValue(column, row, apiRef) {
    const raw = row[column.field];
    return column.valueGetter ? column.valueGetter(raw, row, column, apiRef) : raw;
}

export const optionKey = option => option?.value ?? option?.LookupId ?? option;
export const optionLabel = option => option?.label ?? option?.DisplayValue ?? String(optionKey(option));
export function columnOptions(column, params) {
    const options = typeof column.valueOptions === 'function' ? column.valueOptions({ field: column.field, ...params }) : column.valueOptions;
    return Array.isArray(options) ? options : [];
}

// Text shown for a value outside a cell: the column formatter, else the label of its option.
export function displayValue(column, value, row, apiRef) {
    if (value == null) return '';
    if (column.valueFormatter) return column.valueFormatter(value, row, column, apiRef) ?? '';
    const option = columnOptions(column, { row }).find(item => String(optionKey(item)) === String(value));
    if (option !== undefined) return optionLabel(option);
    return value instanceof Date ? value.toISOString() : value;
}

export function filterRows(props) {
    const { rows, filterMode, filterModel, columns, apiRef } = props;
    if (filterMode === 'server' || !filterModel?.items?.length) return rows;
    const filters = filterModel.items.flatMap(item => {
        const column = columns.find(col => col.field === item.field);
        if (!column) return [];
        const operators = props.resolveFilterOperators(column);
        const operator = operators.find(op => op.value === item.operator);
        const value = parseFilterValue(column, item.value);
        const parsed = column.valueParser && value != null
            ? (Array.isArray(value) ? value.map(entry => column.valueParser(entry, null, column, apiRef))
                : column.valueParser(value, null, column, apiRef)) : value;
        const apply = operator?.getApplyFilterFn?.({ ...item, value: parsed }, column);
        if (!apply) return [];
        return [row => apply(cellValue(column, row, apiRef), row, column, apiRef)];
    });
    if (!filters.length) return rows;
    return rows.filter(row => filterModel.logicOperator === 'or'
        ? filters.some(filter => filter(row)) : filters.every(filter => filter(row)));
}
