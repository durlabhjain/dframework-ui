import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vite-plus/test';
import { StandaloneGrid } from '../grid';
import { columnBands, expandRows, groupRows } from '../src/lib/components/Grid/tableGroups';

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
