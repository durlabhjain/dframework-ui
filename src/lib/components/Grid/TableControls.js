import { useEffect, useEffectEvent, useState } from 'react';
import { IconColumns3, IconDownload, IconFilter, IconFilterOff } from '@tabler/icons-react';
import { columnOptions, optionKey, optionLabel, parseFilterValue } from './tableLayout';
import { splitFilterValues } from './gridOperators';
import { CustomExportButton } from './helper';

// A browser-side export writes CSV only; the other formats need the server.
const csvOnly = formats => ({ csv: formats?.csv, excel: false, xml: false, html: false, json: false });

export function ColumnControls({ table, toolbar, toggleFilters, view, props }) {
    const { tTranslate, tOpts, effectivePermissions: permissions, clearFilters, handleExport, model } = toolbar;
    const label = key => tTranslate(key, tOpts);
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const movable = table.getAllLeafColumns();
    const grouped = new Set(view.fields);
    const move = (index, delta) => {
        const order = movable.map(col => col.id);
        order.splice(index + delta, 0, ...order.splice(index, 1));
        table.setColumnOrder(order);
    };
    return <>
        {permissions.showColumnsOrder && !props.disableColumnSelector && <div style={{ position: 'relative' }}>
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
                <IconColumns3 size={16} aria-hidden="true" />{label('Columns')}
            </button>
            {open && <div className="df-grid-panel df-grid-popup" onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}
                style={{ position: 'fixed', insetInline: '5vw', top: '15vh', zIndex: 1800, background: 'var(--mantine-color-body, white)',
                    padding: 14, maxHeight: '70vh', overflow: 'auto' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                    <input type="search" aria-label={props.localeText.columnsPanelTextFieldLabel}
                        placeholder={props.localeText.columnsPanelTextFieldLabel} value={search} onChange={e => setSearch(e.target.value)} />
                    <button type="button" onClick={() => table.toggleAllColumnsVisible(true)}>{props.localeText.columnsPanelShowAllButton}</button>
                    <button type="button" onClick={() => table.toggleAllColumnsVisible(false)}>{props.localeText.columnsPanelHideAllButton}</button>
                    <button type="button" onClick={() => setOpen(false)}>{label('Close')}</button>
                </div>
                {movable.map((col, index) => String(col.columnDef.meta.headerName ?? col.id).toLowerCase().includes(search.toLowerCase()) &&
                    <div key={col.id} style={{ gap: 6, padding: 4, display: 'flex', whiteSpace: 'nowrap' }}>
                    <label style={{ flex: 1 }}><input type="checkbox" disabled={!col.getCanHide()} checked={col.getIsVisible()}
                        onChange={col.getToggleVisibilityHandler()} />{col.columnDef.meta.headerName ?? col.id}</label>
                    {!props.disableRowGrouping && col.columnDef.meta.groupable && <button type="button"
                        onClick={() => props.onRowGroupingModelChange(grouped.has(col.id)
                            ? view.fields.filter(field => field !== col.id) : [...view.fields, col.id])}>
                        {grouped.has(col.id) ? props.localeText.unGroupColumn(col.id) : props.localeText.groupColumn(col.id)}
                    </button>}
                    {!props.disableAggregation && col.columnDef.meta.aggregable !== false && !props.aggregationModel &&
                        <select aria-label={props.localeText.aggregationMenuItemHeader + ' ' + col.id}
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
                    <button type="button" aria-label={col.id + ' ←'} disabled={!index} onClick={() => move(index, -1)}>←</button>
                    <button type="button" aria-label={col.id + ' →'} disabled={index === movable.length - 1} onClick={() => move(index, 1)}>→</button>
                    {['left', 'right'].map(side => <button type="button" key={side} aria-pressed={col.getIsPinned() === side}
                        disabled={!col.getCanPin()} onClick={() => col.pin(col.getIsPinned() === side ? false : side)}>
                        {label(side === 'left' ? 'Pin to left' : 'Pin to right')}</button>)}
                </div>)}
            </div>}
        </div>}
        {permissions.filter && !props.disableColumnFilter && <>
            <button type="button" onClick={toggleFilters}>
                <IconFilter size={16} aria-hidden="true" />{label('Filters')}
            </button>
            <button type="button" onClick={() => { clearFilters(); view.firstPage(); }}>
                <IconFilterOff size={16} aria-hidden="true" />{label('Clear Filters')}
            </button>
        </>}
        {permissions.export && handleExport && <CustomExportButton
            showPivotExportBtn={!toolbar.localExport && model.pivotApi}
            exportFormats={toolbar.localExport ? csvOnly(model.exportFormats) : model.exportFormats ?? {}}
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
    const [model, setModel] = useState(filters);
    const choices = columns.filter(column => column.type !== 'actions' && column.filterable !== false);
    const build = (column, id, operator = toolbar.resolveFilterOperators(column)[0]?.value) =>
        ({ id, field: column.field, type: column.type, operator, value: operator === 'isAnyOf' ? [] : '' });
    const replace = (index, item) => setModel({ ...model, items: model.items.map((entry, i) => i === index ? item : entry) });
    const remove = index => setModel({ ...model, items: model.items.filter((_, i) => index !== i) });
    const apply = () => change({ ...model, items: model.items.filter(item => {
        const column = columns.find(col => col.field === item.field);
        if (!column) return true;
        const operator = toolbar.resolveFilterOperators(column).find(op => op.value === item.operator);
        return operator?.requiresFilterValue === false || (item.value != null && String(item.value).trim() !== '');
    }) });
    return <div className="df-grid-panel" style={{ flexShrink: 0, maxHeight: '35vh', overflow: 'auto', padding: 8 }}>
        {model.items.length > 1 && <select aria-label={locale.filterPanelOperator} value={model.logicOperator ?? 'and'}
            onChange={event => setModel({ ...model, logicOperator: event.target.value })}>
            <option value="and">{locale.filterPanelOperatorAnd}</option>
            <option value="or">{locale.filterPanelOperatorOr}</option>
        </select>}
        {model.items.map((item, index) => {
            const column = choices.find(col => col.field === item.field);
            return <div key={item.id ?? item.field} style={{ display: 'flex', gap: 6, padding: 4, flexWrap: 'wrap' }}>
                <select aria-label={locale.filterPanelColumns} value={item.field}
                    onChange={event => replace(index, build(choices[event.target.selectedIndex], item.id))}>
                    {choices.map(col => <option key={col.field} value={col.field}>{col.headerName ?? col.field}</option>)}
                </select>
                {column && <>
                    <select aria-label={locale.filterPanelOperator} value={item.operator}
                        onChange={event => replace(index, build(column, item.id, event.target.value))}>
                        {toolbar.resolveFilterOperators(column).map(op => <option key={op.value} value={op.value}>
                            {op.label ?? locale['filterOperator' + op.value[0].toUpperCase() + op.value.slice(1)] ?? op.value}
                        </option>)}
                    </select>
                    <div><HeaderFilter key={column.field + item.operator} index={index} column={column}
                        model={model} change={setModel} locale={locale} toolbar={toolbar} /></div>
                </>}
                <button className="df-grid-icon-btn" type="button" aria-label={locale.filterPanelDeleteIconLabel} onClick={() => remove(index)}>×</button>
            </div>;
        })}
        <button type="button" disabled={!choices.length} onClick={() => setModel({
            ...model, items: [...model.items, build(choices[0], crypto.randomUUID())]
        })}>{locale.filterPanelAddFilter}</button>
        <button className="df-grid-primary" type="button" onClick={apply}>{toolbar.tTranslate('Apply', toolbar.tOpts)}</button>
    </div>;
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
            value={pending ? text ?? '' : typed ? text : joined} onBlur={finish}
            onKeyDown={event => { if (event.key === 'Enter') finish(); }}
            onChange={event => {
                setText(event.target.value);
                apply(split(event.target.value));
            }} />;
    }
    return <input type={type === 'number' ? 'number' : 'search'} aria-label={headerName ?? field} style={{ width: '100%' }}
        value={Array.isArray(shown) ? shown.join(', ') : shown} onBlur={flush} onKeyDown={event => { if (event.key === 'Enter') flush(); }}
        onChange={event => apply(event.target.value)} />;
}
