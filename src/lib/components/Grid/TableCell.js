import { useEffect, useRef, useState } from 'react';

function CellEditor({ params, definition, props, api, close }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const type = definition.type;
    const input = useRef(null);
    useEffect(() => { input.current?.focus(); }, []);
    const save = async event => {
        event.preventDefault();
        if (busy) return;
        const field = params.field;
        setBusy(true);
        try {
            const control = input.current;
            let value = type === 'boolean' ? control.checked : control.value;
            if (type === 'number') value = value === '' ? null : Number(value);
            if (definition.valueParser) value = definition.valueParser(value, params.row, definition, props.apiRef);
            const next = definition.valueSetter ? definition.valueSetter(value, params.row, definition, props.apiRef)
                : { ...params.row, [field]: value };
            const saved = await props.processRowUpdate?.(next, params.row, { rowId: params.id });
            api.updateRows([saved ?? next]);
            close();
        } catch (failure) {
            setBusy(false);
            setError(failure.message);
            props.onProcessRowUpdateError?.(failure);
        }
    };
    return <form onSubmit={save} onKeyDown={event => {
        event.stopPropagation();
        if (event.key === 'Escape' && !busy) close();
    }}>
        <input ref={input} aria-label={definition.headerName || params.field} style={{ width: '65%' }}
            type={type === 'boolean' ? 'checkbox' : type === 'number' ? 'number' : 'text'}
            step={type === 'number' ? 'any' : undefined} disabled={busy}
            defaultValue={type !== 'boolean' ? params.value ?? '' : undefined}
            defaultChecked={type === 'boolean' ? Boolean(params.value) : undefined} />
        <button type="submit" disabled={busy} aria-label={props.slotProps.toolbar.tTranslate('Save', props.slotProps.toolbar.tOpts)}>✓</button>
        <button type="button" disabled={busy} onClick={close} aria-label={props.slotProps.toolbar.tTranslate('Cancel', props.slotProps.toolbar.tOpts)}>×</button>
        {error && <span role="alert">{error}</span>}
    </form>;
}

export function DataCell({ column, record, props, style, api }) {
    const { apiRef, onCellClick, onCellDoubleClick } = props;
    const [editing, setEditing] = useState(false);
    const definition = column.columnDef.meta;
    const { field, valueFormatter, renderCell, getActions } = definition;
    const value = record.getValue(field);
    const formattedValue = valueFormatter ? valueFormatter(value, record.original, definition, apiRef) : value;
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
    return <td tabIndex={-1} data-editable={editable || undefined} className={className} style={{ ...style, textAlign: definition.align ?? style.textAlign }} data-field={field}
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
            return <button key={item.key} type="button" style={{ border: 0, background: 'transparent', cursor: action.disabled ? 'default' : 'pointer' }}
            data-action={action['data-action']} aria-label={action.label} disabled={action.disabled}
            onClick={action.onClick}>{action.icon ?? action.label}</button>;
        })
            : renderCell ? renderCell(params) : formattedValue == null ? '' : String(formattedValue)}
    </td>;
}
