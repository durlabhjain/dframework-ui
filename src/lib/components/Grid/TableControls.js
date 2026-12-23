import { useEffect, useEffectEvent, useState } from 'react';
import { IconArrowBarToLeft, IconArrowBarToRight, IconArrowDown, IconArrowUp, IconColumns3,
    IconDotsVertical, IconDownload, IconEyeOff, IconFilter, IconFilterOff, IconGripVertical,
    IconLayoutRows, IconSortAscending, IconSortDescending } from '@tabler/icons-react';
import { Popover } from '@mantine/core';
import ThemeBoundary from '../ThemeBoundary';
import { layers } from '../../layers';
import { columnOptions, optionKey, optionLabel, parseFilterValue } from './tableLayout';
import { splitFilterValues } from './gridOperators';
import { CustomExportButton } from './helper';

// A browser-side export writes CSV only; the other formats need the server.
// The browser writes CSV and XLSX itself; the other formats are rendered by the server.
const localFormats = formats => ({ csv: formats?.csv, excel: formats?.excel, xml: false, html: false, json: false });

// A popup is portaled out of the grid, so it carries the theme and the grid's own styling with it.
const PopupSurface = ({ className, children }) => <ThemeBoundary>
    <div data-grid-engine="tanstack"><div className={`df-grid-panel ${className}`}>{children}</div></div>
</ThemeBoundary>;

const operatorKey = (prefix, value) => prefix + String(value).charAt(0).toUpperCase() + String(value).slice(1);
const capitalizeFirst = text => text ? text.charAt(0).toUpperCase() + text.slice(1) : text;

// An operator's name: its own label, else the locale's entry for it, else the raw value. Shared so the
// menu that picks an operator and the filter box it labels never disagree about what it is called.
export const operatorLabel = (op, locale = {}) => {
    if (!op) return '';
    return op.label ?? locale[operatorKey('filterOperator', op.value)] ?? op.value;
};

// The header filter row names an operator as a title ("Starts with"), while the filter panel reads it
// as part of a sentence ("Name starts with ..."). Falling back to the panel wording capitalised keeps
// every locale's existing operator translation instead of needing a second set of keys for them.
export const headerOperatorLabel = (op, locale = {}) => {
    if (!op) return '';
    return op.headerLabel ?? locale[operatorKey('headerFilterOperator', op.value)] ?? capitalizeFirst(operatorLabel(op, locale));
};

