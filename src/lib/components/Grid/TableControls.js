import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { IconArrowBarToLeft, IconArrowBarToRight, IconArrowDown, IconArrowUp, IconColumns3,
    IconDotsVertical, IconDownload, IconEyeOff, IconFilter, IconFilterOff, IconGripVertical,
    IconLayoutRows, IconSortAscending, IconSortDescending } from '@tabler/icons-react';
import { MultiSelect, Popover, TagsInput } from '@mantine/core';
import ThemeBoundary from '../ThemeBoundary';
import { layers } from '../../layers';
import { columnOptions, optionKey, optionLabel, parseFilterValue } from './tableLayout';
import { splitFilterValues } from './gridOperators';
import { generateId } from './listState';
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
// An operator's own name read as words, for grids given no locale: "startsWith" is a key, not a caption.
const spaceCamelCase = value => String(value).replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();

// An operator's name: its own label, else the locale's entry for it, else the raw value. Shared so the
// menu that picks an operator and the filter box it labels never disagree about what it is called.
export const operatorLabel = (op, locale = {}) => {
    if (!op) return '';
    return op.label ?? locale[operatorKey('filterOperator', op.value)] ?? spaceCamelCase(op.value);
};

// The header filter row names an operator as a title ("Starts with"), while the filter panel reads it
// as part of a sentence ("Name starts with ..."). Falling back to the panel wording capitalised keeps
// every locale's existing operator translation instead of needing a second set of keys for them.
export const headerOperatorLabel = (op, locale = {}) => {
    if (!op) return '';
    return op.headerLabel ?? locale[operatorKey('headerFilterOperator', op.value)] ?? capitalizeFirst(operatorLabel(op, locale));
};

// What a subscription covers, in the words the reader sees on the grid. Date conditions are left out:
// the subscription lists each date range itself. scope holds the page's own filters.
export function describeFilters({ items = [], logicOperator, quickFilterValues }, scope, columns, resolveOperators, locale) {
    const describe = ({ field, type, operator: name, value }) => {
        const column = columns.find(item => item.field === field);
        const kind = column?.type ?? type;
        const operator = (column && resolveOperators(column).find(item => item.value === name)) ?? { value: name };
        const caption = (column?.headerName ?? spaceCamelCase(field)) + ' ' + operatorLabel(operator, locale);
        const values = [value].flat().filter(item => item != null && item !== '');
        if (operator.requiresFilterValue === false) return caption;
        if (!values.length || kind === 'date' || kind === 'dateTime') return null;
        const options = kind === 'singleSelect' ? columnOptions(column) : [];
        return caption + ' ' + values.map(item => {
            if (kind === 'boolean') return ['1', 'true'].includes(String(item)) ? locale.filterValueTrue : locale.filterValueFalse;
            const option = options.find(entry => String(optionKey(entry)) === String(item));
            return option === undefined ? item : optionLabel(option);
        }).join(', ');
    };
    const chosen = items.map(describe).filter(Boolean);
    return [
        ...(logicOperator === 'or' ? [chosen.join(' ' + (locale.filterPanelOperatorOr ?? 'or').toLowerCase() + ' ')] : chosen),
        quickFilterValues?.join(' '),
        ...scope.map(describe)
    ].filter(Boolean);
}

// A number box has no clear control of its own: the browser draws its cross only on a search box,
// and the spinner a number box offers instead is hidden by the grid's styles. A search box cannot
// stand in, because it holds the exact string it is given and so discards half-typed numbers as
// they are parsed. The cross therefore sits beside the box, outside it, and empties the filter.
export const ClearableNumber = ({ value, onClear, clearLabel, ...rest }) => (
    <span className="df-grid-number-filter">
        <input type="number" value={value} {...rest} />
        {value !== '' && value != null && <button className="df-grid-filter-clear" type="button"
            aria-label={clearLabel ?? 'Clear'} title={clearLabel ?? 'Clear'} onClick={onClear}>×</button>}
    </span>
);

// Leaf columns in the order the grid draws them, hidden ones included. The table's own ordered
// lists leave hidden columns out, and getAllLeafColumns answers in definition order.
const orderedColumns = (columns, order) => {
    if (!order?.length) return columns;
    const byId = new Map(columns.map(column => [column.id, column]));
    const placed = order.map(id => byId.get(id)).filter(Boolean);
    const placedIds = new Set(placed.map(column => column.id));
    return [...placed, ...columns.filter(column => !placedIds.has(column.id))];
};

