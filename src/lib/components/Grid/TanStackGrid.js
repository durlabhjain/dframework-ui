import { useEffect, useEffectEvent, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { functionalUpdate, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { DataGridPremium } from '@mui/x-data-grid-premium';
import { cellValue, columnState, filterRows, layoutFrom } from './tableLayout';

const rowHeight = 38;
const cellStyle = { padding: '6px 10px', boxSizing: 'border-box', textAlign: 'start', whiteSpace: 'nowrap',
    textOverflow: 'ellipsis', overflow: 'hidden', borderBottom: '1px solid var(--mantine-color-default-border, #ddd)' };
const buttonStyle = { border: 0, background: 'transparent', font: 'inherit', color: 'inherit', cursor: 'pointer' };

function useTableApi(table, props, setLayout) {
    const { apiRef, rows, getRowId, rowSelectionModel, paginationModel, sortModel, filterModel,
        onPaginationModelChange, onSortModelChange, onFilterModelChange, onRowSelectionModelChange } = props;
    const [events] = useState(() => new Map());
    const [api] = useState(() => ({}));
    useImperativeHandle(apiRef, () => {
        const { columns, lookup } = columnState(table);
        const state = { columns: { ...columns, lookup }, rowSelection: rowSelectionModel,
            pagination: { paginationModel }, sorting: { sortModel }, filter: { filterModel } };
        const byId = new Map(rows.map(row => [getRowId(row), row]));
        return Object.assign(api, {
            state,
            getSortModel: () => sortModel,
            getAllColumns: () => columns.orderedFields.map(field => lookup[field]),
            getColumn: field => lookup[field],
            getVisibleColumns: () => table.getVisibleLeafColumns().map(col => lookup[col.id]),
            getAllRowIds: () => [...byId.keys()],
            getRow: id => byId.get(id),
            getSelectedRows: () => new Map([...rowSelectionModel.ids].map(id => [id, byId.get(id)])),
            setRowSelectionModel: onRowSelectionModelChange,
            setPaginationModel: onPaginationModelChange,
            setPage: page => onPaginationModelChange({ ...paginationModel, page }),
            setFilterModel: onFilterModelChange,
            setSortModel: onSortModelChange,
            setColumnVisibility: (field, visible) => table.getColumn(field)?.toggleVisibility(visible),
            exportState: () => {
                const { columns, pinnedColumns } = columnState(table);
                return { columns, pinnedColumns, pagination: state.pagination, sorting: state.sorting, filter: state.filter };
            },
            restoreState: snapshot => {
                setLayout(previous => layoutFrom(snapshot, previous));
                if (snapshot.sorting?.sortModel) onSortModelChange(snapshot.sorting.sortModel);
                if (snapshot.filter?.filterModel) onFilterModelChange(snapshot.filter.filterModel);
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

function ColumnControls({ table, toolbar, toggleFilters }) {
    const { tTranslate, tOpts, effectivePermissions: permissions, clearFilters, handleExport, isStaticDataMode, model } = toolbar;
    const label = key => tTranslate(key, tOpts);
    const [open, setOpen] = useState(false);
    const movable = table.getAllLeafColumns();
    const move = (index, delta) => {
        const order = movable.map(col => col.id);
        order.splice(index + delta, 0, ...order.splice(index, 1));
        table.setColumnOrder(order);
    };
    return <>
        {permissions.showColumnsOrder && <span style={{ position: 'relative' }}>
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{label('COLUMNS')}</button>
            {open && <div onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}
                style={{ position: 'absolute', insetInlineEnd: 0, zIndex: 10, background: 'var(--mantine-color-body, white)',
                    padding: 10, maxHeight: '40vh', overflow: 'auto', boxShadow: '0 3px 12px #0003' }}>
                {movable.map((col, index) => <div key={col.id} style={{ display: 'flex', whiteSpace: 'nowrap' }}>
                    <label style={{ flex: 1 }}><input type="checkbox" disabled={!col.getCanHide()} checked={col.getIsVisible()}
                        onChange={col.getToggleVisibilityHandler()} />{col.columnDef.meta.headerName ?? col.id}</label>
                    <button type="button" aria-label={col.id + ' ←'} disabled={!index} onClick={() => move(index, -1)}>←</button>
                    <button type="button" aria-label={col.id + ' →'} disabled={index === movable.length - 1} onClick={() => move(index, 1)}>→</button>
                    {['left', 'right'].map(side => <button type="button" key={side} aria-pressed={col.getIsPinned() === side}
                        disabled={!col.getCanPin()} onClick={() => col.pin(col.getIsPinned() === side ? false : side)}>
                        {label(side === 'left' ? 'Pin to left' : 'Pin to right')}</button>)}
                </div>)}
            </div>}
        </span>}
        {permissions.filter && <>
            <button type="button" onClick={toggleFilters}>{label('FILTERS')}</button>
            <button type="button" onClick={clearFilters}>{label('CLEAR FILTER')}</button>
        </>}
        {permissions.export && !isStaticDataMode && model.exportFormats?.csv !== false &&
            <button type="button" data-content-type="text/csv" onClick={handleExport}>CSV</button>}
    </>;
}

function HeaderFilter({ column, model, change, delay, toolbar }) {
    const { field, type, headerName } = column;
    const current = model.items.find(item => item.field === field);
    const operators = toolbar.resolveFilterOperators(column);
    const operator = operators.find(op => op.value === current?.operator) ?? operators[0];
    const value = current?.value ?? '';
    const [draft, setDraft] = useState(null);
    const commit = next => {
        const items = model.items.filter(item => item.field !== field);
        if (next != null && next !== '') items.push({ id: current?.id ?? field, field, type,
            operator: operator.value, value: next });
        change({ ...model, items });
    };
    const applyDraft = useEffectEvent(next => {
        setDraft(null);
        commit(next);
    });
    useEffect(() => {
        if (draft == null) return undefined;
        const timer = setTimeout(() => applyDraft(draft), delay);
        return () => clearTimeout(timer);
    }, [draft, delay]);
    if (!operator) return null;
    if (type === 'date' || type === 'dateTime' || (type === 'singleSelect' && !column.valueOptions)) {
        const Input = column.filterOperators && operator.InputComponent;
        return Input ? <Input item={{ field, operator: operator.value, ...current }} colDef={column}
            applyValue={item => commit(item.value)} /> : null;
    }
    if (type === 'boolean' || type === 'singleSelect') {
        const options = type === 'boolean' ? [true, false] : typeof column.valueOptions === 'function'
            ? column.valueOptions({ field }) : column.valueOptions;
        const keyOf = item => item?.value ?? item?.LookupId ?? item;
        return <select aria-label={headerName ?? field} style={{ width: '100%' }} value={String(value)}
            onChange={event => commit(event.target.selectedIndex ? keyOf(options[event.target.selectedIndex - 1]) : '')}>
            <option value="" />
            {options.map(item => <option key={String(keyOf(item))} value={String(keyOf(item))}>
                {item?.label ?? item?.DisplayValue ?? String(keyOf(item))}</option>)}
        </select>;
    }
    return <input type={type === 'number' ? 'number' : 'search'} aria-label={headerName ?? field}
        style={{ width: '100%' }} value={draft ?? value} onChange={event => setDraft(event.target.value)} />;
}

function DataCell({ column, record, props, style, api }) {
    const { apiRef, onCellClick, onCellDoubleClick } = props;
    const definition = column.columnDef.meta;
    const { field, valueFormatter, renderCell, getActions } = definition;
    const value = record.getValue(field);
    const formattedValue = valueFormatter ? valueFormatter(value, record.original, definition, apiRef) : value;
    const params = { id: props.getRowId(record.original), field, value, formattedValue, row: record.original,
        colDef: definition, api, rowNode: { type: 'leaf' }, tabIndex: 0, hasFocus: false };
    const details = { api };
    const actions = getActions?.(params);
    const className = typeof definition.cellClassName === 'function' ? definition.cellClassName(params) : definition.cellClassName;
    return <td tabIndex={-1} className={className} style={{ ...style, textAlign: definition.align ?? style.textAlign }} data-field={field}
        onKeyDown={event => {
            if (event.target !== event.currentTarget) return;
            if (event.key === 'Enter') {
                event.preventDefault();
                event.currentTarget.click();
            }
            if (event.key === 'F2') onCellDoubleClick?.(params, event, details);
        }}
        onClick={event => onCellClick?.(params, event, details)}
        onDoubleClick={event => onCellDoubleClick?.(params, event, details)}>
        {actions ? actions.map(({ key, props: action }) => <button key={key} type="button" style={buttonStyle}
            data-action={action['data-action']} aria-label={action.label} disabled={action.disabled}
            onClick={action.onClick}>{action.icon ?? action.label}</button>)
            : renderCell ? renderCell(params) : formattedValue == null ? '' : String(formattedValue)}
    </td>;
}

function cellPosition(column) {
    const pinned = column.getIsPinned();
    return { ...cellStyle, width: column.getSize(), position: pinned ? 'sticky' : 'relative',
        left: pinned === 'left' ? column.getStart('left') : undefined,
        right: pinned === 'right' ? column.getAfter('right') : undefined,
        zIndex: pinned ? 1 : undefined, background: 'inherit' };
}

function TableView(props) {
    // As with VirtualList, these two hooks return mutable instances. Isolate them from compiler memoization.
    "use no memo";
    const { columns, rows, apiRef, getRowId, initialState, pagination, paginationMode, paginationModel, pageSizeOptions,
        onPaginationModelChange, rowCount, sortModel, sortingMode, onSortModelChange, rowSelectionModel, onRowSelectionModelChange,
        filterModel, filterMode, onFilterModelChange, headerFilters, showToolbar, slots, slotProps, loading, hideFooter,
        checkboxSelection, disableRowSelectionOnClick, getRowClassName, onRowClick, isRowSelectable, localeText } = props;
    const toolbar = slotProps.toolbar;
    const label = key => toolbar.tTranslate(key, toolbar.tOpts);
    const [layout, setLayout] = useState(() => layoutFrom(initialState));
    const [filtersOpen, setFiltersOpen] = useState(headerFilters);
    const scroll = useRef(null);
    const { page, pageSize } = paginationModel;
    const server = paginationMode === 'server';
    const { resolveFilterOperators } = toolbar;
    const data = useMemo(() => filterRows({ rows, columns, apiRef, filterModel, filterMode, resolveFilterOperators }),
        [rows, columns, apiRef, filterModel, filterMode, resolveFilterOperators]);
    const definitions = useMemo(() => columns.map(column => ({
        id: column.field, meta: column, accessorFn: row => cellValue(column, row, apiRef),
        size: column.width ?? column.minWidth ?? 130, minSize: column.minWidth ?? 50, maxSize: column.maxWidth,
        enableSorting: column.sortable !== false && column.type !== 'actions',
        enableHiding: column.hideable !== false && column.hidable !== false,
        enablePinning: column.pinnable !== false, enableResizing: column.resizable !== false,
        sortingFn: column.sortComparator ? (a, b, field) => column.sortComparator(a.getValue(field), b.getValue(field))
            : column.type === 'number' ? 'basic' : 'alphanumeric'
    })), [columns, apiRef]);
    const change = (key, event) => updater => {
        setLayout(previous => ({ ...previous, [key]: functionalUpdate(updater, previous[key]) }));
        notify(event);
    };
    const navigate = next => {
        if (page !== next.page || pageSize !== next.pageSize) onPaginationModelChange(next);
        if (scroll.current) scroll.current.scrollTop = 0;
    };
    const firstPage = () => navigate({ page: 0, pageSize });
    // oxlint-disable-next-line react/incompatible-library
    const table = useReactTable({
        data, columns: definitions, getRowId: row => String(getRowId(row)), getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(), getPaginationRowModel: getPaginationRowModel(),
        manualSorting: sortingMode === 'server', manualPagination: server || !pagination, autoResetPageIndex: false,
        rowCount: server ? rowCount : data.length, sortDescFirst: false,
        state: { ...layout, pagination: { pageIndex: page, pageSize },
            sorting: sortModel.map(item => ({ id: item.field, desc: item.sort === 'desc' })) },
        onSortingChange: updater => {
            const next = functionalUpdate(updater, table.getState().sorting);
            onSortModelChange(next.map(item => ({ field: item.id, sort: item.desc ? 'desc' : 'asc' })));
            firstPage();
        },
        onColumnVisibilityChange: change('columnVisibility', 'columnVisibilityModelChange'),
        onColumnSizingChange: change('columnSizing', 'columnWidthChange'),
        onColumnOrderChange: change('columnOrder', 'columnOrderChange'),
        onColumnPinningChange: change('columnPinning', 'pinnedColumnsChange')
    });
    const { api, notify } = useTableApi(table, props, setLayout);
    const visible = [...table.getLeftVisibleLeafColumns(), ...table.getCenterVisibleLeafColumns(), ...table.getRightVisibleLeafColumns()];
    const records = table.getRowModel().rows;
    // oxlint-disable-next-line react/incompatible-library
    const virtual = useVirtualizer({
        count: records.length, getScrollElement: () => scroll.current, estimateSize: () => rowHeight, overscan: 6,
        enabled: records.length > 40 && !props.disableVirtualization, initialRect: { width: 900, height: 480 }
    });
    const window = virtual.getVirtualItems();
    const start = window[0]?.index ?? 0;
    const end = window.length ? window[window.length - 1].index + 1 : records.length;
    const total = table.getRowCount();
    const paramsFor = record => ({ id: getRowId(record.original), row: record.original, columns, api });
    const selectable = record => isRowSelectable?.(paramsFor(record)) !== false;
    const select = (items, checked) => {
        const ids = new Set(rowSelectionModel.ids);
        for (const record of items.filter(selectable)) {
            const id = getRowId(record.original);
            if (checked) ids.add(id);
            else ids.delete(id);
        }
        onRowSelectionModelChange({ type: 'include', ids });
    };
    const spacer = count => count > 0 && <tr aria-hidden="true"><td colSpan={visible.length + Number(checkboxSelection)}
        style={{ height: count * rowHeight, padding: 0 }} /></tr>;
    const headers = table.getFlatHeaders();
    const toolbarControls = () => <ColumnControls table={table} toolbar={toolbar} toggleFilters={() => setFiltersOpen(value => !value)} />;
    return <div data-grid-engine="tanstack" style={{ display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%',
        background: 'var(--mantine-color-body, white)', border: '1px solid var(--mantine-color-default-border, #ddd)' }}>
        {showToolbar && <slots.toolbar {...toolbar} renderGridControls={toolbarControls} />}
        <div ref={scroll} style={{ overflow: 'auto', minHeight: 0, flex: '1 1 auto' }} aria-busy={loading}>
            <table aria-label={props['aria-label'] ?? toolbar.model.title} style={{ width: table.getTotalSize() + (checkboxSelection ? 44 : 0),
                minWidth: '100%', tableLayout: 'fixed', borderCollapse: 'separate', borderSpacing: 0 }}>
                <thead style={{ position: 'sticky', top: 0, zIndex: 2, background: 'var(--mantine-color-default-hover, #f4f6fa)' }}>
                    <tr style={{ background: 'inherit' }}>
                        {checkboxSelection && <th style={{ width: 44 }}><input type="checkbox" aria-label={label('Select All')}
                            checked={records.some(selectable) && records.filter(selectable).every(record => rowSelectionModel.ids.has(getRowId(record.original)))}
                            onChange={e => select(records, e.target.checked)} /></th>}
                        {visible.map(column => {
                            const def = column.columnDef.meta;
                            const sorted = column.getIsSorted();
                            const resize = headers.find(header => header.id === column.id)?.getResizeHandler();
                            const title = def.headerName ?? column.id;
                            return <th key={column.id} style={cellPosition(column)} data-field={column.id}
                                aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'}>
                                <button type="button" disabled={!column.getCanSort()} title={title}
                                    style={{ ...buttonStyle, maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }}
                                    onClick={column.getToggleSortingHandler()}>{title}{sorted === 'asc' ? ' ↑' : sorted ? ' ↓' : ''}</button>
                                {filtersOpen && toolbar.effectivePermissions.filter && def.filterable !== false && def.type !== 'actions' &&
                                    <HeaderFilter toolbar={toolbar} key={JSON.stringify(filterModel.items.filter(item => item.field === column.id))} column={def} delay={props.filterDebounceMs}
                                        model={filterModel} change={next => { onFilterModelChange(next); firstPage(); }} />}
                                {column.getCanResize() && <span role="separator" aria-orientation="vertical" aria-label={title}
                                    tabIndex={0} aria-valuenow={column.getSize()} aria-valuemin={def.minWidth ?? 50}
                                    aria-valuemax={def.maxWidth ?? Number.MAX_SAFE_INTEGER}
                                    onKeyDown={event => {
                                        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
                                        event.preventDefault();
                                        const width = column.getSize() + (event.key === 'ArrowRight' ? 10 : -10);
                                        table.setColumnSizing(previous => ({ ...previous, [column.id]:
                                            Math.max(def.minWidth ?? 50, Math.min(def.maxWidth ?? Infinity, width)) }));
                                    }} onMouseDown={resize} onTouchStart={resize}
                                    style={{ position: 'absolute', insetBlock: 0, right: 0, width: 5, cursor: 'col-resize', touchAction: 'none' }} />}
                            </th>;
                        })}
                    </tr>
                </thead>
                <tbody>
                    {spacer(start)}
                    {records.slice(start, end).map(record => {
                        const params = paramsFor(record);
                        const selected = rowSelectionModel.ids.has(params.id);
                        return <tr key={record.id} tabIndex={0} data-id={params.id} aria-selected={selected} className={getRowClassName?.(params)}
                            style={{ height: rowHeight, background: selected ? 'var(--mantine-primary-color-light, #e3efff)' : 'var(--mantine-color-body, white)' }}
                            onKeyDown={event => {
                                if (event.defaultPrevented || event.target.closest('button,input,select,textarea,a')) return;
                                const row = event.currentTarget;
                                const cell = event.target.closest('td');
                                if (event.key === 'Enter' && !cell) row.click();
                                const next = {
                                    ArrowDown: row.nextElementSibling,
                                    ArrowUp: row.previousElementSibling,
                                    ArrowRight: cell ? cell.nextElementSibling : row.querySelector('td[data-field]'),
                                    ArrowLeft: cell?.previousElementSibling ?? row
                                }[event.key];
                                if (!next?.hasAttribute('tabindex')) return;
                                event.preventDefault();
                                next.focus();
                            }}
                            onClick={event => {
                                if (event.target.closest('button,input,a')) return;
                                if (!disableRowSelectionOnClick && selectable(record)) {
                                    if (checkboxSelection) select([record], !selected);
                                    else onRowSelectionModelChange({ type: 'include', ids: new Set(selected ? [] : [params.id]) });
                                }
                                onRowClick?.(params, event, { api });
                            }}>
                            {checkboxSelection && <td style={cellStyle}><input type="checkbox" aria-label={String(params.id)}
                                disabled={!selectable(record)} checked={selected} onChange={e => select([record], e.target.checked)} /></td>}
                            {visible.map(column => <DataCell key={column.id} record={record} column={column}
                                props={props} api={api} style={cellPosition(column)} />)}
                        </tr>;
                    })}
                    {spacer(records.length - end)}
                </tbody>
            </table>
            {loading ? <progress /> : !records.length && <div role="status">{localeText?.noRowsLabel ?? label('No rows')}</div>}
        </div>
        {!hideFooter && pagination && <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'end', gap: 10, padding: 6 }}>
            <select aria-label={label('Rows per page')} value={pageSize} onChange={event => navigate({ page: 0, pageSize: Number(event.target.value) })}>
                {[...new Set([...pageSizeOptions, pageSize])].map(size => <option key={size}>{size}</option>)}
            </select>
            <span>{total ? page * pageSize + 1 : 0}–{Math.min(total, (page + 1) * pageSize)} / {total}</span>
            <button type="button" aria-label={label('Go to previous page')} disabled={!page} onClick={() => navigate({ page: page - 1, pageSize })}>‹</button>
            <button type="button" aria-label={label('Go to next page')} disabled={(page + 1) * pageSize >= total}
                onClick={() => navigate({ page: page + 1, pageSize })}>›</button>
        </div>}
    </div>;
}

// Make unsupported paths explicit in the comparison harness. Never count a Premium fallback as parity.
export default function TanStackGrid(props) {
    const reason = props.treeData || props.rowGroupingModel?.length ? 'grouping'
        : props.getDetailPanelContent ? 'detail-panel'
        : props.columns.some(column => column.type === 'selection') ? 'selection-cell'
        : props.columns.some(column => column.editable) ? 'editing'
        : props.columnGroupingModel?.length ? 'column-groups'
        : props.filterModel.items.some(item => Array.isArray(item.value)) ? 'multi-value-filter'
        : props.slotProps.toolbar.forAssignment ? 'assignment' : null;
    if (reason) return <div data-grid-engine="premium" data-grid-fallback={reason} style={{ height: '100%', minHeight: 0 }}>
        <DataGridPremium {...props} />
    </div>;
    return <TableView {...props} />;
}