export function ColumnControls({ table, toolbar, view, props }) {
    const { tTranslate, tOpts, effectivePermissions: permissions, clearFilters, handleExport, model } = toolbar;
    const label = key => tTranslate(key, tOpts);
    // What the badge reports: the conditions actually filtering the rows, as the panel and the
    // header row set them. "Is empty" and "is not empty" filter without holding a value, so a
    // value is not what makes a condition count - the column's own operator says whether it needs one.
    const hasValue = value => Array.isArray(value) ? value.length > 0 : value !== undefined && value !== null && value !== '';
    const activeFilterCount = (props.filterModel?.items ?? []).filter(item => {
        const column = props.columns?.find(col => col.field === item.field);
        const operator = column && toolbar.resolveFilterOperators(column).find(op => op.value === item.operator);
        return operator?.requiresFilterValue === false || hasValue(item.value);
    }).length;
    const [open, setOpen] = useState(false);
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [dragIndex, setDragIndex] = useState(null);
    const movable = table.getAllLeafColumns();
    // The panel lists columns down the page, so its own order is what a reader moves a column through;
    // where that lands it left to right in the grid is the same order read the other way.
    const reorder = (from, to) => {
        if (from === to || to < 0 || to >= movable.length) return;
        const order = movable.map(col => col.id);
        order.splice(to, 0, ...order.splice(from, 1));
        table.setColumnOrder(order);
    };
    const move = (index, delta) => reorder(index, index + delta);
    return <>
        {permissions.showColumnsOrder && !props.disableColumnSelector &&
            // Anchored and narrow: a row is a name and its controls, not a line of labelled buttons.
            <Popover opened={open} onDismiss={() => setOpen(false)} position="bottom-start" offset={4}
                withinPortal zIndex={layers.popover} shadow="md" trapFocus returnFocus
                middlewares={{ flip: true, shift: { padding: 8 } }}>
                <Popover.Target>
                    <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
                        <IconColumns3 size={16} aria-hidden="true" />{label('Columns')}
                    </button>
                </Popover.Target>
                <Popover.Dropdown p={0}>
                <PopupSurface className="df-grid-columns">
                    <input type="search" className="df-grid-columns-search" autoFocus
                        aria-label={props.localeText.columnsPanelTextFieldLabel}
                        placeholder={props.localeText.columnsPanelTextFieldPlaceholder ?? props.localeText.columnsPanelTextFieldLabel}
                        value={search} onChange={e => setSearch(e.target.value)} />
                    <div className="df-grid-columns-list">
                    {movable.map((col, index) => String(col.columnDef.meta.headerName ?? col.id).toLowerCase().includes(search.toLowerCase()) &&
                        <div key={col.id} className="df-grid-columns-row" draggable
                            aria-grabbed={dragIndex === index || undefined}
                            onDragStart={event => { setDragIndex(index); event.dataTransfer.effectAllowed = 'move'; }}
                            onDragOver={event => { if (dragIndex !== null) { event.preventDefault(); event.dataTransfer.dropEffect = 'move'; } }}
                            onDrop={event => { event.preventDefault(); reorder(dragIndex, index); setDragIndex(null); }}
                            onDragEnd={() => setDragIndex(null)}>
                        <span className="df-grid-columns-grip" aria-hidden="true"><IconGripVertical size={14} /></span>
                        <label><input type="checkbox" disabled={!col.getCanHide()} checked={col.getIsVisible()}
                            onChange={col.getToggleVisibilityHandler()} />{col.columnDef.meta.headerName ?? col.id}</label>
                        {!props.disableAggregation && col.columnDef.meta.aggregable !== false && !props.aggregationModel &&
                            <select className="df-grid-columns-aggregate" aria-label={props.localeText.aggregationMenuItemHeader + ' ' + col.id}
                                value={view.model[col.id] ?? ''} onChange={event => {
                                    const next = { ...view.model };
                                    if (event.target.value) next[col.id] = event.target.value;
                                    else delete next[col.id];
                                    view.aggregate(next);
                                }}>
                                <option value="">—</option>
                                {(col.columnDef.meta.type === 'number' ? ['sum', 'avg', 'min', 'max', 'size'] : ['size']).map(name =>
                                    <option key={name} value={name}>{props.localeText['aggregationFunctionLabel' + name[0].toUpperCase() + name.slice(1)]}</option>)}
                            </select>}
                        {/* Dragging is the quick way and the buttons are the reachable one; pinning stays
                            on the column's own menu rather than being offered twice. */}
                        <button className="df-grid-icon-btn" type="button" aria-label={label('Move up') + ' ' + (col.columnDef.meta.headerName ?? col.id)}
                            title={label('Move up')} disabled={!index} onClick={() => move(index, -1)}><IconArrowUp size={15} aria-hidden="true" /></button>
                        <button className="df-grid-icon-btn" type="button" aria-label={label('Move down') + ' ' + (col.columnDef.meta.headerName ?? col.id)}
                            title={label('Move down')} disabled={index === movable.length - 1} onClick={() => move(index, 1)}><IconArrowDown size={15} aria-hidden="true" /></button>
                    </div>)}
                    </div>
                    <div className="df-grid-dialog-actions">
                        <button type="button" onClick={() => table.toggleAllColumnsVisible(true)}>{props.localeText.columnsPanelShowAllButton}</button>
                        <button type="button" onClick={() => table.toggleAllColumnsVisible(false)}>{props.localeText.columnsPanelHideAllButton}</button>
                        <span className="df-grid-dialog-spacer" />
                        <button type="button" onClick={() => setOpen(false)}>{label('Close')}</button>
                    </div>
                </PopupSurface>
                </Popover.Dropdown>
            </Popover>}
        {permissions.filter && !props.disableColumnFilter && <>
            {/* The list hangs off this button and floats over the rows, so adding conditions never
                pushes the grid down the page. */}
            <Popover opened={filtersOpen} onDismiss={() => setFiltersOpen(false)} position="bottom-start" offset={4}
                withinPortal zIndex={layers.popover} shadow="md" trapFocus returnFocus
                middlewares={{ flip: true, shift: { padding: 8 } }}>
                <Popover.Target>
                    <button type="button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(open => !open)}>
                        <IconFilter size={16} aria-hidden="true" />{label('Filters')}
                        {activeFilterCount > 0 && <span className="df-grid-badge" aria-hidden="true">{activeFilterCount}</span>}
                    </button>
                </Popover.Target>
                <Popover.Dropdown p={0}>
                    <FilterPanel key={String(filtersOpen) + JSON.stringify(props.filterModel.items)}
                        columns={props.columns} toolbar={toolbar} filters={props.filterModel} locale={props.localeText}
                        change={next => { props.onFilterModelChange(next); view.firstPage(); setFiltersOpen(false); }} />
                </Popover.Dropdown>
            </Popover>
            <button type="button" onClick={() => { clearFilters(); view.firstPage(); }}>
                <IconFilterOff size={16} aria-hidden="true" />{label('Clear Filters')}
            </button>
        </>}
        {permissions.export && handleExport && <CustomExportButton
            showPivotExportBtn={!toolbar.localExport && model.pivotApi}
            exportFormats={toolbar.localExport ? localFormats(model.exportFormats) : model.exportFormats ?? {}}
            customExportOptions={toolbar.localExport ? toolbar.customExportOptions?.filter(item => item.handleExport) : toolbar.customExportOptions}
            tTranslate={tTranslate} tOpts={tOpts} handleExport={handleExport}
            renderMenu={items => <details className="df-grid-export-menu">
                <summary className="df-grid-export-toggle">
                    <IconDownload size={16} aria-hidden="true" />{props.localeText.toolbarExport}
                </summary>
                <ul className="df-grid-export-list">{items}</ul>
            </details>} />}
    </>;
}

