import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vite-plus/test';
import TanStackGrid, { StandaloneGrid } from '../src/lib/components/Grid/TanStackGrid';
import { groupRows } from '../src/lib/components/Grid/tableGroups';
import { splitFilterValues } from '../src/lib/components/Grid/gridOperators';

afterEach(cleanup);

const rows = [{ id: 0, product: 'Apple', units: 3, status: 1 }, { id: 1, product: 'Pear', units: 4, status: 2 },
    { id: 2, product: 'Fig', units: 5, status: 1 }];
const statuses = [{ value: 1, label: 'Open' }, { value: 2, label: 'Closed' }];
const columns = [{ field: 'product', headerName: 'Product', width: 180 }, { field: 'units', headerName: 'Units', type: 'number', width: 90 },
    { field: 'status', headerName: 'Status', type: 'singleSelect', valueOptions: statuses, editable: true, width: 120 }];
const widths = container => [...container.querySelectorAll('colgroup col:not([data-grid-filler])')].map(col => col.style.width);

it('renders bare, without the toolbar contract', () => {
    render(<TanStackGrid rows={rows} columns={columns} />);
    expect(screen.getByText('Apple')).toBeTruthy();
});

it('right-aligns a number column of its own accord, header and cells together', () => {
    // GridBase gives its column types an alignment; a bare grid is handed the columns as written,
    // and a number read from its left edge does not line up with the one above it.
    const { container } = render(<StandaloneGrid rows={rows} columns={columns} />);
    expect(container.querySelector('tbody td[data-field="units"]').style.textAlign).toBe('right');
    expect(container.querySelector('th[data-field="units"]').dataset.align).toBe('right');
    expect(container.querySelector('tbody td[data-field="product"]').style.textAlign).toBe('start');
});

it('states every column width in a colgroup, so a band row cannot even them out', () => {
    const { container } = render(<StandaloneGrid rows={rows} columns={columns} checkboxSelection
        columnGroupingModel={[{ groupId: 'Stock', children: [{ field: 'units' }, { field: 'status' }] }]} />);
    expect(screen.getByText('Stock').colSpan).toBe(2);
    expect(widths(container)).toEqual(['44px', '180px', '90px', '120px']);
});

it('drops the detail toggle column entirely, so no column takes its neighbour width', () => {
    const panel = { getDetailPanelContent: () => 'Detail', detailPanelExpandedRowIds: new Set(),
        onDetailPanelExpandedRowIdsChange: () => { }, localeText: { detailPanelToggle: 'Toggle' } };
    const shown = render(<StandaloneGrid rows={rows} columns={columns} {...panel} />);
    expect(widths(shown.container)).toEqual(['48px', '180px', '90px', '120px']);
    cleanup();
    // Hidden, the <col> must go too: left behind it shifts every width by one column.
    const hidden = render(<StandaloneGrid rows={rows} columns={columns} {...panel} hideDetailPanelToggle />);
    expect(widths(hidden.container)).toEqual(['180px', '90px', '120px']);
    expect(hidden.container.querySelector('[data-field="__detail_panel_toggle__"]')).toBe(null);
    const header = [...hidden.container.querySelectorAll('thead tr:last-child th:not([data-grid-filler])')];
    expect(header.map(cell => cell.dataset.field)).toEqual(['product', 'units', 'status']);
});

it('shows option labels and edits them in a select that saves the option value in its own type', async () => {
    const save = vi.fn(async next => next);
    render(<StandaloneGrid rows={rows} columns={columns} processRowUpdate={save} />);
    fireEvent.doubleClick(screen.getAllByText('Open')[0]);
    const select = screen.getByRole('combobox', { name: 'Status' });
    expect([...select.options].map(option => option.textContent)).toEqual(['Open', 'Closed']);
    fireEvent.change(select, { target: { value: '1' } });
    fireEvent.blur(select);
    await waitFor(() => expect(save).toHaveBeenCalledWith({ ...rows[0], status: 2 }, rows[0], { rowId: 0 }));
    await waitFor(() => expect(screen.queryByRole('combobox', { name: 'Status' })).toBeNull());
    expect(screen.getAllByText('Closed')).toHaveLength(2);
});

