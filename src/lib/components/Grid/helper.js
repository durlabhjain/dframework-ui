import { IconGridDots as GridOn, IconCode as Code, IconWorld as Language, IconTable as TableChart, IconBraces as DataObjectIcon } from '@tabler/icons-react';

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