// Picking an operator keeps the value where the new operator still takes one, so switching from
// "contains" to "equals" refines the search instead of clearing it. Shared by the column menu and
// the filter panel it opens, so a column reads the same whichever of the two set its operator.
export const withOperator = (items, { field, type }, operator) => {
    const current = items.find(item => item.field === field);
    const keep = operator.requiresFilterValue !== false && !['isEmpty', 'isNotEmpty'].includes(operator.value);
    const previous = keep ? current?.value : undefined;
    const value = operator.value === 'isAnyOf'
        ? (Array.isArray(previous) ? previous : previous == null || previous === '' ? [] : [previous])
        : (Array.isArray(previous) ? previous[0] ?? '' : previous ?? '');
    const item = { id: current?.id ?? field, field, type, operator: operator.value, value };
    return current ? items.map(entry => entry.field === field ? item : entry) : [...items, item];
};

export function ColumnControls({ table, toolbar, view, props, panel, setPanel }) {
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
    // Held by the grid, not here: a column's own menu opens this panel when the grid has no
    // header filter row for the operator it picked.
    const filtersOpen = Boolean(panel);
    const setFiltersOpen = next => setPanel(next ? {} : null);
    const [search, setSearch] = useState('');
    const [dragIndex, setDragIndex] = useState(null);
    // getAllLeafColumns answers in the order the columns were defined, not the order the grid
    // draws them, so a column an applied order had already moved sat somewhere else in this list
    // and every move was measured from the wrong place. Order it the way the rows are ordered,
    // keeping hidden columns, which the visible-column lists leave out.
    const movable = orderedColumns(table.getAllLeafColumns(), table.getState().columnOrder);
    // The panel lists columns down the page, so its own order is what a reader moves a column through;
    // where that lands it left to right in the grid is the same order read the other way.
    const reorder = (from, to) => {
        if (from === to || to < 0 || to >= movable.length) return;
        const order = movable.map(col => col.id);
        order.splice(to, 0, ...order.splice(from, 1));
        table.setColumnOrder(order);
    };
    const move = (index, delta) => reorder(index, index + delta);
    // A value picker's list is portaled out of the filter panel, so the press that chooses an
    // option counts as a press outside it. Dismissing on that press closed the panel and threw
    // away the condition being edited, which is why only mouse picks were lost and arrow keys
    // and Enter worked. The mark clears on the next tick, right after the dismiss it guards.
    const pickerPress = useRef(false);
    useEffect(() => {
        const mark = event => {
            pickerPress.current = !!event.target?.closest?.('[role=listbox],[role=option],.mantine-Popover-dropdown');
            if (pickerPress.current) setTimeout(() => { pickerPress.current = false; }, 0);
        };
        document.addEventListener('mousedown', mark, true);
        document.addEventListener('touchstart', mark, true);
        return () => {
            document.removeEventListener('mousedown', mark, true);
            document.removeEventListener('touchstart', mark, true);
        };
    }, []);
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
            <Popover opened={filtersOpen} onDismiss={() => { if (!pickerPress.current) setFiltersOpen(false); }} position="bottom-start" offset={4}
                withinPortal zIndex={layers.popover} shadow="md" trapFocus returnFocus
                middlewares={{ flip: true, shift: { padding: 8 } }}>
                <Popover.Target>
                    <button type="button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>
                        <IconFilter size={16} aria-hidden="true" />{label('Filters')}
                        {activeFilterCount > 0 && <span className="df-grid-badge" aria-hidden="true">{activeFilterCount}</span>}
                    </button>
                </Popover.Target>
                <Popover.Dropdown p={0}>
                    <FilterPanel key={String(filtersOpen) + (panel?.field ?? '') + (panel?.operator ?? '') + JSON.stringify(props.filterModel.items)}
                        columns={props.columns} toolbar={toolbar} filters={props.filterModel} locale={props.localeText} focus={panel}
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
            renderMenu={items => <ExportMenu caption={props.localeText.toolbarExport}>{items}</ExportMenu>} />}
        {permissions.export && handleExport && toolbar.onSubscribe && model.exportFormats?.excel !== false &&
            <button type="button" data-content-type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                data-export-key="excelExport" onClick={event => handleExport(event, parameters =>
                    toolbar.onSubscribe({ parameters, preference: toolbar.currentPreference,
                        filters: describeFilters(props.filterModel, toolbar.scopeFilters, props.columns, toolbar.resolveFilterOperators, props.localeText) }))}>
                {tTranslate('action.subscribe', tOpts, { defaultValue: 'Subscribe' })}
            </button>}
    </>;
}

