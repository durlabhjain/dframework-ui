import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { cellValue, columnState, layoutFrom } from './tableLayout';

// The api object and its methods keep one identity for the life of the grid; each call reads the latest render.
function createApi(table, events, setLayout, initial) {
    let latest = initial;
    const now = () => latest;
    let rowCache = {};
    const rowsById = () => {
        const { props, view } = now();
        if (rowCache.rows !== view.rows) rowCache = { rows: view.rows,
            map: new Map(view.rows.filter(row => !row.__isGroupRow).map(row => [props.getRowId(row), row])) };
        return rowCache.map;
    };
    // The table state object is replaced on every render, so it dates the column snapshot.
    let columnCache = {};
    const layout = () => {
        const state = table.getState();
        if (columnCache.state !== state) columnCache = { state, ...columnState(table) };
        return columnCache;
    };
    const state = () => {
        const { props, view } = now();
        const { columns, lookup } = layout();
        return { columns: { ...columns, lookup }, rowSelection: props.rowSelectionModel,
            rowGrouping: { model: view.fields, groupingExpansionModel: view.expansion },
            aggregation: { model: view.model }, pagination: { paginationModel: props.paginationModel },
            sorting: { sortModel: props.sortModel }, filter: { filterModel: props.filterModel } };
    };
    const api = {
        get state() { return state(); },
        setRowChildrenExpansion: (id, open) => now().view.toggle(id, open),
        setRowGroupingModel: model => now().props.onRowGroupingModelChange?.(model),
        setAggregationModel: model => now().view.aggregate(model),
        updateRows: updates => now().view.update(updates),
        getColumnIndex: field => layout().columns.orderedFields.indexOf(field),
        setColumnWidth: (field, width) => table.setColumnSizing(previous => ({ ...previous, [field]: width })),
        setPinnedColumns: pins => table.setColumnPinning(pins),
        setColumnVisibilityModel: visibility => table.setColumnVisibility(visibility),
        setColumnIndex: (field, index) => {
            const order = layout().columns.orderedFields.filter(name => name !== field);
            order.splice(index, 0, field);
            table.setColumnOrder(order);
        },
        getRowNode: id => now().view.nodes.get(String(id)),
        getSortModel: () => now().props.sortModel,
        getAllColumns: () => layout().columns.orderedFields.map(field => layout().lookup[field]),
        getColumn: field => layout().lookup[field],
        getVisibleColumns: () => table.getVisibleLeafColumns().map(col => layout().lookup[col.id]),
        getAllRowIds: () => [...rowsById().keys()],
        // Filtered and sorted, before paging.
        getSortedRowIds: () => table.getPrePaginationRowModel().rows.filter(row => !row.original.__isGroupRow)
            .map(row => now().props.getRowId(row.original)),
        getRowsCount: () => rowsById().size,
        getCellValue: (id, field) => {
            const column = layout().lookup[field];
            return rowsById().has(id) && column ? cellValue(column, rowsById().get(id), now().props.apiRef) : undefined;
        },
        getRow: id => rowsById().get(id),
        getSelectedRows: () => new Map([...now().props.rowSelectionModel.ids].map(id => [id, rowsById().get(id)])),
        setRowSelectionModel: model => now().props.onRowSelectionModelChange(model),
        selectRow: (id, isSelected = true) => {
            const ids = new Set(now().props.rowSelectionModel.ids);
            if (isSelected) ids.add(id);
            else ids.delete(id);
            now().props.onRowSelectionModelChange({ type: 'include', ids });
        },
        setPaginationModel: model => now().props.onPaginationModelChange(model),
        setPage: page => now().props.onPaginationModelChange({ ...now().props.paginationModel, page }),
        // rowIndex counts the rows of the current page, group rows included.
        scrollToIndexes: ({ rowIndex } = {}) => {
            if (rowIndex != null) now().view.scrollToIndex(rowIndex);
        },
        upsertFilterItem: item => {
            const { filterModel, onFilterModelChange } = now().props;
            const items = [...filterModel.items];
            const index = items.findIndex(entry => item.id != null ? entry.id === item.id : entry.field === item.field);
            if (index < 0) items.push(item);
            else items[index] = item;
            onFilterModelChange({ ...filterModel, items });
        },
        setFilterModel: next => now().props.onFilterModelChange(next ?? { items: [] }),
        setSortModel: model => now().props.onSortModelChange(model),
        setColumnVisibility: (field, visible) => table.getAllLeafColumns().find(column => column.id === field)?.toggleVisibility(visible),
        exportState: () => {
            const { columns, pinnedColumns } = columnState(table);
            const { aggregation, pagination, sorting, filter } = state();
            const { view } = now();
            return { columns, pinnedColumns, rowGrouping: { model: view.fields },
                aggregation: Object.keys(view.model).length ? aggregation : undefined, pagination, sorting, filter };
        },
        restoreState: snapshot => {
            const { props, view } = now();
            setLayout(previous => layoutFrom(snapshot, previous));
            if (snapshot.aggregation?.model) view.aggregate(snapshot.aggregation.model);
            if (snapshot.rowGrouping?.model) props.onRowGroupingModelChange?.(snapshot.rowGrouping.model);
            if (snapshot.sorting?.sortModel) props.onSortModelChange(snapshot.sorting.sortModel);
            if (!props.disableColumnFilter && snapshot.filter?.filterModel) props.onFilterModelChange(snapshot.filter.filterModel);
            if (snapshot.pagination?.paginationModel) props.onPaginationModelChange(snapshot.pagination.paginationModel);
        },
        subscribeEvent: (name, listener) => {
            if (!events.has(name)) events.set(name, new Set());
            events.get(name).add(listener);
            return () => events.get(name).delete(listener);
        }
    };
    return { api, sync: next => { latest = next; } };
}

export default function useTableApi(table, props, setLayout, view) {
    const { apiRef, filterModel } = props;
    const [events] = useState(() => new Map());
    const [{ api, sync }] = useState(() => createApi(table, events, setLayout, { props, view }));
    useLayoutEffect(() => { sync({ props, view }); });
    const previousColumns = useRef(props.columns);
    useEffect(() => {
        if (previousColumns.current !== props.columns) events.get('columnsChange')?.forEach(listener => listener(props.columns));
        previousColumns.current = props.columns;
    }, [events, props.columns]);
    const previousFilter = useRef(filterModel);
    useEffect(() => {
        if (previousFilter.current !== filterModel) events.get('filterModelChange')?.forEach(listener => listener(filterModel));
        previousFilter.current = filterModel;
    }, [events, filterModel]);
    useImperativeHandle(apiRef, () => api, [api]);
    return { api, notify: event => events.get(event)?.forEach(listener => listener()) };
}