export function FilterPanel({ columns, toolbar, filters, locale, change }) {
    const label = key => toolbar.tTranslate(key, toolbar.tOpts);
    const choices = columns.filter(column => column.type !== 'actions' && column.filterable !== false);
    const build = (column, id, operator = toolbar.resolveFilterOperators(column)[0]?.value) =>
        ({ id, field: column.field, type: column.type, operator, value: operator === 'isAnyOf' ? [] : '' });
    // Opening the dialog on an unfiltered grid offers the first condition rather than an empty box.
    const [model, setModel] = useState(() => filters.items.length || !choices.length
        ? filters : { ...filters, items: [build(choices[0], crypto.randomUUID())] });
    const replace = (index, item) => setModel({ ...model, items: model.items.map((entry, i) => i === index ? item : entry) });
    const remove = index => setModel({ ...model, items: model.items.filter((_, i) => index !== i) });
    const apply = () => change({ ...model, items: model.items.filter(item => {
        const column = columns.find(col => col.field === item.field);
        if (!column) return true;
        const operator = toolbar.resolveFilterOperators(column).find(op => op.value === item.operator);
        return operator?.requiresFilterValue === false || (item.value != null && String(item.value).trim() !== '');
    }) });
    // Floating beside the Filters button rather than a strip above the rows: the list grows with
    // every condition added, and in the grid that pushed the rows down out of the reader's view.
    return <PopupSurface className="df-grid-dialog">
        {model.items.length > 1 && <select aria-label={locale.filterPanelOperator} value={model.logicOperator ?? 'and'}
            onChange={event => setModel({ ...model, logicOperator: event.target.value })}>
            <option value="and">{locale.filterPanelOperatorAnd}</option>
            <option value="or">{locale.filterPanelOperatorOr}</option>
        </select>}
        {model.items.map((item, index) => {
            const column = choices.find(col => col.field === item.field);
            // One condition reads as one line: column, operator and value share the row's width
            // rather than wrapping the value under the two selects that qualify it.
            return <div key={item.id ?? item.field} className="df-grid-dialog-row">
                <select aria-label={locale.filterPanelColumns} value={item.field}
                    onChange={event => replace(index, build(choices[event.target.selectedIndex], item.id))}>
                    {choices.map(col => <option key={col.field} value={col.field}>{col.headerName ?? col.field}</option>)}
                </select>
                {column && <>
                    <select aria-label={locale.filterPanelOperator} value={item.operator}
                        onChange={event => replace(index, build(column, item.id, event.target.value))}>
                        {toolbar.resolveFilterOperators(column).map(op => <option key={op.value} value={op.value}>
                            {operatorLabel(op, locale)}
                        </option>)}
                    </select>
                    <div><HeaderFilter key={column.field + item.operator} index={index} column={column}
                        model={model} change={setModel} locale={locale} toolbar={toolbar} /></div>
                </>}
                <button className="df-grid-icon-btn" type="button" aria-label={locale.filterPanelDeleteIconLabel} onClick={() => remove(index)}>×</button>
            </div>;
        })}
        <div className="df-grid-dialog-actions">
            <button type="button" disabled={!choices.length} onClick={() => setModel({
                ...model, items: [...model.items, build(choices[0], crypto.randomUUID())]
            })}>{locale.filterPanelAddFilter}</button>
            <span className="df-grid-dialog-spacer" />
            <button className="df-grid-primary" type="button" onClick={apply}>{label('Apply')}</button>
            {/* Drops every condition at once, rather than deleting them one row at a time. */}
            <button className="df-grid-icon-btn df-grid-danger" type="button" title={locale.filterPanelRemoveAll}
                aria-label={locale.filterPanelRemoveAll} onClick={() => change({ ...model, items: [] })}>×</button>
        </div>
    </PopupSurface>;
}