// A <details> menu has no dismissal of its own: without this the list of formats stayed open over
// the grid after a format was chosen, and stayed open when the reader clicked away from it.
function ExportMenu({ caption, children }) {
    const menu = useRef(null);
    useEffect(() => {
        const closeOutside = event => {
            if (menu.current && !menu.current.contains(event.target)) menu.current.open = false;
        };
        document.addEventListener('pointerdown', closeOutside, true);
        return () => document.removeEventListener('pointerdown', closeOutside, true);
    }, []);
    return <details ref={menu} className="df-grid-export-menu"
        onClick={event => { if (event.target.closest('.df-grid-export')) event.currentTarget.open = false; }}
        onKeyDown={event => {
            if (event.key !== 'Escape' || !event.currentTarget.open) return;
            event.currentTarget.open = false;
            event.currentTarget.querySelector('summary').focus();
        }}
        onBlur={event => {
            // Safari gives a clicked button no focus, so the blur names no next element. Closing on
            // that would hide the format before its click lands; a press outside is handled above.
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
        }}>
        <summary className="df-grid-export-toggle">
            <IconDownload size={16} aria-hidden="true" />{caption}
        </summary>
        <ul className="df-grid-export-list">{children}</ul>
    </details>;
}

export function FilterPanel({ columns, toolbar, filters, locale, change, focus }) {
    const label = key => toolbar.tTranslate(key, toolbar.tOpts);
    const choices = columns.filter(column => column.type !== 'actions' && column.filterable !== false);
    const build = (column, id, operator = toolbar.resolveFilterOperators(column)[0]?.value) =>
        ({ id, field: column.field, type: column.type, operator, value: operator === 'isAnyOf' ? [] : '' });
    // Opened from a column's own menu, the panel starts on that column and the operator it picked,
    // which is the condition the reader was already setting; otherwise an unfiltered grid offers
    // the first condition rather than an empty box.
    const [model, setModel] = useState(() => {
        const column = focus?.field && choices.find(col => col.field === focus.field);
        if (column) {
            const operator = toolbar.resolveFilterOperators(column).find(op => op.value === focus.operator);
            if (operator) return { ...filters, items: withOperator(filters.items, column, operator) };
        }
        return filters.items.length || !choices.length
            ? filters : { ...filters, items: [build(choices[0], generateId())] };
    });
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
                ...model, items: [...model.items, build(choices[0], generateId())]
            })}>{locale.filterPanelAddFilter}</button>
            <span className="df-grid-dialog-spacer" />
            <button className="df-grid-danger" type="button"
                onClick={() => change({ ...model, items: [] })}>{locale.filterPanelRemoveAll}</button>
            <button className="df-grid-primary" type="button" onClick={apply}>{label('Apply')}</button>
        </div>
    </PopupSurface>;
}

