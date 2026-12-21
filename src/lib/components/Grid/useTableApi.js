import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { cellValue, columnState, layoutFrom } from './tableLayout';
import { downloadRows } from './tableExport';

export default function useTableApi(table, props, setLayout, view) {
    const { apiRef, getRowId, rowSelectionModel, paginationModel, sortModel, filterModel,
        onPaginationModelChange, onSortModelChange, onFilterModelChange, onRowSelectionModelChange } = props;
    const [events] = useState(() => new Map());
    const [api] = useState(() => ({ getColumn: field => table.getColumn(field)?.columnDef.meta }));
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
    useImperativeHandle(apiRef, () => {
        const { columns, lookup } = columnState(table);
        const state = { columns: { ...columns, lookup }, rowSelection: rowSelectionModel,
            rowGrouping: { model: view.fields, groupingExpansionModel: view.expansion },
            aggregation: { model: view.model }, pagination: { paginationModel }, sorting: { sortModel }, filter: { filterModel } };
        const byId = new Map(view.rows.filter(row => !row.__isGroupRow).map(row => [getRowId(row), row]));
        return Object.assign(api, {
            state,
            setRowChildrenExpansion: view.toggle,
            setRowGroupingModel: props.onRowGroupingModelChange,
            setAggregationModel: view.aggregate,
            updateRows: view.update,
            getColumnIndex: field => columns.orderedFields.indexOf(field),
            setColumnWidth: (field, width) => table.setColumnSizing(previous => ({ ...previous, [field]: width })),
            setPinnedColumns: pins => table.setColumnPinning(pins),
            setColumnVisibilityModel: visibility => table.setColumnVisibility(visibility),
            setColumnIndex: (field, index) => {
                const order = columns.orderedFields.filter(name => name !== field);
                order.splice(index, 0, field);
                table.setColumnOrder(order);
            },
            getRowNode: id => view.nodes.get(String(id)),
            exportDataAsCsv: () => downloadRows(table, props, false),
            exportDataAsExcel: () => downloadRows(table, props, true),
            getSortModel: () => sortModel,
            getAllColumns: () => columns.orderedFields.map(field => lookup[field]),
            getColumn: field => lookup[field],
            getVisibleColumns: () => table.getVisibleLeafColumns().map(col => lookup[col.id]),
            getAllRowIds: () => [...byId.keys()],
            getRowsCount: () => byId.size,
            getCellValue: (id, field) => byId.has(id) && lookup[field] ? cellValue(lookup[field], byId.get(id), apiRef) : undefined,
            getRow: id => byId.get(id),
            getSelectedRows: () => new Map([...rowSelectionModel.ids].map(id => [id, byId.get(id)])),
            setRowSelectionModel: onRowSelectionModelChange,
            setPaginationModel: onPaginationModelChange,
            setPage: page => onPaginationModelChange({ ...paginationModel, page }),
            upsertFilterItem: item => {
                const items = [...filterModel.items];
                const index = items.findIndex(entry => item.id != null ? entry.id === item.id : entry.field === item.field);
                if (index < 0) items.push(item);
                else items[index] = item;
                onFilterModelChange({ ...filterModel, items });
            },
            setFilterModel: next => onFilterModelChange(next ?? { items: [] }),
            setSortModel: onSortModelChange,
            setColumnVisibility: (field, visible) => table.getAllLeafColumns().find(column => column.id === field)?.toggleVisibility(visible),
            exportState: () => {
                const { columns, pinnedColumns } = columnState(table);
                return { columns, pinnedColumns, rowGrouping: { model: view.fields }, aggregation: Object.keys(view.model).length ? state.aggregation : undefined, pagination: state.pagination, sorting: state.sorting, filter: state.filter };
            },
            restoreState: snapshot => {
                setLayout(previous => layoutFrom(snapshot, previous));
                if (snapshot.aggregation?.model) view.aggregate(snapshot.aggregation.model);
                if (snapshot.rowGrouping?.model) props.onRowGroupingModelChange?.(snapshot.rowGrouping.model);
                if (snapshot.sorting?.sortModel) onSortModelChange(snapshot.sorting.sortModel);
                if (!props.disableColumnFilter && snapshot.filter?.filterModel) onFilterModelChange(snapshot.filter.filterModel);
                if (snapshot.pagination?.paginationModel) onPaginationModelChange(snapshot.pagination.paginationModel);
            },
            subscribeEvent: (name, listener) => {
                if (!events.has(name)) events.set(name, new Set());
                events.get(name).add(listener);
                return () => events.get(name).delete(listener);
            }
        });
    });
    return { api, notify: event => events.get(event)?.forEach(listener => listener()) };
}
