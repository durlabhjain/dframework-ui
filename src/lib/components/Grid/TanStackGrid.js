import GridStyles from './GridStyles';
import ThemeBoundary from '../ThemeBoundary';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { functionalUpdate, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { aggregateValues, columnBands, expandRows, groupRows } from './tableGroups';
import { resolveFilterOperators as operatorsFor } from './filterOperators';
import { ColumnControls, FilterPanel, HeaderFilter } from './TableControls';
import { DataCell } from './TableCell';
import useTableApi from './useTableApi';
import { cellValue, compareValues, filterRows, layoutFrom } from './tableLayout';

const rowHeight = 38;
const cellStyle = { padding: 'calc(var(--mantine-spacing-xs) * .75) var(--mantine-spacing-sm)', boxSizing: 'border-box', textAlign: 'start', whiteSpace: 'nowrap',
    textOverflow: 'ellipsis', overflow: 'hidden', borderBottom: '1px solid var(--mantine-color-default-border, #ddd)' };
const buttonStyle = { border: 0, background: 'transparent', font: 'inherit', color: 'inherit', cursor: 'pointer' };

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
    const [filtersOpen, setFiltersOpen] = useState(false);
    const scroll = useRef(null);
    const [viewportWidth, setViewportWidth] = useState(0);
    useEffect(() => {
        if (typeof ResizeObserver === 'undefined' || !columns.some(column => column.flex)) return undefined;
        const observer = new ResizeObserver(([entry]) => setViewportWidth(entry.contentRect.width));
        observer.observe(scroll.current);
        return () => observer.disconnect();
    }, [columns]);
    const { page, pageSize } = paginationModel;
    const server = paginationMode === 'server';
    const { resolveFilterOperators, serverGroupField } = toolbar;
    const [localModel, setLocalModel] = useState(initialState?.aggregation?.model ?? {});
    const model = props.aggregationModel ?? localModel;
    const [expansion, setExpansion] = useState({});
    const toggle = (id, open) => setExpansion(previous => ({ ...previous, [id]: open }));
    const [patch, setPatch] = useState(null);
    const currentRows = patch?.source === rows ? patch.rows : rows;
    const update = updates => setPatch(previous => {
        const source = previous?.source === rows ? previous.rows : rows;
        const byId = new Map(source.map(row => [getRowId(row), row]));
        for (const item of updates) {
            const id = getRowId(item);
            if (item._action === 'delete') byId.delete(id);
            else byId.set(id, { ...byId.get(id), ...item });
        }
        return { source: rows, rows: [...byId.values()] };
    });
    const fields = useMemo(() => serverGroupField ? [serverGroupField] : props.rowGroupingModel ?? [],
        [serverGroupField, props.rowGroupingModel]);
    const aggregate = next => {
        if (!props.aggregationModel) setLocalModel(next);
        props.onAggregationModelChange?.(next);
    };
    const data = useMemo(() => filterRows({ rows: currentRows, columns, apiRef, filterModel, filterMode, resolveFilterOperators }),
        [currentRows, columns, apiRef, filterModel, filterMode, resolveFilterOperators]);
    const groupWidth = props.groupingColDef?.width ?? 215;
    const treePath = props.treeData && !serverGroupField ? props.getTreeDataPath : undefined;
    const grouped = fields.length > 0 || Boolean(treePath);
    const detail = Boolean(props.getDetailPanelContent);
    const extraWidth = (checkboxSelection ? 44 : 0) + (grouped ? groupWidth : 0) + (detail ? 48 : 0);
    const definitions = useMemo(() => {
        let free = viewportWidth - extraWidth;
        let weight = 0;
        for (const column of columns) {
            if (layout.columnVisibility[column.field] === false) continue;
            if (column.flex && !layout.columnSizing[column.field]) weight += column.flex;
            else free -= layout.columnSizing[column.field] ?? column.width ?? column.minWidth ?? 100;
        }
        return columns.map(column => ({
        id: column.field, meta: column, accessorFn: row => cellValue(column, row, apiRef),
        size: column.flex && weight && free > 0 ? Math.floor(free * column.flex / weight) : column.width ?? column.minWidth ?? 100, minSize: column.minWidth ?? 50, maxSize: column.maxWidth,
        enableSorting: column.sortable !== false && column.type !== 'actions',
        enableHiding: column.hideable !== false && column.hidable !== false,
        enablePinning: column.pinnable !== false, enableResizing: column.resizable !== false,
        sortingFn: column.sortComparator ? (a, b, field) => column.sortComparator(a.getValue(field), b.getValue(field))
            : (a, b, field) => compareValues(a.getValue(field), b.getValue(field))
        }));
    }, [columns, apiRef, extraWidth, layout.columnSizing, layout.columnVisibility, viewportWidth]);
    // Place newly configured columns at their model position without losing saved ordering.
    const columnOrder = useMemo(() => {
        if (!layout.columnOrder.length) return layout.columnOrder;
        const order = [...layout.columnOrder];
        definitions.forEach(({ id }, index) => {
            if (!order.includes(id)) order.splice(index, 0, id);
        });
        return order;
    }, [definitions, layout.columnOrder]);
    const change = (key, event) => updater => {
        setLayout(previous => ({ ...previous, [key]: functionalUpdate(updater, previous[key]) }));
        notify(event);
    };
    const navigate = next => {
        if (page !== next.page || pageSize !== next.pageSize) onPaginationModelChange(next);
        if (scroll.current) scroll.current.scrollTop = 0;
    };
    const firstPage = () => navigate({ page: 0, pageSize });
    const sorting = useMemo(() => sortModel.map(item => ({ id: item.field, desc: item.sort === 'desc' })), [sortModel]);
    // oxlint-disable-next-line react/incompatible-library
    const table = useReactTable({
        data, columns: definitions, getRowId: row => String(getRowId(row)), getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(), getPaginationRowModel: getPaginationRowModel(),
        manualSorting: sortingMode === 'server', manualPagination: server || !pagination, autoResetPageIndex: false,
        rowCount: server ? rowCount : data.length, sortDescFirst: false,
        state: { ...layout, columnOrder, pagination: { pageIndex: page, pageSize }, sorting },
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
    const visible = [...table.getLeftVisibleLeafColumns(), ...table.getCenterVisibleLeafColumns(), ...table.getRightVisibleLeafColumns()];
    const sorted = table.getPrePaginationRowModel().rows;
    const functions = props.aggregationFunctions;
    const roots = useMemo(() => groupRows(sorted, { fields, serverField: serverGroupField, treePath, columns, model, functions }),
        [sorted, fields, serverGroupField, treePath, columns, model, functions]);
    const totalRows = props.aggregationRowsScope === "all" ? table.getCoreRowModel().rows : sorted;
    const totals = useMemo(() => !serverGroupField && Object.keys(model).length
        ? aggregateValues(totalRows, model, functions, columns) : null, [totalRows, model, functions, columns, serverGroupField]);
    const pageRoots = !server && pagination ? roots.slice(page * pageSize, (page + 1) * pageSize) : roots;
    const records = grouped ? expandRows(pageRoots, expansion, props.defaultGroupingExpansionDepth) : table.getRowModel().rows;
    const nodes = useMemo(() => {
        const map = new Map();
        function visit(list, depth) {
            for (const row of list) {
                if (row.group) {
                    map.set(row.id, { type: 'group', depth, id: row.id, childrenExpanded: expansion[row.id] ?? false,
                        groupingField: row.field, groupingKey: row.value });
                    visit(row.children, depth + 1);
                } else map.set(row.id, { id: getRowId(row.original), depth, type: 'leaf' });
            }
        }
        visit(roots, 0);
        return map;
    }, [roots, expansion, getRowId]);
    const view = { firstPage, fields, expansion, toggle, model, aggregate, update, rows: currentRows, nodes };
    const { api, notify } = useTableApi(table, props, setLayout, view);
    const rightDetail = detail && initialState?.pinnedColumns?.right?.includes('__detail_panel_toggle__');
    const count = Math.max(1, visible.length + Number(checkboxSelection) + Number(grouped) + Number(detail));
    // oxlint-disable-next-line react/incompatible-library
    const virtual = useVirtualizer({
        count: records.length, getScrollElement: () => scroll.current, estimateSize: () => rowHeight, overscan: 6,
        enabled: records.length > 40 && !props.disableVirtualization && !props.getRowHeight, initialRect: { width: 900, height: 480 }
    });
    const window = virtual.getVirtualItems();
    const start = window[0]?.index ?? 0;
    const end = window.length ? window[window.length - 1].index + 1 : records.length;
    const total = server ? (rowCount ?? 0) : roots.length;
    const lastPage = Math.max(0, Math.ceil(total / pageSize) - 1);
    useEffect(() => {
        // Rows are still loading while the total is 0; keep a restored page until they arrive.
        if (pagination && !server && !loading && total > 0 && page > lastPage) onPaginationModelChange({ page: lastPage, pageSize });
    }, [pagination, server, loading, total, lastPage, page, pageSize, onPaginationModelChange]);
    const paramsFor = record => ({ rowNode: nodes.get(record.id), id: getRowId(record.original), row: record.original, columns, api });
    const selectable = record => !record.group && props.rowSelection !== false && isRowSelectable?.(paramsFor(record)) !== false;
    const select = (items, checked) => {
        const ids = new Set(rowSelectionModel.ids);
        for (const record of items.filter(selectable)) {
            const id = getRowId(record.original);
            if (checked) ids.add(id);
            else ids.delete(id);
        }
        onRowSelectionModelChange({ type: 'include', ids });
    };
    const spacer = length => length > 0 && <tr aria-hidden="true"><td colSpan={count}
        style={{ height: length * rowHeight, padding: 0 }} /></tr>;
    const headers = table.getFlatHeaders();
    const toolbarControls = () => <ColumnControls table={table} toolbar={toolbar} props={props} view={view} toggleFilters={() => setFiltersOpen(value => !value)} />;
    const summaryCells = values => visible.map(column => {
        const def = column.columnDef.meta;
        const value = values?.[column.id];
        const formatted = value != null && def.valueFormatter ? def.valueFormatter(value, values, def, apiRef) : value;
        return <td key={column.id} data-field={column.id} style={cellPosition(column)}>{formatted == null ? '' : String(formatted)}</td>;
    });
    const panelButton = params => {
        const expanded = props.detailPanelExpandedRowIds.has(params.id);
        return <td data-field="__detail_panel_toggle__" style={cellStyle}><button type="button" aria-expanded={expanded} aria-label={localeText.detailPanelToggle}
            onClick={() => props.onDetailPanelExpandedRowIdsChange(new Set(expanded ? [] : [params.id]))}>{expanded ? '−' : '+'}</button></td>;
    };
    const groupHeader = props.groupingColDef?.headerName ?? fields.map(field => columns.find(col => col.field === field)?.headerName ?? field).join(' / ');
    return <ThemeBoundary><GridStyles /><div data-grid-engine="tanstack" className={props.className}
        style={{ display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%', fontSize: 'var(--df-grid-font-size, var(--mantine-font-size-sm))',
            background: 'var(--mantine-color-body, white)', border: '1px solid var(--mantine-color-default-border, #ddd)', ...props.style }}>
        {showToolbar && <slots.toolbar {...toolbar} preferenceRenderer={StandaloneGrid} renderGridControls={toolbarControls} />}
        {filtersOpen && <FilterPanel key={JSON.stringify(filterModel.items)} columns={columns} toolbar={toolbar} filters={filterModel} locale={localeText}
            change={next => { onFilterModelChange(next); firstPage(); setFiltersOpen(false); }} />}
        <div data-grid-scroll="" ref={scroll} style={{ overflow: 'auto', minHeight: 0, flex: '1 1 auto' }} aria-busy={loading}>
            <table aria-label={props['aria-label'] ?? toolbar.model.title} style={{ width: table.getTotalSize() + extraWidth,
                minWidth: '100%', tableLayout: 'fixed', borderCollapse: 'separate', borderSpacing: 0 }}>
                <thead style={{ position: 'sticky', top: 0, zIndex: 2, background: 'var(--mantine-color-default-hover, #f4f6fa)' }}>
                    {columnBands(props.columnGroupingModel, visible).map(bands => <tr key={bands.map(band => band.node?.groupId).join('|')}>
                        {checkboxSelection && <th />}{grouped && <th />}{detail && !rightDetail && <th />}
                        {bands.map(({ key, span, node }) => <th key={key} scope="colgroup" colSpan={span}
                            style={cellStyle}>{node?.headerName ?? node?.groupId}</th>)}
                        {rightDetail && <th />}
                    </tr>)}
                    <tr style={{ background: 'inherit' }}>
                        {grouped && <th style={{ width: groupWidth }}>{groupHeader}</th>}
                        {detail && !rightDetail && <th data-field="__detail_panel_toggle__" style={{ width: 48 }} />}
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
                                <button data-grid-title="" type="button" disabled={!column.getCanSort()} title={title}
                                    style={{ ...buttonStyle, maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }}
                                    onClick={column.getToggleSortingHandler()}>{def.renderHeader?.({ field: column.id, colDef: def, api }) ?? title}{sorted === 'asc' ? ' ↑' : sorted ? ' ↓' : ''}</button>
                                {(headerFilters || filtersOpen) && !props.disableColumnFilter && toolbar.effectivePermissions.filter && def.filterable !== false && def.type !== 'actions' &&
                                    <HeaderFilter toolbar={toolbar} locale={localeText} key={column.id} column={def} delay={props.filterDebounceMs}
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
                        {rightDetail && <th data-field="__detail_panel_toggle__" style={{ width: 48 }} />}
                    </tr>
                </thead>
                <tbody>
                    {spacer(start)}
                    {records.slice(start, end).map(record => {
                        if (record.group) return <tr key={'group:' + record.id} data-id={record.id}
                            style={{ background: 'var(--mantine-color-default-hover, #eee)', height: rowHeight, fontWeight: 600 }}>
                            <td data-field="__tree_data_group__" style={{ ...cellStyle, paddingInlineStart: 10 + 14 * record.depth }}>
                                <button type="button" style={buttonStyle} aria-expanded={record.expanded} aria-label={String(record.value)}
                                    onClick={() => toggle(record.id, !record.expanded)}>{record.expanded ? '▾' : '▸'} {String(record.value)} ({record.count ?? record.children.length})</button>
                            </td>
                            {detail && !rightDetail && <td />}{checkboxSelection && <td />}
                            {summaryCells(record.summary)}
                            {rightDetail && <td />}
                        </tr>;
                        const params = paramsFor(record);
                        const selected = rowSelectionModel.ids.has(params.id);
                        const height = props.getRowHeight?.({ id: params.id, model: params.row, densityFactor: 1 }) ?? rowHeight;
                        const leafPath = treePath?.(record.original);
                        const leaf = leafPath?.[leafPath.length - 1];
                        return <Fragment key={record.id}><tr tabIndex={0} data-id={params.id} aria-selected={selected} className={getRowClassName?.(params)}
                            style={{ height, background: selected ? 'var(--mantine-primary-color-light, #e3efff)' : 'var(--mantine-color-body, white)' }}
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
                                if (event.target.closest('button,input,a,select,textarea,[role=combobox]')) return;
                                if (props.rowSelection !== false && !disableRowSelectionOnClick && selectable(record)) {
                                    if (checkboxSelection) select([record], !selected);
                                    else onRowSelectionModelChange({ type: 'include', ids: new Set(selected ? [] : [params.id]) });
                                }
                                onRowClick?.(params, event, { api });
                            }}>
                            {grouped && <td style={{ ...cellStyle, whiteSpace: 'normal', paddingInlineStart: 28 }}>
                                {leaf == null ? null : props.groupingColDef?.valueFormatter?.(leaf, record.original) ?? String(leaf)}
                            </td>}{detail && !rightDetail && panelButton(params)}
                            {checkboxSelection && <td style={cellStyle}><input type="checkbox" aria-label={String(params.id)}
                                disabled={!selectable(record)} checked={selected} onChange={e => select([record], e.target.checked)} /></td>}
                            {visible.map(column => <DataCell key={column.id} record={record} column={column}
                                props={props} api={api} style={{ ...cellPosition(column), ...(height === 'auto' ? { whiteSpace: 'normal' } : {}) }} />)}
                            {rightDetail && panelButton(params)}
                        </tr>
                        {detail && props.detailPanelExpandedRowIds.has(params.id) && <tr><td colSpan={count}><div data-grid-detail="">
                            {props.getDetailPanelContent(params)}
                        </div></td></tr>}
                        </Fragment>;
                    })}
                    {spacer(records.length - end)}
                </tbody>
                {totals && <tfoot style={{ position: 'sticky', bottom: 0, background: 'var(--mantine-color-body, white)', fontWeight: 600 }}>
                    <tr style={{ background: 'inherit' }}>{grouped && <td />}{detail && !rightDetail && <td />}{checkboxSelection && <td />}
                        {summaryCells(totals)}{rightDetail && <td />}</tr>
                </tfoot>}
            </table>
            {loading ? <progress /> : !visible.length ? <div role="status">{localeText.noColumnsOverlayLabel}</div>
                : !records.length && <div role="status">{localeText?.noRowsLabel ?? label('No rows')}</div>}
        </div>
        {!hideFooter && <div data-grid-footer="" style={{ display: 'flex', alignItems: 'center', justifyContent: 'end', flexWrap: 'wrap', gap: 10, padding: 6 }}>
            {!props.hideFooterSelectedRowCount && rowSelectionModel.ids.size > 0 && <span>
                {localeText.footerRowSelected?.(rowSelectionModel.ids.size) ?? rowSelectionModel.ids.size}
            </span>}
            {!pagination ? <span>{total}</span> : <>
            <form key={page} style={{ display: 'flex', gap: 4, marginInlineEnd: 'auto' }} onSubmit={event => {
                event.preventDefault();
                const next = Number(event.currentTarget.elements.page.value) - 1;
                navigate({ page: Math.min(lastPage, Math.max(0, Math.trunc(next))), pageSize });
            }}>
                <input style={{ width: 68 }} name="page" type="number" min={1} max={lastPage + 1} defaultValue={page + 1}
                    aria-label={label('Jump to page')} disabled={!lastPage} />
                <button type="submit" disabled={!lastPage}>{label('Go')}</button>
            </form>
            <select aria-label={label('Rows per page')} value={pageSize} onChange={event => navigate({ page: 0, pageSize: Number(event.target.value) })}>
                {[...new Set([...pageSizeOptions, pageSize])].map(size => <option key={size}>{size}</option>)}
            </select>
            <span>{total ? page * pageSize + 1 : 0}–{Math.min(total, (page + 1) * pageSize)} / {total}</span>
            <button type="button" aria-label={label('Go to previous page')} disabled={!page} onClick={() => navigate({ page: page - 1, pageSize })}>‹</button>
            <button type="button" aria-label={label('Go to next page')} disabled={(page + 1) * pageSize >= total}
                onClick={() => navigate({ page: page + 1, pageSize })}>›</button>
            </>}
        </div>}
    </div></ThemeBoundary>;
}

export default function TanStackGrid(props) {
    return <TableView {...props} />;
}

const byId = row => row.id;
const filterOperators = column => operatorsFor({ overrides: column, column });
const identity = label => label;

// Bare tables (preference lists, pickers, route stops) have no UiModel or CRUD lifecycle.
export function StandaloneGrid(props) {
    const { initialState, localeText = {}, pagination = false, disableColumnFilter, rowSelection, columns } = props;
    const internal = useRef(null);
    const [page, setPage] = useState(initialState?.pagination?.paginationModel ?? { page: 0, pageSize: 50 });
    const [sort, setSort] = useState(initialState?.sorting?.sortModel ?? []);
    const [filters, setFilters] = useState(initialState?.filter?.filterModel ?? { items: [] });
    const [selection, setSelection] = useState(() => ({ type: 'include', ids: new Set() }));
    const toolbar = { canEdit: true, resolveFilterOperators: filterOperators, model: {}, tTranslate: identity, tOpts: {},
        effectivePermissions: { filter: !disableColumnFilter } };
    return <TableView {...props} columns={columns} apiRef={props.apiRef ?? internal} getRowId={props.getRowId ?? byId}
        showToolbar={false} slotProps={{ toolbar }} headerFilters={props.headerFilters ?? (!disableColumnFilter && !!props.slots?.toolbar)}
        disableRowSelectionOnClick={rowSelection === false || props.disableRowSelectionOnClick || props.disableSelectionOnClick}
        pagination={pagination} pageSizeOptions={props.pageSizeOptions ?? [5, 10, 20, 50, 100]}
        paginationModel={props.paginationModel ?? page} onPaginationModelChange={next => {
            setPage(next);
            props.onPaginationModelChange?.(next);
        }}
        sortModel={props.sortModel ?? sort} onSortModelChange={next => {
            setSort(next);
            props.onSortModelChange?.(next);
        }}
        filterModel={props.filterModel ?? filters} onFilterModelChange={next => {
            setFilters(next);
            props.onFilterModelChange?.(next);
        }}
        rowSelectionModel={props.rowSelectionModel ?? selection} onRowSelectionModelChange={next => {
            setSelection(next);
            props.onRowSelectionModelChange?.(next);
        }}
        localeText={localeText} />;
}