export function HeaderFilter({ column, model, change, delay, toolbar, locale, index }) {
    const { field, type, headerName } = column;
    const position = index ?? model.items.findIndex(item => item.field === field);
    const item = model.items[position];
    const operators = toolbar.resolveFilterOperators(column);
    // A list of chosen values belongs to the filter panel, where there is room to read and change
    // it. In the header row (no index) such a condition leaves the column's own box as it was
    // before: the default operator, empty, rather than a stack of clipped chips.
    const listedElsewhere = index == null && item?.operator === 'isAnyOf';
    const current = listedElsewhere ? undefined : item;
    const operator = operators.find(op => op.value === current?.operator) ?? operators[0];
    const value = current?.value ?? '';
    const multiple = operator?.value === 'isAnyOf';
    // A header filter waits for the debounce; the filter panel has its own Apply button (index is set there).
    const [pending, setPending] = useState(null);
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
    if (!operator) return null;
    // The panel names the operator itself; the header row has only this slot, and left empty by a
    // value-less operator the cell lost its filter band and the rule under the names ran through them.
    if (operator.requiresFilterValue === false) return index == null
        ? <input type="text" readOnly aria-label={headerName ?? field} value={headerOperatorLabel(operator, locale)}
            title={headerOperatorLabel(operator, locale)} />
        : null;
    const shown = pending ? pending.value : value;
    const Input = operator.InputComponent;
    // Named like every other box: a custom input still says which operator it is applying until
    // it holds a value, so picking one from the column menu visibly changes the box.
    if (Input) return <Input {...operator.InputComponentProps} item={{ field, operator: operator.value, ...current, value: pending ? pending.value : current?.value }}
        colDef={column} placeholder={Array.isArray(shown) && shown.length ? undefined : headerOperatorLabel(operator, locale)}
        applyValue={item => apply(item.value)} />;
    if (type === 'boolean' || type === 'singleSelect') {
        const options = type === 'boolean' ? [true, false] : columnOptions(column);
        // "is any of" names several choices at once. A multiple select sizes itself to its options
        // and hides what is chosen once the list scrolls; pills keep every choice in view.
        if (multiple) {
            const data = options.map(item => ({ value: String(optionKey(item)),
                label: type === 'boolean' ? (item ? locale.filterValueTrue : locale.filterValueFalse) : String(optionLabel(item)) }));
            const chosen = Array.isArray(shown) ? shown.map(String) : [];
            return <MultiSelect aria-label={headerName ?? field} data={data} value={chosen} searchable clearable
                hidePickedOptions comboboxProps={{ withinPortal: true, zIndex: layers.popover }}
                placeholder={chosen.length ? undefined : headerOperatorLabel(operator, locale)}
                onChange={next => commit(next.map(entry => optionKey(options[data.findIndex(item => item.value === entry)])))} />;
        }
        return <select aria-label={headerName ?? field} style={{ width: '100%' }}
            value={String(shown)}
            onChange={event => commit(event.target.selectedIndex ? optionKey(options[event.target.selectedIndex - 1]) : '')}>
            <option value="" />
            {options.map(item => <option key={String(optionKey(item))} value={String(optionKey(item))}>
                {type === 'boolean' ? (item ? locale.filterValueTrue : locale.filterValueFalse) : optionLabel(item)}</option>)}
        </select>;
    }
    if (multiple) {
        // One pill per value, so a long list stays readable and any single value can be dropped
        // on its own - a comma-joined box made the reader count separators to see what it held.
        const chosen = Array.isArray(shown) ? shown.map(String) : shown ? [String(shown)] : [];
        return <TagsInput aria-label={headerName ?? field} value={chosen} splitChars={[',', ';']}
            placeholder={chosen.length ? undefined : headerOperatorLabel(operator, locale)}
            onPaste={event => {
                const values = split(event.clipboardData.getData('text'));
                if (!values.length) return;
                event.preventDefault();
                apply([...new Set([...chosen, ...values])]);
            }}
            onChange={next => apply(next)} />;
    }
    if (type === 'number') return <ClearableNumber aria-label={headerName ?? field} clearLabel={locale.filterPanelDeleteIconLabel}
        placeholder={headerOperatorLabel(operator, locale)} title={headerOperatorLabel(operator, locale)}
        value={Array.isArray(shown) ? shown.join(', ') : shown} onBlur={flush} onKeyDown={event => { if (event.key === 'Enter') flush(); }}
        onChange={event => apply(event.target.value)} onClear={() => commit('')} />;
    return <input type="search" aria-label={headerName ?? field} style={{ width: '100%' }}
        placeholder={headerOperatorLabel(operator, locale)} title={headerOperatorLabel(operator, locale)}
        value={Array.isArray(shown) ? shown.join(', ') : shown} onBlur={flush} onKeyDown={event => { if (event.key === 'Enter') flush(); }}
        onChange={event => apply(event.target.value)} />;
}

