import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vite-plus/test';
import { StandaloneGrid } from '../grid';
import { columnBands, expandRows, groupRows } from '../src/lib/components/Grid/tableGroups';
import { buildXlsx } from '../src/lib/components/Grid/xlsx';

afterEach(cleanup);

it('normalizes numeric input before applying equality and restores all rows on clear', async () => {
    render(<StandaloneGrid rows={rows} columns={columns} headerFilters filterDebounceMs={0} />);
    const input = screen.getByRole('spinbutton', { name: 'Units' });
    fireEvent.change(input, { target: { value: '4' } });
    await waitFor(() => expect(screen.queryByText('Apple')).toBeNull());
    expect(screen.getByText('Pear')).toBeTruthy();
    fireEvent.change(input, { target: { value: '' } });
    await screen.findByText('Apple');
});

const rows = [{ id: 0, product: 'Apple', units: 3 }, { id: 1, product: 'Pear', units: 4 }];
const columns = [{ field: 'product', headerName: 'Product' }, { field: 'units', headerName: 'Units', type: 'number', editable: true }];

it('updates the controlled selection with numeric IDs and excludes blocked rows', () => {
    const changed = vi.fn();
    render(<StandaloneGrid checkboxSelection rows={rows} columns={columns}
        isRowSelectable={params => params.id === 0} onRowSelectionModelChange={changed} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select All' }));
    expect(changed).toHaveBeenCalledWith({ type: 'include', ids: new Set([0]) });
    expect(screen.getByRole('checkbox', { name: '1' }).disabled).toBe(true);
});

it('supports patching a replenishment row and cancelling an edit without modifying the source', () => {
    const apiRef = { current: null };
    render(<StandaloneGrid rows={rows} columns={columns} apiRef={apiRef} />);
    act(() => apiRef.current.updateRows([{ id: 0, units: 14 }]));
    expect(apiRef.current.getRow(0)).toEqual({ ...rows[0], units: 14 });
    fireEvent.doubleClick(screen.getByText('14'));
    const input = screen.getByLabelText('Units', { selector: 'input' });
    fireEvent.change(input, { target: { value: '50' } });
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.getByText('14')).toBeTruthy();
    expect(rows[0].units).toBe(3);
});

it('keeps rejected changes out of the grid and supports retry', async () => {
    const apiRef = { current: null };
    const save = vi.fn().mockRejectedValueOnce(new Error('Rejected')).mockImplementationOnce(async next => next);
    render(<StandaloneGrid rows={rows} columns={columns} apiRef={apiRef} processRowUpdate={save} />);
    fireEvent.doubleClick(screen.getByText('3'));
    fireEvent.change(screen.getByLabelText('Units', { selector: 'input' }), { target: { value: '12' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(apiRef.current.getRow(0).units).toBe(3);
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(apiRef.current.getRow(0).units).toBe(12));
});

it('aggregates numeric leaves under tree paths, preserves zero and splits nonadjacent column bands', () => {
    const data = [...rows, { id: 2, product: 'Banana', units: 0 }].map(row =>
        ({ original: row, getValue: field => row[field] }));
    const roots = groupRows(data, { fields: [], treePath: row => ['Fruit', row.product],
        columns, model: { units: 'sum' } });
    expect(roots[0].summary.units).toBe(7);
    expect(roots[0].count).toBe(3);
    expect(expandRows(roots, {}, -1)).toHaveLength(4);
    const bands = columnBands([{ groupId: 'Prices', children: [{ field: 'a' }, { field: 'c' }] }],
        ['a', 'b', 'c'].map(id => ({ id })));
    expect(bands[0].map(item => item.span)).toEqual([1, 1, 1]);
});

it('renders action icons without the text truncation the other cells use', () => {
    const { container } = render(<StandaloneGrid rows={rows} columns={[...columns,
        { field: 'rowActions', type: 'actions', headerName: 'Actions', width: 50,
            getActions: () => [{ key: 'edit', label: 'Edit', icon: <span>E</span> }] }]} />);
    const cell = container.querySelector('td[data-field="rowActions"]');
    expect(cell.style.textOverflow).toBe('clip');
    expect(cell.querySelector('button').style.padding).toBe('0px');
});

const units = container => [...container.querySelectorAll('tbody td[data-field="units"]')].map(cell => cell.textContent);

it('sorts number columns by value when the numbers arrive as text', () => {
    const { container } = render(<StandaloneGrid columns={columns} initialState={{ sorting: { sortModel: [{ field: 'units', sort: 'asc' }] } }}
        rows={['1.9', '-5', null, '1.10', '-10'].map((value, id) => ({ id, product: 'P' + id, units: value }))} />);
    expect(units(container)).toEqual(['', '-10', '-5', '1.10', '1.9']);
});

it('selects every filtered row across the pages of a client-paged grid', () => {
    const changed = vi.fn();
    const many = Array.from({ length: 12 }, (_, id) => ({ id, product: 'P' + id, units: id }));
    render(<StandaloneGrid checkboxSelection pagination rows={many} columns={columns} onRowSelectionModelChange={changed}
        initialState={{ pagination: { paginationModel: { page: 0, pageSize: 5 } } }}
        filterModel={{ items: [{ field: 'units', operator: '>', value: 1 }] }} onFilterModelChange={() => { }} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select All' }));
    expect([...changed.mock.calls[0][0].ids]).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
});

it('steps back to the last page when a server grid shrinks, once loading has finished', () => {
    const changed = vi.fn();
    const grid = extra => <StandaloneGrid pagination paginationMode="server" columns={columns} onPaginationModelChange={changed}
        paginationModel={{ page: 2, pageSize: 50 }} rows={[]} {...extra} />;
    const { rerender } = render(grid({ rowCount: 0, loading: true }));
    rerender(grid({ rowCount: 100, loading: true }));
    expect(changed).not.toHaveBeenCalled();
    rerender(grid({ rowCount: 100, loading: false }));
    expect(changed).toHaveBeenCalledWith({ page: 1, pageSize: 50 });
});

it('writes numbers shown with thousands separators to Excel as numbers', () => {
    const shown = value => new Intl.NumberFormat().format(value);
    const bytes = buildXlsx({ rows: [{ units: 1234567.5 }, { units: 42 }], columns: [{ field: 'units', valueFormatter: shown },
        { field: 'price', valueGetter: (_value, row) => row.units, valueFormatter: value => '$' + shown(value) }] });
    const sheet = new TextDecoder().decode(bytes);
    expect(sheet).toContain('<v>1234567.5</v>');
    expect(sheet).toContain('<v>42</v>');
    expect(sheet).toContain('>$42</t>');
});
