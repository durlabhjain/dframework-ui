export function exportRows(table, props) {
    const fields = [...table.getLeftVisibleLeafColumns(), ...table.getCenterVisibleLeafColumns(), ...table.getRightVisibleLeafColumns()]
        .map(column => column.columnDef.meta)
        .filter(column => !column.disableExport && column.exportable !== false && !['actions', 'selection'].includes(column.type));
    const selected = props.rowSelectionModel.ids;
    const rows = table.getPrePaginationRowModel().rows.filter(row => !row.original.__isGroupRow &&
        (!selected.size || selected.has(props.getRowId(row.original))));
    return [fields.map(column => column.headerName || column.field), ...rows.map(row => fields.map(column => {
        const value = row.getValue(column.field);
        const formatted = column.valueFormatter ? column.valueFormatter(value, row.original, column, props.apiRef) : value;
        if (formatted == null) return '';
        return typeof formatted === 'number' || typeof formatted === 'boolean' ? formatted : String(formatted);
    }))];
}

export function csvText(rows) {
    return rows.map(row => row.map(value => {
        const text = typeof value === 'string' && /^(?:\s*[=+@-]|[\r\n\t])/.test(value) ? "'" + value : String(value);
        return '"' + text.replaceAll('"', '""') + '"';
    }).join(',')).join('\r\n');
}

export async function downloadRows(table, props, excel) {
    const rows = exportRows(table, props);
    if (!rows[0].length) return;
    const { model } = props.slotProps.toolbar;
    const link = document.createElement('a');
    link.download = (model.overrideFileName || model.title || 'export') + (excel ? '.xlsx' : '.csv');
    let blob;
    if (excel) {
        const { default: Excel } = await import('exceljs');
        const book = new Excel.Workbook();
        book.addWorksheet().addRows(rows);
        blob = new Blob([await book.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    } else {
        blob = new Blob(['\ufeff', csvText(rows)], { type: 'text/csv;charset=utf-8' });
    }
    const url = URL.createObjectURL(blob);
    try {
        link.href = url;
        link.click();
    } finally {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
}
