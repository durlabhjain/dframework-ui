import GridStyles from './GridStyles';
import ThemeBoundary from '../ThemeBoundary';
import { Fragment, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { Progress } from '@mantine/core';
import { functionalUpdate, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { aggregateValues, columnBands, expandRows, groupRows, isGroupExpanded } from './tableGroups';
import { resolveFilterOperators as operatorsFor } from './filterOperators';
import { ColumnControls, ColumnMenu, HeaderFilter } from './TableControls';
import { DataCell, columnAlign } from './TableCell';
import useTableApi from './useTableApi';
import { cellValue, compareNumbers, compareValues, displayValue, filterRows, layoutFrom } from './tableLayout';

const defaultRowHeight = 38;
const cellStyle = { padding: 'var(--df-grid-cell-pad-y) var(--mantine-spacing-sm)', boxSizing: 'border-box', textAlign: 'start', whiteSpace: 'nowrap',
    textOverflow: 'ellipsis', overflow: 'hidden', borderBottom: '1px solid var(--mantine-color-default-border, #ddd)' };
const buttonStyle = { border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer' };
// A header follows its own headerAlign, else the alignment its cells use.
const headerJustify = definition => ({ center: 'center', right: 'end' })[definition.headerAlign ?? columnAlign(definition)] ?? 'start';
// columnHeaderHeight is the comfortable-density height; this grid is always compact.
const compactFactor = 0.7;
const noRows = [];
const noOptions = {};

// A row that is not laid out (hidden tab, jsdom) measures 0: keep the estimate so the window stays small.
function measureRow(element, entry) {
    const detail = element.nextElementSibling?.hasAttribute('data-grid-detail-row') ? element.nextElementSibling : null;
    const height = (entry?.borderBoxSize?.[0]?.blockSize || element.getBoundingClientRect().height) +
        (detail?.getBoundingClientRect().height ?? 0);
    return Math.round(height) || defaultRowHeight;
}

// Arrow keys move between rows and cells; only one row is a tab stop.
function moveFocus(event) {
    if (event.defaultPrevented || event.target.closest('button,input,select,textarea,a')) return;
    const row = event.currentTarget;
    const cell = event.target === row ? null : event.target.closest('td');
    if (event.key === 'Enter' && !cell) row.click();
    const sibling = step => {
        let next = row[step];
        while (next && !next.hasAttribute('data-grid-row')) next = next[step];
        return next;
    };
    const adjacentCell = step => {
        const next = cell?.[step];
        return next?.hasAttribute('data-grid-filler') ? next[step] : next;
    };
    const sameColumn = target => cell && target
        ? [...target.cells].find(item => item.dataset.field === cell.dataset.field) ?? target : target;
    const next = {
        ArrowDown: () => sameColumn(sibling('nextElementSibling')),
        ArrowUp: () => sameColumn(sibling('previousElementSibling')),
        ArrowRight: () => cell ? adjacentCell('nextElementSibling') : row.querySelector('td[data-field][tabindex]'),
        ArrowLeft: () => adjacentCell('previousElementSibling') ?? row
    }[event.key]?.();
    if (!next?.hasAttribute('tabindex')) return;
    event.preventDefault();
    next.focus();
}

const filler = { id: '__grid_filler__' };
const checkboxWidth = 44;
// Above the icons Mantine draws inside a header filter (1), which scroll under the cells that stay put.
const stickyLayer = 2;

function cellPosition(column, leftOffset) {
    const pinned = column.getIsPinned();
    // Only a sticky cell needs the row's background painted under it, to hide the cells it scrolls
    // over. Giving every cell that inline background beat any stylesheet that colours one by value.
    // The colour alone, never the shorthand: that would also clear any image the stylesheet draws,
    // which is how a pinned column came to be the one gap in a rule running across the header.
    return { ...cellStyle, width: column.getSize(), position: pinned ? 'sticky' : 'relative',
        left: pinned === 'left' ? leftOffset + column.getStart('left') : undefined,
        right: pinned === 'right' ? column.getAfter('right') : undefined,
        zIndex: pinned ? stickyLayer : undefined, ...(pinned ? { backgroundColor: 'inherit' } : null) };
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
    // A grid whose cells draw something taller than text (a thumbnail) sets its own row height;
    // without it such a cell sizes the row itself and the rows come out several times too tall.
    const rowHeight = props.rowHeight || defaultRowHeight;
    const [activeRow, setActiveRow] = useState(null);
    // Which column the toolbar's filter panel is open on, so a column menu can open it.
    const [filterPanel, setFilterPanel] = useState(null);
    const [layout, setLayout] = useState(() => layoutFrom(initialState));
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
    // A screen that opens the panel from the row itself asks for no toggle column. It must not be
    // hidden with CSS: the <col> would stay and every later column would take its neighbour's width.
    const detailToggle = detail && !props.hideDetailPanelToggle;
    const extraWidth = (checkboxSelection ? checkboxWidth : 0) + (grouped ? groupWidth : 0) + (detailToggle ? 48 : 0);
    const definitions = useMemo(() => {
        let free = viewportWidth - extraWidth;
        let weight = 0;
        for (const column of columns) {
            if (layout.columnVisibility[column.field] === false) continue;
            if (column.flex && !layout.columnSizing[column.field]) weight += column.flex;
            else free -= Math.max(layout.columnSizing[column.field] ?? column.width ?? column.minWidth ?? 100, column.minWidth ?? 0);
        }
        return columns.map(column => ({
        id: column.field, meta: column, accessorFn: row => cellValue(column, row, apiRef),
        size: column.flex && weight && free > 0 ? Math.floor(free * column.flex / weight) : column.width ?? column.minWidth ?? 100, minSize: column.minWidth ?? 50, maxSize: column.maxWidth,
        enableSorting: column.sortable !== false && column.type !== 'actions',
        enableHiding: column.hideable !== false && column.hidable !== false,
        enablePinning: column.pinnable !== false, enableResizing: column.resizable !== false,
        sortingFn: column.sortComparator ? (a, b, field) => column.sortComparator(a.getValue(field), b.getValue(field))
            : (a, b, field) => (column.type === 'number' ? compareNumbers : compareValues)(a.getValue(field), b.getValue(field))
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
    const columnPinning = useMemo(() => {
        const action = columns.find(column => column.alwaysPinned);
        const { left = [], right = [] } = layout.columnPinning;
        if (!action || left.includes(action.field) || right.includes(action.field)) return layout.columnPinning;
        return { left, right: [...right, action.field] };
    }, [columns, layout.columnPinning]);
    const change = (key, event) => updater => {
        setLayout(previous => ({ ...previous, [key]: functionalUpdate(updater, previous[key]) }));
        notify(event);
    };
    const navigate = next => {
        if (page !== next.page || pageSize !== next.pageSize) onPaginationModelChange(next);
        if (scroll.current) scroll.current.scrollTop = 0;
    };
    const pageInput = useRef(null);
    const jumpToPage = () => {
        const input = pageInput.current;
        if (input.reportValidity()) navigate({ page: Number(input.value) - 1, pageSize });
    };
    const firstPage = () => navigate({ page: 0, pageSize });
    // Stable state objects keep the sorted and paged row models from being rebuilt on every scroll tick.
    const sorting = useMemo(() => sortModel.map(item => ({ id: item.field, desc: item.sort === 'desc' })), [sortModel]);
    const paging = useMemo(() => ({ pageIndex: page, pageSize }), [page, pageSize]);
    // oxlint-disable-next-line react/incompatible-library
    const table = useReactTable({
        data, columns: definitions, getRowId: row => String(getRowId(row)), getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(), getPaginationRowModel: getPaginationRowModel(),
        manualSorting: sortingMode === 'server', manualPagination: server || !pagination, autoResetPageIndex: false,
        rowCount: server ? rowCount : data.length, sortDescFirst: false,
        state: { ...layout, columnPinning, columnOrder, pagination: paging, sorting },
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
    // Widths commit on release, so without this the handle sits still through the whole drag and the
    // column jumps at the end. The guide tracks the pointer instead, and nothing else has to re-lay out.
    const sizingInfo = table.getState().columnSizingInfo;
    // Give spare width to a single spacer before the right pins in every row.
    const columnsToRender = [...table.getLeftVisibleLeafColumns(), ...table.getCenterVisibleLeafColumns(),
        filler, ...table.getRightVisibleLeafColumns()];
    const visibleCount = columnsToRender.length - 1;
    const cells = (Tag, render) => columnsToRender.map(column => column === filler
        ? <Tag key={filler.id} data-grid-filler="" /> : render(column));
    const sorted = table.getPrePaginationRowModel().rows;
    const functions = props.aggregationFunctions;
    const roots = useMemo(() => groupRows(sorted, { fields, serverField: serverGroupField, treePath, columns, model, functions }),
        [sorted, fields, serverGroupField, treePath, columns, model, functions]);
    const totalRows = props.aggregationRowsScope === "all" ? table.getCoreRowModel().rows : sorted;
    const totals = useMemo(() => !serverGroupField && Object.keys(model).length
        ? aggregateValues(totalRows, model, functions, columns) : null, [totalRows, model, functions, columns, serverGroupField]);
    const pageRows = table.getRowModel().rows;
    const defaultDepth = props.defaultGroupingExpansionDepth;
    const records = useMemo(() => grouped
        ? expandRows(!server && pagination ? roots.slice(page * pageSize, (page + 1) * pageSize) : roots, expansion, defaultDepth)
        : pageRows, [grouped, server, pagination, roots, page, pageSize, expansion, defaultDepth, pageRows]);
    const nodes = useMemo(() => {
        const map = new Map();
        function visit(list, depth) {
            for (const row of list) {
                if (row.group) {
                    map.set(row.id, { type: 'group', depth, id: row.id, childrenExpanded: isGroupExpanded(row, expansion, defaultDepth),
                        groupingField: row.field, groupingKey: row.value });
                    visit(row.children, depth + 1);
                } else map.set(row.id, { id: getRowId(row.original), depth, type: 'leaf' });
            }
        }
        visit(roots, 0);
        return map;
    }, [roots, expansion, getRowId, defaultDepth]);
    const view = { firstPage, fields, expansion, toggle, model, aggregate, update, rows: currentRows, nodes, scrollToIndex };
    const { api, notify } = useTableApi(table, props, setLayout, view);
    const rightDetail = detailToggle && initialState?.pinnedColumns?.right?.includes('__detail_panel_toggle__');
    const leftDetail = detailToggle && !rightDetail;
    const count = Math.max(1, visibleCount + Number(checkboxSelection) + Number(grouped) + Number(detailToggle) + 1);
    // oxlint-disable-next-line react/incompatible-library
    const virtualized = records.length > 40 && !props.disableVirtualization && !props.getRowHeight;
    const virtual = useVirtualizer({
        count: records.length, getScrollElement: () => scroll.current, estimateSize: () => rowHeight, overscan: 6,
        measureElement: measureRow, enabled: virtualized, initialRect: { width: 900, height: 480 }
    });
    const window = virtual.getVirtualItems();
    const start = window[0]?.index ?? 0;
    const end = window.length ? window[window.length - 1].index + 1 : records.length;
    // Rows are measured, so the spacers come from the measured offsets, not from a fixed row height.
    const before = window[0]?.start ?? 0;
    const after = window.length ? Math.max(0, virtual.getTotalSize() - window[window.length - 1].end) : 0;
    const measure = virtualized ? virtual.measureElement : undefined;
    function scrollToIndex(index) {
        if (virtualized) virtual.scrollToIndex(index);
        else scroll.current?.querySelector(`tbody > tr[data-index="${Number(index)}"]`)?.scrollIntoView?.({ block: 'nearest' });
    }
    const rendered = records.slice(start, end);
    const tabStop = (rendered.find(record => !record.group && record.id === activeRow) ?? rendered.find(record => !record.group))?.id;
    const total = server ? (rowCount ?? 0) : roots.length;
    const lastPage = Math.max(0, Math.ceil(total / pageSize) - 1);
    // An event, so a host that keeps its page is asked once and not on every render.
    const showLastPage = useEffectEvent(() => onPaginationModelChange({ page: lastPage, pageSize }));
    useEffect(() => {
        // Rows are still loading while the total is 0; keep a restored page until they arrive.
        if (pagination && !loading && total > 0 && page > lastPage) showLastPage();
    }, [pagination, loading, total, lastPage, page]);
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
    // Local rows are all here, so Select All covers every page and collapsed group; a server page covers itself.
    const selectAllRows = server ? records : sorted;
    // Beside columns pinned left the check boxes stay in view too, and the pinned columns start after them.
    const checkboxPinned = checkboxSelection && table.getLeftVisibleLeafColumns().length > 0;
    const leftOffset = checkboxPinned ? checkboxWidth : 0;
    const checkboxStyle = checkboxPinned
        ? { ...cellStyle, position: 'sticky', left: 0, zIndex: stickyLayer, backgroundColor: 'inherit' } : cellStyle;
    const spacer = height => height > 0 && <tr aria-hidden="true"><td colSpan={count} style={{ height, padding: 0 }} /></tr>;
    const headers = table.getFlatHeaders();
    const toolbarControls = () => <ColumnControls table={table} toolbar={toolbar} props={props} view={view}
        panel={filterPanel} setPanel={setFilterPanel} />;
    const summaryCells = values => cells('td', column => {
        const def = column.columnDef.meta;
        const value = values?.[column.id];
        const formatted = value != null && def.valueFormatter ? def.valueFormatter(value, values, def, apiRef) : value;
        return <td key={column.id} data-field={column.id}
            style={{ ...cellPosition(column, leftOffset), textAlign: columnAlign(def) ?? cellStyle.textAlign }}>{formatted == null ? '' : String(formatted)}</td>;
    });
    const panelButton = params => {
        const expanded = props.detailPanelExpandedRowIds.has(params.id);
        return <td data-field="__detail_panel_toggle__" style={cellStyle}><button className="df-grid-detail-toggle" type="button"
            aria-expanded={expanded} aria-label={localeText.detailPanelToggle}
            onClick={() => props.onDetailPanelExpandedRowIdsChange(new Set(expanded ? [] : [params.id]))}>{expanded ? '−' : '+'}</button></td>;
    };
    const groupLabel = record => {
        const column = columns.find(col => col.field === record.field);
        return String(column ? displayValue(column, record.value, record.summary ?? {}, apiRef) : record.value);
    };
    const headerHeight = props.columnHeaderHeight ? Math.round(props.columnHeaderHeight * compactFactor) : undefined;
    const from = total ? page * pageSize + 1 : 0;
    const to = Math.min(total, (page + 1) * pageSize);
    const groupHeader = props.groupingColDef?.headerName ?? fields.map(field => columns.find(col => col.field === field)?.headerName ?? field).join(' / ');
    return <ThemeBoundary><GridStyles /><div data-grid-engine="tanstack" className={props.className}
        style={{ display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%', fontSize: 'var(--df-grid-font-size, var(--mantine-font-size-sm))',
            background: 'var(--mantine-color-body, white)', border: '1px solid var(--mantine-color-default-border, #ddd)', ...props.style }}>
        {showToolbar && <slots.toolbar {...toolbar} preferenceRenderer={StandaloneGrid} renderGridControls={toolbarControls} />}
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', minHeight: 0, flex: '1 1 auto' }}>
        {loading && <Progress value={100} animated size={3} radius={0} aria-label={label('Loading')}
            style={{ position: 'absolute', insetInline: 0, top: 0, zIndex: 31 }} />}
        <div data-grid-scroll="" ref={scroll} data-empty={!loading && (!visibleCount || !records.length) || undefined}
            style={{ overflow: 'auto', minHeight: 0, flex: '1 1 auto' }} aria-busy={loading}>
            <table aria-label={props['aria-label'] ?? toolbar.model.title} style={{ width: table.getTotalSize() + extraWidth,
                minWidth: '100%', tableLayout: 'fixed', borderCollapse: 'separate', borderSpacing: 0 }}>
                {/* Fixed layout sizes columns from the first row, which may be a band row: state the widths here. */}
                <colgroup>
                    {grouped && <col style={{ width: groupWidth }} />}
                    {leftDetail && <col style={{ width: 48 }} />}
                    {checkboxSelection && <col style={{ width: checkboxWidth }} />}
                    {cells('col', column => <col key={column.id} style={{ width: column.getSize() }} />)}
                    {rightDetail && <col style={{ width: 48 }} />}
                </colgroup>
                {/* The header carries the body's own background: tinting it made the titles read as a
                    bar sitting on the grid rather than its first row. A rule under it does the dividing.
                    It outranks anything a row draws - a detail panel raised above its neighbours was
                    scrolling over the column names instead of under them. */}
                <thead data-header-filters={headerFilters || undefined}
                    onKeyDown={event => {
                        // Let the filter commit on Enter without submitting an enclosing record form.
                        if (event.key === 'Enter' && event.target.tagName === 'INPUT') event.preventDefault();
                    }}
                    style={{ position: 'sticky', top: 0, zIndex: 30, background: 'var(--mantine-color-body, white)',
                    ...(headerHeight ? { '--df-grid-header-title-h': headerHeight + 'px' } : null) }}>
                    {columnBands(props.columnGroupingModel, columnsToRender).map((bands, level) => <tr key={level}>
                        {grouped && <th />}{leftDetail && <th />}{checkboxSelection && <th />}
                        {/* A band follows its own headerAlign, as a column header does: left in the cell it
                            reads as the name of its first child rather than of the group it spans. */}
                        {bands.map(({ key, span, node }) => <th key={key} scope="colgroup" colSpan={span}
                            style={{ ...cellStyle, textAlign: node ? headerJustify(node) : cellStyle.textAlign }}>
                            {node?.headerName ?? node?.groupId}</th>)}
                        {rightDetail && <th />}
                    </tr>)}
                    <tr style={{ background: 'inherit' }}>
                        {grouped && <th style={{ width: groupWidth }}>{groupHeader}</th>}
                        {leftDetail && <th data-field="__detail_panel_toggle__" style={{ width: 48 }} />}
                        {/* The same cell padding the rows use: without it this header cell fell back to the
                            browser's own th padding and centring, and its tick sat a few pixels right of the
                            column of ticks below it. */}
                        {checkboxSelection && <th style={{ ...checkboxStyle, width: checkboxWidth }}><input type="checkbox" aria-label={label('Select All')}
                            checked={selectAllRows.some(selectable) && selectAllRows.every(record => !selectable(record) || rowSelectionModel.ids.has(getRowId(record.original)))}
                            onChange={e => select(selectAllRows, e.target.checked)} /></th>}
                        {cells('th', column => {
                            const def = column.columnDef.meta;
                            const sorted = column.getIsSorted();
                            const resize = headers.find(header => header.id === column.id)?.getResizeHandler();
                            const title = def.headerName ?? column.id;
                            const filtered = headerFilters && def.filterable !== false && def.type !== 'actions';
                            return <th key={column.id} style={{ ...cellPosition(column, leftOffset), verticalAlign: 'top', height: 1,
                                ...(filtered ? { paddingBottom: 0 } : null) }}
                                data-field={column.id} data-align={def.headerAlign ?? columnAlign(def)}
                                aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'}>
                                {/* A column, so the filter sits below the title instead of being clipped beside it. */}
                                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                                    gap: 4, minWidth: 0, height: '100%' }}>
                                <div className="df-grid-header-title" style={{ display: 'flex', alignItems: 'center', minHeight: headerHeight,
                                    minWidth: 0, justifyContent: headerJustify(def) }}>
                                {/* The title takes the row's free space, so the menu sits at the column's
                                    far edge and the whole width stays clickable for sorting. */}
                                <button data-grid-title="" type="button" disabled={!column.getCanSort()} title={title}
                                    style={{ ...buttonStyle, flex: '1 1 auto', minWidth: 0, maxWidth: '100%',
                                        overflow: 'hidden', textOverflow: 'ellipsis',
                                        textAlign: { center: 'center', end: 'right' }[headerJustify(def)] ?? 'start' }}
                                    onClick={column.getToggleSortingHandler()}>{def.renderHeader?.({ field: column.id, colDef: def, api }) ?? title}{sorted === 'asc' ? ' ↑' : sorted ? ' ↓' : ''}</button>
                                {/* The column's own settings, on the column. Without a header filter row the
                                    operator it picks has no box to take a value, so openFilterPanel hands
                                    the column to the toolbar's filter panel instead. */}
                                {!props.disableColumnMenu && <ColumnMenu column={column} def={def} toolbar={toolbar} locale={localeText}
                                    filterModel={filterModel} firstPage={firstPage}
                                    filterUi={!props.disableColumnFilter && toolbar.effectivePermissions?.filter !== false}
                                    openFilterPanel={!headerFilters && showToolbar ? setFilterPanel : undefined}
                                    grouping={{
                                        enabled: !props.disableRowGrouping && def.groupable,
                                        active: fields.includes(column.id),
                                        toggle: () => props.onRowGroupingModelChange(fields.includes(column.id)
                                            ? fields.filter(field => field !== column.id)
                                            : serverGroupField ? [column.id] : [...fields, column.id])
                                    }}
                                    onFilterModelChange={onFilterModelChange} />}
                                </div>
                                {/* The header row answers to headerFilters alone; the filter panel and its
                                    permission are a separate control and never hid this row. */}
                                {filtered &&
                                    <HeaderFilter toolbar={toolbar} locale={localeText} key={column.id} column={def} delay={props.filterDebounceMs}
                                        model={filterModel} change={next => { onFilterModelChange(next); firstPage(); }} />}
                                </div>
                                {column.getCanResize() && <span role="separator" aria-orientation="vertical" aria-label={title}
                                    className="df-grid-col-resizer"
                                    data-resizing={sizingInfo.isResizingColumn === column.id ? '' : undefined}
                                    tabIndex={0} aria-valuenow={column.getSize()} aria-valuemin={def.minWidth ?? 50}
                                    aria-valuemax={def.maxWidth ?? Number.MAX_SAFE_INTEGER}
                                    onKeyDown={event => {
                                        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
                                        event.preventDefault();
                                        const width = column.getSize() + (event.key === 'ArrowRight' ? 10 : -10);
                                        table.setColumnSizing(previous => ({ ...previous, [column.id]:
                                            Math.max(def.minWidth ?? 50, Math.min(def.maxWidth ?? Infinity, width)) }));
                                    }} onMouseDown={resize} onTouchStart={resize}
                                    style={{ touchAction: 'none', transform: sizingInfo.isResizingColumn === column.id
                                        ? `translateX(${sizingInfo.deltaOffset ?? 0}px)` : undefined }} />}
                            </th>;
                        })}
                        {rightDetail && <th data-field="__detail_panel_toggle__" style={{ width: 48 }} />}
                    </tr>
                </thead>
                <tbody>
                    {/* First load: placeholder rows under the real header, so the grid keeps its
                        shape and column widths instead of collapsing to an empty box. */}
                    {loading && !records.length && visibleCount > 0 &&
                        Array.from({ length: Math.max(3, Math.min(pageSize || 8, 8)) }, (_, row) =>
                        <tr key={'df-skeleton-' + row} aria-hidden="true" style={{ height: rowHeight }}>
                            {grouped && <td style={cellStyle}><span className="df-grid-skeleton" /></td>}
                            {leftDetail && <td style={cellStyle} />}
                            {checkboxSelection && <td style={checkboxStyle} />}
                            {cells('td', column => <td key={column.id} style={{ ...cellStyle, ...cellPosition(column, leftOffset) }}>
                                <span className="df-grid-skeleton" />
                            </td>)}
                            {rightDetail && <td style={cellStyle} />}
                        </tr>)}
                    {spacer(before)}
                    {rendered.map((record, offset) => {
                        const index = start + offset;
                        if (record.group) {
                            const name = groupLabel(record);
                            return <tr key={'group:' + record.id} data-id={record.id} data-index={index} ref={measure}
                            style={{ background: 'var(--mantine-color-default-hover, #eee)', height: rowHeight, fontWeight: 600 }}>
                            <td data-field="__tree_data_group__" style={{ ...cellStyle, paddingInlineStart: 10 + 14 * record.depth }}>
                                <button type="button" style={buttonStyle} aria-expanded={record.expanded} aria-label={name}
                                    onClick={() => toggle(record.id, !record.expanded)}>{record.expanded ? '▾' : '▸'} {name} ({record.count ?? record.children.length})</button>
                            </td>
                            {leftDetail && <td />}{checkboxSelection && <td style={checkboxStyle} />}
                            {summaryCells(record.summary)}
                            {rightDetail && <td />}
                        </tr>;
                        }
                        const params = paramsFor(record);
                        const selected = rowSelectionModel.ids.has(params.id);
                        const height = props.getRowHeight?.({ id: params.id, model: params.row, densityFactor: 1 }) ?? rowHeight;
                        const leafPath = treePath?.(record.original);
                        const leaf = leafPath?.[leafPath.length - 1];
                        return <Fragment key={record.id}><tr tabIndex={record.id === tabStop ? 0 : -1} data-grid-row="" data-index={index} ref={measure}
                            data-id={params.id} aria-selected={selected} className={getRowClassName?.(params)}
                            style={{ height, background: selected ? 'var(--mantine-primary-color-light, #e3efff)' : 'var(--mantine-color-body, white)' }}
                            onFocus={() => setActiveRow(record.id)} onKeyDown={moveFocus}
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
                            </td>}{leftDetail && panelButton(params)}
                            {checkboxSelection && <td style={checkboxStyle}><input type="checkbox" aria-label={String(params.id)}
                                disabled={!selectable(record)} checked={selected} onChange={e => select([record], e.target.checked)} /></td>}
                            {cells('td', column => <DataCell key={column.id} record={record} column={column}
                                props={props} api={api} style={{ ...cellPosition(column, leftOffset), ...(height === 'auto' ? { whiteSpace: 'normal' } : {}) }} />)}
                            {rightDetail && panelButton(params)}
                        </tr>
                        {detail && props.detailPanelExpandedRowIds.has(params.id) && <tr data-grid-detail-row=""><td colSpan={count}><div data-grid-detail="">
                            {props.getDetailPanelContent(params)}
                        </div></td></tr>}
                        </Fragment>;
                    })}
                    {spacer(after)}
                </tbody>
                {/* The column summary: the primary colour, so a total reads as the grid's own figure
                    rather than as one more row of data under the rows it sums. */}
                {totals && <tfoot style={{ position: 'sticky', bottom: 0, zIndex: 30, background: 'var(--mantine-color-body, white)',
                    fontWeight: 600, color: 'var(--mantine-primary-color-filled)' }}>
                    <tr style={{ background: 'inherit' }}>{grouped && <td />}{leftDetail && <td />}{checkboxSelection && <td style={checkboxStyle} />}
                        {summaryCells(totals)}{rightDetail && <td />}</tr>
                </tfoot>}
            </table>
            {loading ? null : !visibleCount ? <div role="status" className="df-grid-empty">{localeText.noColumnsOverlayLabel}</div>
                : !records.length && <div role="status" className="df-grid-empty">{localeText.noRowsLabel ?? label('No rows')}</div>}
        </div>
        </div>
        {!hideFooter && <div data-grid-footer="" style={{ display: 'flex', alignItems: 'center', justifyContent: 'end', flexWrap: 'wrap', gap: 12, padding: 8 }}>
            {!props.hideFooterSelectedRowCount && rowSelectionModel.ids.size > 0 && <span>
                {localeText.footerRowSelected?.(rowSelectionModel.ids.size) ?? rowSelectionModel.ids.size}
            </span>}
            {!pagination ? <span>{localeText.footerTotalRows} {total}</span> : <>
            {/* One page needs no jump box: the old footer showed the range and its arrows, and a
                disabled "1 of 1 Go" beside them was three controls reporting there is nowhere to go. */}
            {lastPage > 0 && <div key={page} className="df-grid-jump" style={{ marginInlineEnd: 'auto' }}>
                <label className="df-grid-page-label">
                    {label('Jump to page')}
                    <input className="df-grid-page-input" ref={pageInput} form="" type="number" required
                        onKeyDown={event => {
                            if (event.key !== 'Enter') return;
                            event.preventDefault();
                            jumpToPage();
                        }} min={1} max={lastPage + 1}
                        defaultValue={page + 1} disabled={!lastPage} style={{ marginInlineStart: 6 }} />
                </label>
                <span className="df-grid-page-label">{label('of')} {lastPage + 1}</span>
                <button type="button" onClick={jumpToPage}>{label('Go')}</button>
            </div>}
            <label className="df-grid-page-label">
                {localeText.paginationRowsPerPage ?? label('Rows per page')}
                <select aria-label={localeText.paginationRowsPerPage ?? label('Rows per page')} value={pageSize}
                    style={{ marginInlineStart: 6 }} onChange={event => navigate({ page: 0, pageSize: Number(event.target.value) })}>
                    {[...new Set([...pageSizeOptions, pageSize])].map(size => <option key={size}>{size}</option>)}
                </select>
            </label>
            <span className="df-grid-page-label">{localeText.paginationDisplayedRows?.({ from, to, count: total }) ?? `${from}–${to} / ${total}`}</span>
            <button className="df-grid-page-step" type="button" aria-label={label('Go to previous page')} disabled={!page}
                onClick={() => navigate({ page: page - 1, pageSize })}>‹</button>
            <button className="df-grid-page-step" type="button" aria-label={label('Go to next page')}
                disabled={(page + 1) * pageSize >= total}
                onClick={() => navigate({ page: page + 1, pageSize })}>›</button>
            </>}
        </div>}
    </div></ThemeBoundary>;
}

// GridBase supplies the toolbar contract; without it this is a bare table and StandaloneGrid fills the defaults.
export default function TanStackGrid(props) {
    return props.slotProps?.toolbar ? <TableView {...props} /> : <StandaloneGrid {...props} />;
}

const byId = row => row.id;
const filterOperators = column => operatorsFor({ overrides: column, column });
const identity = label => label;

// Bare tables (preference lists, pickers, route stops) have no UiModel or CRUD lifecycle.
export function StandaloneGrid(props) {
    const { initialState, localeText = noOptions, pagination = false, disableColumnFilter, rowSelection, columns = noRows,
        tTranslate = identity, tOpts = noOptions } = props;
    const internal = useRef(null);
    const [page, setPage] = useState(initialState?.pagination?.paginationModel ?? { page: 0, pageSize: 50 });
    const [sort, setSort] = useState(initialState?.sorting?.sortModel ?? []);
    const [filters, setFilters] = useState(initialState?.filter?.filterModel ?? { items: [] });
    const [selection, setSelection] = useState(() => ({ type: 'include', ids: new Set() }));
    const toolbar = { canEdit: true, resolveFilterOperators: filterOperators, model: noOptions, tTranslate, tOpts,
        effectivePermissions: { filter: !disableColumnFilter } };
    return <TableView {...props} columns={columns} rows={props.rows ?? noRows} apiRef={props.apiRef ?? internal} getRowId={props.getRowId ?? byId}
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
