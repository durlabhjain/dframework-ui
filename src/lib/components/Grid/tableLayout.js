// GridBase owns server state. Only uncontrolled column layout belongs to the renderer.
export function layoutFrom(state, previous = {}) {
    const { columns = {}, pinnedColumns } = state;
    const widths = { ...previous.columnSizing };
    for (const [field, dimension] of Object.entries(columns.dimensions ?? {})) {
        if (dimension.width > 0) widths[field] = dimension.width;
    }
    return {
        columnVisibility: columns.columnVisibilityModel ?? previous.columnVisibility ?? {},
        columnOrder: columns.orderedFields ?? previous.columnOrder ?? [],
        columnPinning: pinnedColumns ?? previous.columnPinning ?? { left: [], right: [] },
        columnSizing: widths
    };
}

export function columnState(table) {
    const { columnVisibility, columnPinning } = table.getState();
    const columns = table.getAllLeafColumns();
    const lookup = Object.fromEntries(columns.map(column => [column.id, {
        ...column.columnDef.meta, width: column.getSize()
    }]));
    const dimensions = Object.fromEntries(columns.map(column => [column.id, { width: column.getSize() }]));
    return {
        columns: { columnVisibilityModel: columnVisibility, orderedFields: columns.map(column => column.id), dimensions },
        pinnedColumns: columnPinning,
        lookup
    };
}

export function cellValue(column, row, apiRef) {
    const raw = row[column.field];
    return column.valueGetter ? column.valueGetter(raw, row, column, apiRef) : raw;
}

export function filterRows(props) {
    const { rows, filterMode, filterModel, columns, apiRef } = props;
    if (filterMode === 'server' || !filterModel?.items?.length) return rows;
    const filters = filterModel.items.flatMap(item => {
        const column = columns.find(col => col.field === item.field);
        if (!column) return [];
        const operators = props.resolveFilterOperators(column);
        const operator = operators.find(op => op.value === item.operator);
        const apply = operator?.getApplyFilterFn?.(item, column);
        if (!apply) return [];
        return [row => apply(cellValue(column, row, apiRef), row, column, apiRef)];
    });
    if (!filters.length) return rows;
    return rows.filter(row => filterModel.logicOperator === 'or'
        ? filters.some(filter => filter(row)) : filters.every(filter => filter(row)));
}