// The three-dot menu on a column header: sorting, which operator its filter uses, hiding and
// pinning. Every one of these was reachable only from the toolbar once the header menu was
// dropped, which left a column's own settings with no home on the column itself.
export function ColumnMenu({ column, def, toolbar, locale, filterModel, onFilterModelChange, firstPage, grouping, filterUi = true, openFilterPanel }) {
    const [open, setOpen] = useState(false);
    const label = key => toolbar.tTranslate(key, toolbar.tOpts);
    // A grid whose toolbar offers no filter controls filters by each column's default operator
    // alone, so the menu has no operator to offer either.
    const filterable = filterUi && def.filterable !== false && def.type !== 'actions';
    // "Is any of" collects several values, which the header box has no room to show; it is set in
    // the filter panel, so offering it here would only empty the column's box.
    const operators = filterable ? toolbar.resolveFilterOperators(def).filter(op => op.value !== 'isAnyOf') : [];
    const items = filterModel?.items ?? [];
    const current = items.find(item => item.field === column.id);
    const active = operators.find(op => op.value === current?.operator) ?? operators[0];
    const sorted = column.getIsSorted();
    const pinned = column.getIsPinned();
    const columnName = def.headerName ?? column.id;
    const close = () => setOpen(false);
    // Where the column has a header filter box, the operator lands in it and the reader types the
    // value there. Where the grid has no such row, the choice would be invisible and unusable, so
    // the toolbar's filter panel opens on this column instead and takes the value.
    const setOperator = value => {
        const operator = operators.find(op => op.value === value);
        if (openFilterPanel) openFilterPanel({ field: column.id, operator: value });
        else {
            onFilterModelChange({ ...filterModel, items: withOperator(items, { field: column.id, type: def.type }, operator) });
            firstPage?.();
        }
        close();
    };
    const action = run => () => { run(); close(); };
    // Opens rightward from the button: end-aligned, the first column's menu hung off the grid's
    // left edge and over the page beside it, which shift only keeps inside the window.
    return <Popover opened={open} onDismiss={close} position="bottom-start" offset={2} withinPortal
        zIndex={layers.popover} shadow="md" trapFocus returnFocus middlewares={{ flip: true, shift: { padding: 8 } }}>
        <Popover.Target>
            <button type="button" className="df-grid-column-menu-btn" aria-expanded={open} aria-haspopup="menu"
                title={locale.columnMenuLabel ?? label('Menu')} aria-label={columnName + ' ' + (locale.columnMenuLabel ?? label('Menu'))}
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
                {/* Which operator this column filters by, where the grid offers filtering at all:
                    the header filter row alone gives no way to say whether a column should match,
                    start with or equal what is being searched for. */}
                {operators.length > 1 && <>
                    <span className="df-grid-column-menu-head">{locale.filterPanelOperator ?? label('Operator')}</span>
                    {operators.map(op => <button key={op.value} type="button" aria-pressed={op.value === active?.value}
                        onClick={action(() => setOperator(op.value))}>{headerOperatorLabel(op, locale)}</button>)}
                    <hr />
                </>}
                {/* The column's caption, not its field: the field is a database identifier, so the
                    item read "Group by ClientName" and stayed English in every other locale. */}
                {grouping?.enabled && <button type="button" aria-pressed={grouping.active}
                    onClick={action(grouping.toggle)}>
                    <IconLayoutRows size={15} aria-hidden="true" />
                    {grouping.active ? locale.unGroupColumn?.(columnName) ?? label('Ungroup') : locale.groupColumn?.(columnName) ?? label('Group')}
                </button>}
                {column.getCanHide() && <button type="button" onClick={action(() => column.toggleVisibility(false))}>
                    <IconEyeOff size={15} aria-hidden="true" />{locale.columnMenuHideColumn ?? label('Hide column')}
                </button>}
                {column.getCanPin() && ['left', 'right'].map(side => def.alwaysPinned && pinned === side ? null : <button key={side} type="button" aria-pressed={pinned === side}
                    onClick={action(() => column.pin(pinned === side ? false : side))}>
                    {side === 'left' ? <IconArrowBarToLeft size={15} aria-hidden="true" /> : <IconArrowBarToRight size={15} aria-hidden="true" />}
                    {pinned === side ? label('Unpin') : label(side === 'left' ? 'Pin to left' : 'Pin to right')}
                </button>)}
            </PopupSurface>
        </Popover.Dropdown>
    </Popover>;
}