it('closes an untouched editor on blur without saving', () => {
    const save = vi.fn();
    render(<StandaloneGrid rows={rows} columns={columns} processRowUpdate={save} />);
    fireEvent.doubleClick(screen.getAllByText('Open')[0]);
    fireEvent.blur(screen.getByRole('combobox', { name: 'Status' }));
    expect(screen.queryByRole('combobox', { name: 'Status' })).toBeNull();
    expect(save).not.toHaveBeenCalled();
});

it('honours renderEditCell and blocks a value that preProcessEditCellProps rejects', async () => {
    const save = vi.fn(async next => next);
    const custom = [{ field: 'product', headerName: 'Product', editable: true,
        preProcessEditCellProps: ({ props }) => ({ ...props, error: props.value ? false : 'Required' }),
        renderEditCell: ({ id, field, value, api }) => <input aria-label="Custom product" value={value}
            onChange={event => api.setEditCellValue({ id, field, value: event.target.value })} /> }];
    render(<StandaloneGrid rows={rows} columns={custom} processRowUpdate={save} />);
    fireEvent.doubleClick(screen.getByText('Apple'));
    const input = screen.getByLabelText('Custom product');
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect((await screen.findByRole('alert')).textContent).toBe('Required');
    expect(save).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: 'Plum' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => expect(save).toHaveBeenCalledWith({ ...rows[0], product: 'Plum' }, rows[0], { rowId: 0 }));
    expect(await screen.findByText('Plum')).toBeTruthy();
});

it('edits a date in the calendar field and keeps the row format', async () => {
    const save = vi.fn(async next => next);
    const dated = [{ id: 0, due: '2026-12-20' }];
    render(<StandaloneGrid rows={dated} columns={[{ field: 'due', headerName: 'Due', type: 'date', editable: true }]} processRowUpdate={save} />);
    fireEvent.doubleClick(screen.getByText('2026-12-20'));
    const input = screen.getByLabelText('Due', { selector: 'input' });
    fireEvent.change(input, { target: { value: 'December 24, 2026' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(save).toHaveBeenCalledWith({ id: 0, due: '2026-12-24' }, dated[0], { rowId: 0 }));
});

it('debounces a custom filter input like the plain one', async () => {
    const changed = vi.fn();
    const Input = ({ item, applyValue }) => <input aria-label="Custom filter" value={item.value ?? ''}
        onChange={event => applyValue({ ...item, value: event.target.value })} />;
    const operators = [{ value: 'contains', InputComponent: Input,
        getApplyFilterFn: item => item.value ? value => String(value).toLowerCase().includes(item.value) : null }];
    render(<StandaloneGrid rows={rows} headerFilters filterDebounceMs={40} onFilterModelChange={changed}
        columns={[{ field: 'product', headerName: 'Product', filterOperators: operators }]} />);
    const input = screen.getByLabelText('Custom filter');
    for (const value of ['p', 'pe', 'pea']) fireEvent.change(input, { target: { value } });
    expect(input.value).toBe('pea');
    expect(changed).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByText('Apple')).toBeNull());
    expect(changed).toHaveBeenCalledTimes(1);
    expect(changed.mock.calls[0][0].items[0].value).toBe('pea');
});

it('splits a typed list on each of its separators', () => {
    expect(splitFilterValues('New York, LA;\tBoston\r\nRome')).toEqual(['New York', 'LA', 'Boston', 'Rome']);
    expect(splitFilterValues('1 2,3', true)).toEqual(['1', '2', '3']);
});

it('groups equal dates together and labels groups through the column', () => {
    const day = () => new Date(2026, 11, 20);
    const dated = [{ id: 0, on: day(), status: 1 }, { id: 1, on: day(), status: 2 }, { id: 2, on: new Date(2026, 11, 21), status: 1 }];
    const records = dated.map(row => ({ original: row, getValue: field => row[field] }));
    const roots = groupRows(records, { fields: ['on'], columns: [{ field: 'on' }], model: {} });
    expect(roots.map(group => group.count)).toEqual([2, 1]);
    expect(new Set(roots.map(group => group.id)).size).toBe(2);
    const grouped = [{ field: 'on', headerName: 'On', valueFormatter: value => 'Day ' + value.getDate() },
        { field: 'status', headerName: 'Status', type: 'singleSelect', valueOptions: statuses }];
    const { rerender } = render(<StandaloneGrid rows={dated} columns={grouped} rowGroupingModel={['on']} />);
    expect(screen.getByRole('button', { name: 'Day 20' }).textContent).toContain('(2)');
    rerender(<StandaloneGrid rows={dated} columns={grouped} rowGroupingModel={['status']} />);
    expect(screen.getByRole('button', { name: 'Open' }).textContent).toContain('(2)');
});