export function HeaderFilter({ column, model, change, delay, toolbar, locale, index }) {
    const { field, type, headerName } = column;
    const position = index ?? model.items.findIndex(item => item.field === field);
    const current = model.items[position];
    const operators = toolbar.resolveFilterOperators(column);
    const operator = operators.find(op => op.value === current?.operator) ?? operators[0];
    const value = current?.value ?? '';
    const multiple = operator?.value === 'isAnyOf';
    // A header filter waits for the debounce; the filter panel has its own Apply button (index is set there).
    const [pending, setPending] = useState(null);
    // What was typed into a multi-value box, separators included, until the filter changes from elsewhere.
    const [text, setText] = useState(null);
    const commit = next => {
        const items = [...model.items];
        const item = { ...current, id: current?.id ?? field, field, type, operator: operator.value, value: parseFilterValue(column, next) };
        if (position === -1) items.push(item);
        else if (index == null && (next == null || next === '' || (Array.isArray(next) && !next.length))) items.splice(position, 1);
        else items[position] = item;
        change({ ...model, items });
    };
    const split = next => splitFilterValues(next, type === 'number');
    const apply = next => index == null ? setPending({ value: next }) : commit(next);
    const flush = () => {
        if (!pending) return;
        setPending(null);
        commit(pending.value);
    };
    const onDelay = useEffectEvent(flush);
    useEffect(() => {
        if (!pending) return undefined;
        const timer = setTimeout(onDelay, delay);
        return () => clearTimeout(timer);
    }, [pending, delay]);
    if (!operator || operator.requiresFilterValue === false) return null;
    const shown = pending ? pending.value : value;
    const Input = operator.InputComponent;
    if (Input) return <Input {...operator.InputComponentProps} item={{ field, operator: operator.value, ...current, value: pending ? pending.value : current?.value }}
        colDef={column} applyValue={item => apply(item.value)} />;
    if (type === 'boolean' || type === 'singleSelect') {
        const options = type === 'boolean' ? [true, false] : columnOptions(column);
        return <select multiple={multiple} aria-label={headerName ?? field} style={{ width: '100%' }}
            value={multiple ? (Array.isArray(shown) ? shown.map(String) : []) : String(shown)}
            onChange={event => commit(multiple
                ? [...event.target.selectedOptions].map(option => optionKey(options[option.index]))
                : event.target.selectedIndex ? optionKey(options[event.target.selectedIndex - 1]) : '')}>
            {!multiple && <option value="" />}
            {options.map(item => <option key={String(optionKey(item))} value={String(optionKey(item))}>
                {type === 'boolean' ? (item ? locale.filterValueTrue : locale.filterValueFalse) : optionLabel(item)}</option>)}
        </select>;
    }
    if (multiple) {
        const joined = Array.isArray(value) ? value.join(', ') : value;
        const typed = text != null && String(parseFilterValue(column, split(text))) === String(Array.isArray(value) ? value : []);
        // Blur and Enter apply at once and show the list as it was understood.
        const finish = () => {
            flush();
            setText(null);
        };
        return <input type="search" aria-label={headerName ?? field} style={{ width: '100%' }}
            placeholder={headerOperatorLabel(operator, locale)} title={headerOperatorLabel(operator, locale)}
            value={pending ? text ?? '' : typed ? text : joined} onBlur={finish}
            onKeyDown={event => { if (event.key === 'Enter') finish(); }}
            onChange={event => {
                setText(event.target.value);
                apply(split(event.target.value));
            }} />;
    }
    return <input type={type === 'number' ? 'number' : 'search'} aria-label={headerName ?? field} style={{ width: '100%' }}
        placeholder={headerOperatorLabel(operator, locale)} title={headerOperatorLabel(operator, locale)}
        value={Array.isArray(shown) ? shown.join(', ') : shown} onBlur={flush} onKeyDown={event => { if (event.key === 'Enter') flush(); }}
        onChange={event => apply(event.target.value)} />;
}

