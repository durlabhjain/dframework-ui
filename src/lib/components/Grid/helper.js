import { IconGridDots as GridOn, IconCode as Code, IconWorld as Language, IconTable as TableChart, IconBraces as DataObjectIcon } from '@tabler/icons-react';
import { cellValue, displayValue } from './tableLayout';

// Helper to convert default sort string to array
export const convertDefaultSort = (defaultSort, constants, sortRegex) => {
    if (typeof defaultSort !== constants.string) return [];
    return defaultSort.split(',').flatMap(sortField => {
        sortRegex.lastIndex = 0;
        const sortInfo = sortRegex.exec(sortField);
        if (!sortInfo) return [];
        const [, field, direction = 'ASC'] = sortInfo;
        return [{ field: field.trim(), sort: direction.trim().toLowerCase() }];
    });
};

// Export menu item component (internal use only — used by CustomExportButton below)
const ExportMenuItem = ({ tTranslate, tOpts, handleExport, contentType, type, isPivotExport = false, exportKey, icon }) => (
    <li role="none"><button type="button" role="menuitem" className="df-grid-export"
        onClick={handleExport}
        data-type={type}
        data-content-type={contentType}
        data-is-pivot-export={isPivotExport}
        data-export-key={exportKey}
    >
        {icon}
        {tTranslate(type, tOpts)}
    </button></li>
);

// Custom export button component
export const CustomExportButton = ({ exportFormats, customExportOptions, renderMenu, ...props }) => {
    const exportItems = [
        exportFormats.csv !== false && <ExportMenuItem key="csv" {...props} icon={<GridOn size={16} />} type="CSV" contentType="text/csv" exportKey="csvExport" />,
        exportFormats.excel !== false && <ExportMenuItem key="excel" {...props} icon={<TableChart size={16} />} type="Excel" contentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" exportKey="excelExport" />,
        props.showPivotExportBtn && <ExportMenuItem key="pivot" {...props} icon={<TableChart size={16} />} type="Excel With Pivot" contentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" isPivotExport={true} exportKey="pivotExport" />,
        exportFormats.xml !== false && <ExportMenuItem key="xml" {...props} icon={<Code size={16} />} type="XML" contentType="text/xml" exportKey="xmlExport" />,
        exportFormats.html !== false && <ExportMenuItem key="html" {...props} icon={<Language size={16} />} type="HTML" contentType="text/html" exportKey="htmlExport" />,
        exportFormats.json !== false && <ExportMenuItem key="json" {...props} icon={<DataObjectIcon size={16} />} type="JSON" contentType="application/json" exportKey="jsonExport" />,
        Array.isArray(customExportOptions) && customExportOptions.map((item) => (
            <ExportMenuItem
                key={item.key || item.label || item.contentType}
                {...props}
                icon={item.icon || <TableChart size={16} />}
                type={item.label || 'Excel'}
                exportKey={item.key}
                contentType={item.contentType || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}
                handleExport={item.handleExport || props.handleExport}
            />
        ))
    ].flat().filter(Boolean);

    if (exportItems.length === 0) return null;
    return renderMenu(exportItems);
};

// A formatted number: digits with any language's separators, an exponent or a percent sign.
const signedNumberText = /^[+-]\d[\d.,\s'’]*(?:e[+-]?\d+)?\s?%?$/i;
const csvCell = (value, source) => {
    const raw = value == null ? '' : String(value);
    const signedNumber = typeof source === 'number' && signedNumberText.test(raw);
    const text = !signedNumber && /^[=+\-@\t\r\n]/.test(raw) ? `'${raw}` : raw;
    return /[",\r\n]|^\s|\s$/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

// CSV of the given rows as the grid shows them: column titles, formatted values and option labels.
// Starts with a byte order mark so spreadsheets read it as UTF-8. Text a spreadsheet would run as a
// formula gets a leading apostrophe; numbers and dates are left alone.
export const buildCsv = ({ columns, rows, apiRef }) => {
    const lines = [columns.map(column => csvCell(column.headerName ?? column.field))];
    for (const row of rows) {
        lines.push(columns.map(column => {
            const value = cellValue(column, row, apiRef);
            const shown = displayValue(column, value, row, apiRef);
            return csvCell(shown, value);
        }));
    }
    return '\uFEFF' + lines.map(line => line.join(',')).join('\r\n');
};

export const downloadText = (fileName, text, type = 'text/csv;charset=utf-8') => {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // The download reads the URL after the click returns.
    setTimeout(() => URL.revokeObjectURL(url), 100);
};

// Get default operator based on column type
export const getDefaultOperator = (type, customOperator) => {
    if (customOperator) return customOperator;
    switch (type) {
        case 'string':
            return 'startsWith';
        case 'number':
            return '=';
        case 'date':
        case 'dateTime':
            return 'is';
        case 'boolean':
            return 'is';
        case 'select':
        case 'lookup':
            return 'isAnyOf';
        default:
            return 'startsWith';
    }
};

// Shallow props comparison
export const areEqual = (prevProps = {}, nextProps = {}) => {
    let equal = true;
    for (const o in prevProps) {
        if (prevProps[o] !== nextProps[o]) {
            equal = false;
        }
    }
    for (const o in nextProps) {
        if (!(o in prevProps)) {
            equal = false;
        }
    }
    return equal;
};

/**
 * Height for a split panel being dragged, clamped so neither side can be dragged out of existence.
 * `delta` is the pixels the handle has moved since the drag started - negative is upwards, which
 * grows the panel, so it subtracts.
 *
 * The parent's floor wins when the container is too short to honour both: the panel gets squeezed to
 * its own minimum rather than the clamp inverting and jumping the handle.
 */
export const clampSplitHeight = ({ startHeight, delta, containerHeight, minPanelHeight, minSiblingHeight }) => {
    const maxHeight = Math.max(containerHeight - minSiblingHeight, minPanelHeight);
    return Math.min(Math.max(startHeight - delta, minPanelHeight), maxHeight);
};
