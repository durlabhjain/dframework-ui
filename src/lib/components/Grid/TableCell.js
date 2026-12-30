import { useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { DatePicker, DateTimePicker } from '../../optional/CalendarField';
import { columnOptions, optionKey, optionLabel } from './tableLayout';

const pickers = { date: DatePicker, dateTime: DateTimePicker };
const actionColors = { primary: 'var(--mantine-primary-color-filled)', error: 'var(--mantine-color-error)',
    success: 'var(--mantine-color-green-filled)', warning: 'var(--mantine-color-yellow-filled)',
    info: 'var(--mantine-color-blue-filled)', inherit: 'inherit' };
const keepFocus = event => event.preventDefault();
// Numbers read against their last digit, so a number column right-aligns unless it says otherwise.
// GridBase sets this on its own column types; a bare grid is handed the columns as they are written.
export const columnAlign = definition => definition.align ?? (definition.type === 'number' ? 'right' : undefined);

// Save a picked date in the shape the row already uses: a Date, a date-only text, or a time with or without a zone.
function dateValue(next, previous, type) {
    if (!next) return null;
    if (previous instanceof Date) return next.toDate();
    if (type === 'date') return next.format('YYYY-MM-DD');
    return typeof previous === 'string' && /(Z|[+-]\d\d:?\d\d)$/.test(previous) ? next.toISOString() : next.format('YYYY-MM-DDTHH:mm:ss');
}

function editorKind(definition) {
    if (definition.renderEditCell) return 'custom';
    if (pickers[definition.type]) return 'date';
    if (definition.type === 'singleSelect' || definition.valueOptions) return 'select';
    return definition.type === 'boolean' || definition.type === 'number' ? definition.type : 'text';
}

function CellEditor({ params, definition, props, api, close }) {
    const toolbar = props.slotProps.toolbar;
    const label = key => toolbar.tTranslate(key, toolbar.tOpts);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const { type } = definition;
    const kind = editorKind(definition);
    const name = definition.headerName || params.field;
    const [draft, setDraft] = useState(() => kind === 'date' ? (params.value ? dayjs(params.value) : null)
        : kind === 'boolean' ? Boolean(params.value) : kind === 'custom' || kind === 'select' ? params.value : params.value ?? '');
    // Handlers that fire in the same tick as a change (blur, Enter, a custom editor's stop) read the newest value here.
    const edit = useRef({ value: draft, dirty: false, closed: false });
    const editor = useRef(null);
    useEffect(() => { editor.current.querySelector('input,select,textarea')?.focus(); }, []);
    const change = value => {
        edit.current = { ...edit.current, value, dirty: true };
        setDraft(value);
    };
    const cancel = () => {
        edit.current.closed = true;
        close();
    };
    const save = async () => {
        if (busy || edit.current.closed) return;
        // Half-typed numbers ("-", "1e") read as empty: ask for a number instead of saving a blank.
        const unreadable = [...editor.current.querySelectorAll('input')].find(input => input.validity.badInput);
        if (unreadable) {
            unreadable.reportValidity();
            return;
        }
        const field = params.field;
        const edited = edit.current.value;
        setBusy(true);
        try {
            let value = kind === 'date' ? dateValue(edited, params.value, type)
                : kind === 'number' ? (edited === '' || edited == null ? null : Number(edited)) : edited;
            if (definition.valueParser) value = definition.valueParser(value, params.row, definition, props.apiRef);
            const checked = await definition.preProcessEditCellProps?.({ id: params.id, row: params.row,
                props: { value }, hasChanged: value !== params.value });
            if (checked?.error) {
                setBusy(false);
                setError(typeof checked.error === 'string' ? checked.error : label('Invalid value'));
                return;
            }
            if (checked && 'value' in checked) value = checked.value;
            const next = definition.valueSetter ? definition.valueSetter(value, params.row, definition, props.apiRef)
                : { ...params.row, [field]: value };
            const saved = await props.processRowUpdate?.(next, params.row, { rowId: params.id });
            api.updateRows([saved ?? next]);
            cancel();
        } catch (failure) {
            setBusy(false);
            setError(failure.message);
            props.onProcessRowUpdateError?.(failure);
        }
    };
    const options = kind === 'select' ? columnOptions(definition, { row: params.row, id: params.id }) : [];
    const selected = options.findIndex(item => String(optionKey(item)) === String(draft));
    const common = { 'aria-label': name, disabled: busy, style: { width: '65%' } };
    const Picker = pickers[type];
    // A custom editor gets the two api calls it needs to report a value and to end the edit.
    // oxlint-disable-next-line react/refs -- These run from the editor's events, never during render.
    const editorApi = kind === 'custom' ? Object.assign(Object.create(api), {
        setEditCellValue: async ({ value }) => { change(value); return true; },
        stopCellEditMode: ({ ignoreModifications } = {}) => ignoreModifications ? cancel() : save()
    }) : api;
    return <div ref={editor}
        onKeyDown={event => {
            event.stopPropagation();
            if (busy) return;
            if (event.key === 'Escape') cancel();
            else if (event.key === 'Enter' && !event.defaultPrevented && !event.target.closest('button,textarea')) {
                event.preventDefault();
                save();
            }
        }}
        onBlur={event => {
            const next = event.relatedTarget;
            if (busy || event.currentTarget.contains(next) || next?.closest?.('[data-portal],[data-mantine-shared-portal-node]')) return;
            // A calendar or a custom editor may open outside the cell, and some browsers do not focus what is clicked there.
            if (!next && (kind === 'date' || kind === 'custom')) return;
            if (edit.current.dirty) save();
            else cancel();
        }}>
        {kind === 'custom' ? definition.renderEditCell({ ...params, value: draft, error: Boolean(error), disabled: busy, hasFocus: true, api: editorApi })
            : kind === 'date' ? <Picker aria-label={name} disabled={busy} value={draft} format={toolbar.dateFormats?.[type]} onChange={change} />
            // Options are picked by position, so the saved value keeps the option's own type.
            : kind === 'select' ? <select {...common} value={selected} onChange={event => change(optionKey(options[event.target.value]))}>
                {selected < 0 && <option value={-1} />}
                {options.map((item, index) => <option key={String(optionKey(item))} value={index}>{optionLabel(item)}</option>)}
            </select>
            : kind === 'boolean' ? <input {...common} type="checkbox" checked={draft} onChange={event => change(event.target.checked)} />
            : <input {...common} type={kind === 'number' ? 'number' : 'text'} step={kind === 'number' ? 'any' : undefined}
                value={draft} onChange={event => change(event.target.value)} />}
        <button type="button" onClick={save} disabled={busy} aria-label={label('Save')} onMouseDown={keepFocus}>✓</button>
        <button type="button" disabled={busy} onClick={cancel} aria-label={label('Cancel')} onMouseDown={keepFocus}>×</button>
        {error && <span role="alert">{error}</span>}
    </div>;
}

export function DataCell({ column, record, props, style, api }) {
    const { apiRef, onCellClick, onCellDoubleClick } = props;
    const [editing, setEditing] = useState(false);
    const definition = column.columnDef.meta;
    const { field, valueFormatter, renderCell, getActions } = definition;
    const value = record.getValue(field);
    // As in the filters and the editor, a value with options shows the label of its option.
    const options = valueFormatter || !definition.valueOptions ? [] : columnOptions(definition, { row: record.original });
    const option = options.length && value != null
        ? options.find(item => String(optionKey(item)) === String(value)) : undefined;
    // A lookup column holds ids, not text, so an id that names no option reads blank - including
    // when the whole list is empty, where the cell used to show the bare id (0 for "nothing chosen").
    const formattedValue = valueFormatter ? valueFormatter(value, record.original, definition, apiRef)
        : option !== undefined ? optionLabel(option) : definition.valueOptions ? '' : value;
    const params = { id: props.getRowId(record.original), field, value, formattedValue, row: record.original,
        colDef: definition, api, rowNode: { type: 'leaf' }, tabIndex: 0, hasFocus: false };
    const details = { api };
    const toolbar = props.slotProps.toolbar;
    const editable = definition.editable && !toolbar.isReadOnly && toolbar.canEdit && params.row.canEdit !== false &&
        props.isCellEditable?.(params) !== false;
    const activate = event => {
        if (editable) setEditing(true);
        else onCellDoubleClick?.(params, event, details);
    };
    if (editing && editable) return <td data-field={field} style={style}><CellEditor params={params} definition={definition}
        api={api} props={props} close={() => setEditing(false)} /></td>;
    if (definition.type === 'selection') return <td style={style}><input type="checkbox" aria-label={String(params.id)}
        checked={props.rowSelectionModel.ids.has(params.id)} disabled={props.isRowSelectable?.(params) === false}
        onChange={event => {
            const ids = new Set(props.rowSelectionModel.ids);
            if (event.target.checked) ids.add(params.id);
            else ids.delete(params.id);
            props.onRowSelectionModelChange({ type: 'include', ids });
        }} /></td>;
    const actions = getActions?.(params);
    const className = typeof definition.cellClassName === 'function' ? definition.cellClassName(params) : definition.cellClassName;
    // Action icons are not text: an action column is sized per icon, so the text truncation the other
    // cells use would spend its width on an ellipsis and clip the icon it belongs to.
    const cellStyle = { ...style, textAlign: columnAlign(definition) ?? style.textAlign,
        ...(actions ? { textOverflow: 'clip', paddingInline: 'calc(var(--mantine-spacing-xs) * .5)' } : null) };
    return <td tabIndex={-1} data-editable={editable || undefined} className={className} style={cellStyle} data-field={field}
        onKeyDown={event => {
            if (event.target !== event.currentTarget) return;
            if (event.key === 'Enter') {
                event.preventDefault();
                event.currentTarget.click();
            }
            if (event.key === 'F2') activate(event);
        }}
        onClick={event => onCellClick?.(params, event, details)}
        onDoubleClick={activate}>
        {actions ? actions.map(item => {
            const action = item.props ?? item;
            return <button key={item.key} type="button" style={{ border: 0, padding: 0, background: 'transparent',
                display: 'inline-flex', alignItems: 'center', verticalAlign: 'middle', marginInline: 4,
                cursor: action.disabled ? 'default' : 'pointer',
                color: action.disabled ? 'var(--mantine-color-dimmed)' : actionColors[action.color] }}
            data-action={action['data-action']} aria-label={action.label} disabled={action.disabled}
            onClick={action.onClick}>{action.icon ?? action.label}</button>;
        })
            : renderCell ? renderCell(params) : formattedValue == null ? '' : String(formattedValue)}
    </td>;
}