// The three-dot menu on a column header: sorting, which operator its filter uses, hiding and
// pinning. Every one of these was reachable only from the toolbar once the header menu was
// dropped, which left a column's own settings with no home on the column itself.
export function ColumnMenu({ column, def, toolbar, locale, filterModel, onFilterModelChange, firstPage, grouping }) {
    const [open, setOpen] = useState(false);
    const label = key => toolbar.tTranslate(key, toolbar.tOpts);
    const filterable = def.filterable !== false && def.type !== 'actions';
    const operators = filterable ? toolbar.resolveFilterOperators(def) : [];
    const items = filterModel?.items ?? [];
    const current = items.find(item => item.field === column.id);
    const active = operators.find(op => op.value === current?.operator) ?? operators[0];
    const sorted = column.getIsSorted();
    const pinned = column.getIsPinned();
    const close = () => setOpen(false);
    // Changing the operator keeps the value where the new operator still takes one, so switching
    // from "contains" to "equals" refines the search instead of clearing it.
    const setOperator = value => {
        const operator = operators.find(op => op.value === value);
        const keep = operator?.requiresFilterValue !== false && !['isEmpty', 'isNotEmpty'].includes(value);
        const multiple = value === 'isAnyOf';
        const previous = keep ? current?.value : undefined;
        const next = multiple
            ? (Array.isArray(previous) ? previous : previous == null || previous === '' ? [] : [previous])
            : (Array.isArray(previous) ? previous[0] ?? '' : previous ?? '');
        const item = { id: current?.id ?? column.id, field: column.id, type: def.type, operator: value, value: next };
        const rest = items.filter(entry => entry.field !== column.id);
        onFilterModelChange({ ...filterModel, items: [...rest, item] });
        firstPage?.();
        close();
    };
    const action = run => () => { run(); close(); };
    return <Popover opened={open} onDismiss={close} position="bottom-end" offset={2} withinPortal
        zIndex={layers.popover} shadow="md" trapFocus returnFocus middlewares={{ flip: true, shift: { padding: 8 } }}>
        <Popover.Target>
            <button type="button" className="df-grid-column-menu-btn" aria-expanded={open} aria-haspopup="menu"
                title={locale.columnMenuLabel ?? label('Menu')} aria-label={(def.headerName ?? column.id) + ' ' + (locale.columnMenuLabel ?? label('Menu'))}
                onClick={event => { event.stopPropagation(); setOpen(!open); }}>
                <IconDotsVertical size={14} aria-hidden="true" />
            </button>
        </Popover.Target>
        <Popover.Dropdown p={0}>
            <PopupSurface className="df-grid-column-menu">
                {column.getCanSort() && <>
                    <button type="button" aria-pressed={sorted === 'asc'} onClick={action(() => column.toggleSorting(false))}>
                        <IconSortAscending size={15} aria-hidden="true" />{locale.columnMenuSortAsc ?? label('Sort ascending')}
                    </button>
                    <button type="button" aria-pressed={sorted === 'desc'} onClick={action(() => column.toggleSorting(true))}>
                        <IconSortDescending size={15} aria-hidden="true" />{locale.columnMenuSortDesc ?? label('Sort descending')}
                    </button>
                    {sorted && <button type="button" onClick={action(() => column.clearSorting())}>
                        {locale.columnMenuUnsort ?? label('Unsort')}
                    </button>}
                    <hr />
                </>}
                {/* Which operator this column filters by. Offered on every grid, not only the ones
                    that draw the header filter row: without the row there was nowhere at all to say
                    whether a column should match, start with or equal what is being searched for. */}
                {operators.length > 1 && <>
                    <span className="df-grid-column-menu-head">{locale.filterPanelOperator ?? label('Operator')}</span>
                    {operators.map(op => <button key={op.value} type="button" aria-pressed={op.value === active?.value}
                        onClick={action(() => setOperator(op.value))}>{headerOperatorLabel(op, locale)}</button>)}
                    <hr />
                </>}
                {grouping?.enabled && <button type="button" aria-pressed={grouping.active}
                    onClick={action(grouping.toggle)}>
                    <IconLayoutRows size={15} aria-hidden="true" />
                    {grouping.active ? locale.unGroupColumn?.(column.id) ?? label('Ungroup') : locale.groupColumn?.(column.id) ?? label('Group')}
                </button>}
                {column.getCanHide() && <button type="button" onClick={action(() => column.toggleVisibility(false))}>
                    <IconEyeOff size={15} aria-hidden="true" />{locale.columnMenuHideColumn ?? label('Hide column')}
                </button>}
                {column.getCanPin() && ['left', 'right'].map(side => <button key={side} type="button" aria-pressed={pinned === side}
                    onClick={action(() => column.pin(pinned === side ? false : side))}>
                    {side === 'left' ? <IconArrowBarToLeft size={15} aria-hidden="true" /> : <IconArrowBarToRight size={15} aria-hidden="true" />}
                    {pinned === side ? label('Unpin') : label(side === 'left' ? 'Pin to left' : 'Pin to right')}
                </button>)}
            </PopupSurface>
        </Popover.Dropdown>
    </Popover>;
}
