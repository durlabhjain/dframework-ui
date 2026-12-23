// Build summaries from the filtered rows, before paging. Never average server summaries again.
export function aggregateValues(records, model, functions, columns) {
    const result = {};
    const byField = columns instanceof Map ? columns : new Map(columns.map(column => [column.field, column]));
    for (const [field, name] of Object.entries(model)) {
        const column = byField.get(field);
        if (!column) continue;
        const fn = functions?.[name];
        const values = records.map(record => fn?.getCellValue
            ? fn.getCellValue({ row: record.original, field, value: record.getValue(field) })
            : record.getValue(field));
        if (fn?.apply) {
            result[field] = fn.apply({ values, field, column, groupId: null });
            continue;
        }
        if (name === 'size') {
            result[field] = values.length;
            continue;
        }
        const numbers = values.filter(value => value != null && value !== '').map(Number).filter(Number.isFinite);
        if (!numbers.length) continue;
        if (name === 'min' || name === 'max') result[field] = numbers.reduce((a, b) => Math[name](a, b));
        if (name === 'sum' || name === 'avg') {
            const sum = numbers.reduce((a, b) => a + b, 0);
            result[field] = name === 'avg' ? sum / numbers.length : sum;
        }
    }
    return result;
}

// Equal dates and equal objects are one group: bucket on a primitive, never on object identity.
const groupKey = value => value instanceof Date ? value.getTime() : typeof value === 'object' ? JSON.stringify(value) : value;

function localGroups(records, options, path = []) {
    const field = options.fields[path.length];
    if (!field && !options.treePath) return records;
    const buckets = new Map();
    const ordered = [];
    for (const record of records) {
        const hierarchy = options.treePath?.(record.original);
        const value = hierarchy ? (path.length < hierarchy.length - 1 ? hierarchy[path.length] : null) : record.getValue(field);
        if (value == null) {
            ordered.push(record);
            continue;
        }
        const key = groupKey(value);
        if (!buckets.has(key)) {
            const group = { field, key, value, members: [] };
            buckets.set(key, group);
            ordered.push(group);
        }
        buckets.get(key).members.push(record);
    }
    return ordered.map(entry => {
        if (!entry.members) return entry;
        const { key, value, members } = entry;
        const next = [...path, [field, key]];
        return { id: JSON.stringify(next), group: true, depth: path.length, value, field,
            count: members.length, summary: aggregateValues(members, options.model, options.functions, options.columns),
            children: localGroups(members, options, next) };
    });
}

function serverGroups(records, field) {
    const groups = new Map();
    const roots = [];
    for (const record of records) {
        const row = record.original;
        const value = row[field];
        if (value == null) {
            roots.push(record);
            continue;
        }
        if (!groups.has(value)) {
            const group = { id: '__group__' + value, group: true, depth: 0, field, value, children: [] };
            groups.set(value, group);
            roots.push(group);
        }
        const group = groups.get(value);
        if (row.__isGroupRow) {
            group.summary = row;
            group.count = row.childrenCount;
        } else group.children.push(record);
    }
    return roots;
}

export function groupRows(records, options) {
    if (!options.fields.length && !options.treePath) return records;
    if (options.serverField) return serverGroups(records, options.serverField);
    const columns = new Map(options.columns.map(column => [column.field, column]));
    return localGroups(records, { ...options, columns });
}

export function isGroupExpanded(row, expansion, defaultDepth = 0) {
    return expansion[row.id] ?? (defaultDepth === -1 || row.depth < defaultDepth);
}

export function expandRows(roots, expansion, defaultDepth = 0) {
    const rows = [];
    for (const row of roots) {
        if (!row.group) {
            rows.push(row);
            continue;
        }
        const expanded = isGroupExpanded(row, expansion, defaultDepth);
        rows.push({ ...row, expanded });
        if (expanded) rows.push(...expandRows(row.children, expansion, defaultDepth));
    }
    return rows;
}

// A reordered or hidden column may split a band. Only span consecutive visible siblings.
export function columnBands(groups, columns) {
    const paths = new Map();
    function visit(nodes, path) {
        for (const node of nodes) {
            if (node.children) visit(node.children, [...path, node]);
            else paths.set(node.field, path);
        }
    }
    visit(groups ?? [], []);
    const depth = Math.max(0, ...[...paths.values()].map(path => path.length));
    return Array.from({ length: depth }, (_, level) => {
        const bands = [];
        for (const column of columns) {
            const node = paths.get(column.id)?.[level];
            const last = bands.at(-1);
            if (last && last.node === node) last.span++;
            else bands.push({ node, key: column.id, span: 1 });
        }
        return bands;
    });
}