it('keeps one row in the tab order and moves focus with the arrow keys, past a detail panel', () => {
    const { container } = render(<StandaloneGrid rows={rows} columns={columns} getDetailPanelContent={() => 'Detail'}
        detailPanelExpandedRowIds={new Set([0])} onDetailPanelExpandedRowIdsChange={() => { }} localeText={{ detailPanelToggle: 'Toggle' }} />);
    const stops = () => [...container.querySelectorAll('tbody tr[tabindex="0"]')].map(row => row.dataset.id);
    expect(stops()).toEqual(['0']);
    const cell = container.querySelector('tr[data-id="0"] td[data-field="units"]');
    act(() => cell.focus());
    fireEvent.keyDown(cell, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(container.querySelector('tr[data-id="1"] td[data-field="units"]'));
    expect(stops()).toEqual(['1']);
    fireEvent.keyDown(document.activeElement, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(cell);
});

it('shows loading above the rows and virtualizes long lists by measured rows', () => {
    const many = Array.from({ length: 200 }, (_, id) => ({ id, product: 'Item ' + id, units: id, status: 1 }));
    const apiRef = { current: null };
    // jsdom lays nothing out: give the scroll area a height, and leave rows unmeasured (0) so the estimate applies.
    const height = vi.spyOn(Element.prototype, 'clientHeight', 'get')
        .mockImplementation(function () { return this.hasAttribute('data-grid-scroll') ? 480 : 0; });
    const { container, rerender } = render(<StandaloneGrid rows={many} columns={columns} apiRef={apiRef} loading />);
    expect(screen.getByRole('progressbar')).toBeTruthy();
    expect(container.querySelector('[data-grid-scroll] progress')).toBeNull();
    const rendered = container.querySelectorAll('tbody tr[data-index]');
    expect(rendered.length).toBeGreaterThan(0);
    expect(rendered.length).toBeLessThan(200);
    expect(rendered[0].dataset.index).toBe('0');
    expect(() => apiRef.current.scrollToIndexes({ rowIndex: 150 })).not.toThrow();
    rerender(<StandaloneGrid rows={many} columns={columns} apiRef={apiRef} />);
    expect(screen.queryByRole('progressbar')).toBeNull();
    height.mockRestore();
});

it('keeps the api and its methods stable and offers the sorted ids and row selection', () => {
    const apiRef = { current: null };
    const selected = vi.fn();
    const { rerender } = render(<StandaloneGrid rows={rows} columns={columns} apiRef={apiRef} onRowSelectionModelChange={selected}
        initialState={{ sorting: { sortModel: [{ field: 'product', sort: 'asc' }] } }} />);
    const api = apiRef.current;
    const { getRow, getSortedRowIds } = api;
    expect(getSortedRowIds()).toEqual([0, 2, 1]);
    const next = [...rows, { id: 3, product: 'Banana', units: 1, status: 2 }];
    rerender(<StandaloneGrid rows={next} columns={columns} apiRef={apiRef} onRowSelectionModelChange={selected} />);
    expect(apiRef.current).toBe(api);
    expect(api.getRow).toBe(getRow);
    expect(getRow(3)).toBe(next[3]);
    expect(getSortedRowIds()).toEqual([0, 3, 2, 1]);
    act(() => api.selectRow(2));
    expect(selected).toHaveBeenLastCalledWith({ type: 'include', ids: new Set([2]) });
    act(() => api.selectRow(2, false));
    expect(selected).toHaveBeenLastCalledWith({ type: 'include', ids: new Set() });
});

it('translates the footer through the translator and the locale text it is given', () => {
    // A page size under the row count, so the jump box the footer only offers across several
    // pages is on screen to be translated.
    render(<StandaloneGrid rows={rows} columns={columns} pagination paginationModel={{ page: 0, pageSize: 2 }}
        tTranslate={key => `[${key}]`}
        localeText={{ paginationRowsPerPage: 'Par page', paginationDisplayedRows: ({ from, to, count }) => `${from} a ${to} de ${count}` }} />);
    expect(screen.getByRole('button', { name: '[Go]' })).toBeTruthy();
    expect(screen.getByLabelText('[Jump to page]')).toBeTruthy();
    expect(screen.getByLabelText('Par page')).toBeTruthy();
    expect(screen.getByText('1 a 2 de 3')).toBeTruthy();
});

it('offers the jump box only once there is another page to jump to', () => {
    const { container } = render(<StandaloneGrid rows={rows} columns={columns} pagination />);
    expect(container.querySelector('.df-grid-page-input')).toBe(null);
    cleanup();
    render(<StandaloneGrid rows={rows} columns={columns} pagination paginationModel={{ page: 0, pageSize: 2 }} />);
    expect(screen.getByRole('button', { name: 'Go' })).toBeTruthy();
});

it('gives each column header a menu that sorts, hides and picks the filter operator', async () => {
    const changed = vi.fn();
    render(<StandaloneGrid rows={rows} columns={columns} headerFilters
        filterModel={{ items: [] }} onFilterModelChange={changed} />);
    fireEvent.click(screen.getByRole('button', { name: 'Product Menu' }));
    const menu = await waitFor(() => {
        const found = document.querySelector('.df-grid-column-menu');
        if (!found) throw new Error('menu did not open');
        return found;
    });
    const entries = [...menu.querySelectorAll('button')].map(button => button.textContent);
    // Sorting, the operator the header box applies, hiding and pinning: a column's own settings.
    expect(entries).toContain('Sort ascending');
    expect(entries).toContain('Hide column');
    expect(entries).toContain('Pin to left');
    // The header row names an operator as a title, as the filter panel's own wording capitalised.
    expect(entries).toContain('Equals');
    fireEvent.click([...menu.querySelectorAll('button')].find(button => button.textContent === 'Equals'));
    await waitFor(() => expect(changed).toHaveBeenCalled());
    expect(changed.mock.calls.at(-1)[0].items).toEqual([
        { id: 'product', field: 'product', type: undefined, operator: 'equals', value: '' }
    ]);
});

it('leaves the operator out of the menu when the grid has no filter controls', async () => {
    // A grid with filtering turned off in its toolbar filters by the column's default operator
    // alone, so there is no second operator to pick.
    render(<StandaloneGrid rows={rows} columns={columns} headerFilters disableColumnFilter
        filterModel={{ items: [] }} onFilterModelChange={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Product Menu' }));
    const menu = await waitFor(() => {
        const found = document.querySelector('.df-grid-column-menu');
        if (!found) throw new Error('menu did not open');
        return found;
    });
    const entries = [...menu.querySelectorAll('button')].map(button => button.textContent);
    expect(entries).toContain('Sort ascending');
    expect(entries).toContain('Hide column');
    expect(entries).not.toContain('Equals');
    expect(entries).not.toContain('Contains');
});

it('leaves an "is any of" condition out of the header filter box', () => {
    // Several chosen values are read and changed in the filter panel; the column's own box keeps
    // the default operator and stays empty rather than stacking clipped chips in the header.
    const { container } = render(<StandaloneGrid rows={rows} columns={columns} headerFilters
        filterModel={{ items: [{ field: 'product', operator: 'isAnyOf', value: ['Apple', 'Pear'] }] }}
        onFilterModelChange={() => { }} />);
    const box = container.querySelector('th[data-field="product"] input');
    expect(box.placeholder).toBe('Starts with');
    expect(box.value).toBe('');
    expect(container.querySelector('th[data-field="product"]').textContent).not.toContain('Apple');
});

it('names the active operator on the header filter box', () => {
    const { container } = render(<StandaloneGrid rows={rows} columns={columns} headerFilters
        filterModel={{ items: [{ field: 'product', operator: 'equals', value: '' }] }} onFilterModelChange={() => { }} />);
    expect(container.querySelector('th[data-field="product"] input').placeholder).toBe('Equals');
});

it('leaves a lookup cell blank when its option list is empty, rather than showing the bare id', () => {
    // A client with no states of its own gets an empty list, and every row carries 0 for "none":
    // the cell used to print that 0. The id names nothing a reader knows, so the cell reads blank.
    const empty = [{ field: 'product', headerName: 'Product', width: 180 },
        { field: 'status', headerName: 'Status', type: 'singleSelect', valueOptions: [], width: 120 }];
    const { container } = render(<StandaloneGrid rows={[{ id: 0, product: 'Apple', status: 0 }]} columns={empty} />);
    expect(container.querySelector('tbody td[data-field="status"]').textContent).toBe('');
});

it('keeps the filter slot of an operator that takes no value, so the header keeps its shape', () => {
    // "Is empty" needs no box, but the header reserves one control's height under every name and
    // rules its line off there: an empty slot collapsed the cell. The slot names the operator instead.
    const { container } = render(<StandaloneGrid rows={rows} columns={columns} headerFilters
        filterModel={{ items: [{ field: 'product', operator: 'isNotEmpty', value: null }] }}
        onFilterModelChange={() => { }} />);
    const box = container.querySelector('th[data-field="product"] input');
    expect(box).toBeTruthy();
    expect(box.readOnly).toBe(true);
    // Named like the other boxes: the operator's own locale text, and with no locale its own name
    // read as words rather than the camel-case key.
    expect(box.value).toBe('Is not empty');
});

it('keeps filters, inline saves and page jumps inside a child grid', async () => {
    const submit = vi.fn(event => event.preventDefault());
    const save = vi.fn(async next => next);
    const { container } = render(<form onSubmit={submit}>
        <StandaloneGrid rows={rows} columns={columns} processRowUpdate={save} pagination headerFilters
            initialState={{ pagination: { paginationModel: { page: 0, pageSize: 2 } } }} />
    </form>);
    expect(fireEvent.keyDown(screen.getByRole('searchbox', { name: 'Product' }), { key: 'Enter' })).toBe(false);
    const body = within(container.querySelector('tbody'));
    fireEvent.doubleClick(body.getByText('Open'));
    fireEvent.change(body.getByRole('combobox', { name: 'Status' }), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(save).toHaveBeenCalledOnce());
    const jump = screen.getByLabelText('Jump to page');
    expect(jump.form).toBeNull();
    fireEvent.change(jump, { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(await screen.findByText('Fig')).toBeTruthy();
    expect(submit).not.toHaveBeenCalled();
    expect(container.querySelector('form form')).toBeNull();
    fireEvent.change(screen.getByLabelText('Jump to page'), { target: { value: '1' } });
    fireEvent.keyDown(screen.getByLabelText('Jump to page'), { key: 'Enter' });
    expect(await screen.findByText('Apple')).toBeTruthy();
});

it('reports default expansion and explicit collapse through getRowNode', () => {
    const apiRef = { current: null };
    render(<StandaloneGrid rows={rows} columns={columns} apiRef={apiRef}
        rowGroupingModel={['status']} defaultGroupingExpansionDepth={-1} />);
    const toggle = screen.getByRole('button', { name: 'Open' });
    const id = toggle.closest('tr').dataset.id;
    expect(screen.getByText('Apple')).toBeTruthy();
    expect(apiRef.current.getRowNode(id).childrenExpanded).toBe(true);
    fireEvent.click(toggle);
    expect(screen.queryByText('Apple')).toBeNull();
    expect(apiRef.current.getRowNode(id).childrenExpanded).toBe(false);
});

it('asks for a number instead of saving a half-typed one as blank', async () => {
    const save = vi.fn(async next => next);
    const { container } = render(<StandaloneGrid rows={rows} processRowUpdate={save} columns={[{ ...columns[1], editable: true }]} />);
    fireEvent.doubleClick(within(container.querySelector('tbody')).getByText('3'));
    const input = screen.getByRole('spinbutton', { name: 'Units' });
    // jsdom has no half-typed state, so state what a browser reports for "-".
    let badInput = true;
    Object.defineProperty(input, 'validity', { get: () => ({ badInput }) });
    const report = vi.spyOn(input, 'reportValidity').mockReturnValue(false);
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(report).toHaveBeenCalledOnce();
    expect(save).not.toHaveBeenCalled();
    badInput = false;
    fireEvent.change(input, { target: { value: '-7' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(save).toHaveBeenCalledWith({ ...rows[0], units: -7 }, rows[0], { rowId: 0 }));
});

it('keeps standalone preference actions together in the configured order', () => {
    const actions = ['editAction', 'deleteAction'].map(field => ({ field, type: 'actions', getActions: () => [] }));
    const { container } = render(<StandaloneGrid rows={rows} columns={[...columns, ...actions]} />);
    expect([...container.querySelectorAll('thead th[data-field]')].map(cell => cell.dataset.field).slice(-2))
        .toEqual(['editAction', 'deleteAction']);
});

it('moves focus across the spacer before right-pinned columns in both directions', () => {
    const { container } = render(<StandaloneGrid rows={rows} columns={columns}
        initialState={{ pinnedColumns: { right: ['status'] } }} />);
    const units = container.querySelector('td[data-field="units"]');
    const status = container.querySelector('td[data-field="status"]');
    act(() => units.focus());
    fireEvent.keyDown(units, { key: 'ArrowRight' });
    expect(document.activeElement === status).toBe(true);
    fireEvent.keyDown(status, { key: 'ArrowLeft' });
    expect(document.activeElement === units).toBe(true);
});

const selection = { checkboxSelection: true, rowSelectionModel: { type: 'include', ids: new Set() } };
const checkboxCells = container => [...container.querySelectorAll('input[type="checkbox"]')].map(input => input.closest('th,td'));

it('keeps the check boxes beside columns pinned left, in the header, filter, body and total rows', () => {
    const { container } = render(<StandaloneGrid rows={rows} columns={columns} {...selection} headerFilters
        aggregationModel={{ units: 'sum' }} initialState={{ pinnedColumns: { left: ['product', 'units'] } }} />);
    const boxes = checkboxCells(container);
    expect(boxes).toHaveLength(rows.length + 1);
    const total = container.querySelector('tfoot td[data-field="product"]').previousElementSibling;
    for (const cell of [...boxes, total]) {
        expect(cell.style.position).toBe('sticky');
        expect(cell.style.left).toBe('0px');
        expect(cell.style.backgroundColor).toBe('inherit');
        // Mantine's icons inside a header filter sit at 1 and must scroll under it.
        expect(Number(cell.style.zIndex)).toBeGreaterThan(1);
    }
    for (const section of ['thead', 'tbody', 'tfoot']) {
        expect(container.querySelector(`${section} [data-field="product"]`).style.left).toBe('44px');
        expect(container.querySelector(`${section} [data-field="units"]`).style.left).toBe('224px');
    }
});

it('leaves the check boxes and pinned columns alone when only one of the two is in use', () => {
    const unpinned = render(<StandaloneGrid rows={rows} columns={columns} {...selection} />);
    expect(checkboxCells(unpinned.container).some(cell => cell.style.position === 'sticky')).toBe(false);
    cleanup();
    const pinned = render(<StandaloneGrid rows={rows} columns={columns} initialState={{ pinnedColumns: { left: ['product'] } }} />);
    expect(pinned.container.querySelector('tbody td[data-field="product"]').style.left).toBe('0px');
});

it('keeps the check box column in place in group rows and beside a left detail toggle', () => {
    const { container } = render(<StandaloneGrid rows={rows} columns={columns} {...selection} rowGroupingModel={['status']}
        getDetailPanelContent={() => 'Detail'} detailPanelExpandedRowIds={new Set()} onDetailPanelExpandedRowIdsChange={() => { }}
        initialState={{ pinnedColumns: { left: ['product'] } }} />);
    const products = [...container.querySelectorAll('tbody td[data-field="product"]')];
    expect(container.querySelector('td[data-field="__tree_data_group__"]')).toBeTruthy();
    expect(products.length).toBeGreaterThan(0);
    for (const cell of products) {
        expect(cell.style.left).toBe('44px');
        expect(cell.previousElementSibling.style.position).toBe('sticky');
        expect(cell.previousElementSibling.style.left).toBe('0px');
    }
});
