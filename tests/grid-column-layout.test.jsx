import { FrameworkProvider } from '../src/lib/theme';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';
import Grid from '../src/lib/components/Grid/index.js';

const TestTheme = ({ children }) => <FrameworkProvider env="test">{children}</FrameworkProvider>;

const mocks = vi.hoisted(() => ({
    request: vi.fn(),
    getList: vi.fn(),
    snackbar: { showMessage: vi.fn() },
    context: {
        stateData: { userData: {} },
        getApiEndpoint: (name) => name === 'GridPreferenceManager' ? '/preferences' : '',
        buildUrl: (url) => url,
        setPageTitle: vi.fn(),
        formatDate: vi.fn()
    },
    router: { navigate: vi.fn(), getParams: {}, useParams: () => ({}), pathname: '/items' },
    translation: { tTranslate: (text) => text, tOpts: {}, translate: false }
}));
vi.mock('../src/lib/components/useRouter/StateProvider', () => ({
    useStateContext: () => mocks.context,
    useRouter: () => mocks.router
}));
vi.mock('../src/lib/components/SnackBar', () => ({ useSnackbar: () => mocks.snackbar }));
vi.mock('../src/lib/hooks/useModelTranslation', () => ({ useModelTranslation: () => mocks.translation }));
vi.mock('../src/lib/components/Grid/httpRequest', () => ({ default: mocks.request, DATA_PARSERS: { json: (value) => value } }));
vi.mock('../src/lib/components/Grid/crud-helper', () => ({ getList: mocks.getList, getRecord: vi.fn(), deleteRecord: vi.fn(), saveRecord: vi.fn() }));
vi.mock('../src/lib/components/PageTitle', () => ({ default: () => null }));

// A lookup column makes the columns prop rebuild once the first list response brings lookups in,
// which is what used to wipe the restored column layout.
const model = {
    title: 'Items', preferenceId: 'items', api: '/items', readOnly: true,
    columns: [
        { field: 'id', type: 'number' },
        { field: 'name', type: 'string', width: 150 },
        { field: 'statusId', type: 'string', lookup: 'Status' }
    ],
    permissions: { add: false, edit: false, delete: false },
    updatePageTitle: false, showHeaderFilters: false
};

beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    window.history.replaceState({}, '', '/items');
    mocks.request.mockResolvedValue({ preferences: [] });
    // Lookups arrive with the first list response, as the real API does.
    mocks.getList.mockResolvedValue({ records: [], recordCount: 100, lookups: { Status: [{ value: 1, label: 'Active' }] } });
});
afterEach(cleanup);

const fields = (apiRef) => apiRef.current.exportState().columns.orderedFields.filter(f => ['id', 'name', 'statusId'].includes(f));

function mount({ saved } = {}) {
    if (saved) {
        sessionStorage.setItem('grid-list-state:saved', JSON.stringify(saved));
        window.history.replaceState({}, '', '/items?ls=saved');
    }
    const apiRef = { current: null };
    const view = render(<Grid model={model} apiRef={apiRef} preserveListState />, { wrapper: TestTheme });
    return { ...view, apiRef };
}
const ready = () => waitFor(() => expect(mocks.getList).toHaveBeenCalled());

it('restores reordered columns from a snapshot when lookups load after mount', async () => {
    const saved = {
        currentPreference: null,
        gridState: {
            columns: {
                orderedFields: ['name', 'statusId', 'id'],
                columnVisibilityModel: { statusId: false },
                dimensions: { name: { width: 240 } }
            },
            pinnedColumns: { left: ['name'], right: [] }
        },
        rowSelectionModel: { type: 'include', ids: [] }
    };
    const { apiRef } = mount({ saved });
    await ready();
    await waitFor(() => expect(fields(apiRef)).toEqual(['name', 'statusId', 'id']));
    expect(apiRef.current.exportState().columns.columnVisibilityModel.statusId).toBe(false);
    expect(apiRef.current.getColumn('name').width).toBe(240);
    expect(apiRef.current.exportState().pinnedColumns.left).toContain('name');
});

it('keeps a dragged column order across saving a preference and a form round trip', async () => {
    const first = mount();
    await ready();
    await act(async () => { await new Promise(r => setTimeout(r, 60)); });
    act(() => {
        first.apiRef.current.setColumnIndex('name', 0);
        first.apiRef.current.setColumnVisibility('statusId', false);
        first.apiRef.current.setColumnWidth('name', 320);
        first.apiRef.current.setPinnedColumns({ left: ['name'], right: [] });
    });
    await act(async () => { await new Promise(r => setTimeout(r, 120)); });
    expect(fields(first.apiRef)).toEqual(['name', 'id', 'statusId']);
    const written = Object.keys(sessionStorage).filter(k => k.startsWith('grid-list-state:'));
    expect(written.length).toBe(1);
    const stored = JSON.parse(sessionStorage.getItem(written[0]));
    expect(stored.gridState.columns.orderedFields.filter(f => ['id','name','statusId'].includes(f))).toEqual(['name', 'id', 'statusId']);

    // save a preference, as the user does
    mocks.request.mockResolvedValueOnce({ success: true }).mockResolvedValueOnce({ preferences: [{ prefId: 2, prefName: 'Mine', isDefault: true, prefValue: JSON.stringify(stored.gridState) }] });
    fireEvent.click(screen.getByRole('button', { name: /^Preferences/ }));
    fireEvent.click(await screen.findByText('Add Preference'));
    fireEvent.change(await screen.findByRole('textbox', { name: /Preference Name/ }), { target: { value: 'Mine' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(mocks.request).toHaveBeenCalledTimes(3));
    const preferenceState = JSON.parse(mocks.request.mock.calls[1][0].params.prefValue);
    expect(preferenceState.columns.columnVisibilityModel.statusId).toBe(false);
    expect(preferenceState.columns.dimensions.name.width).toBe(320);
    expect(preferenceState.pinnedColumns.left).toContain('name');
    await act(async () => { await new Promise(r => setTimeout(r, 120)); });

    const latest = JSON.parse(sessionStorage.getItem(written[0]));
    cleanup();

    // come back from the form: same ?ls= id, preference list now has the saved default
    mocks.request.mockResolvedValue({ preferences: [{ prefId: 2, prefName: 'Mine', isDefault: true, prefValue: JSON.stringify(latest.gridState) }] });
    const second = mount({ saved: latest });
    await ready();
    await act(async () => { await new Promise(r => setTimeout(r, 150)); });
    expect(fields(second.apiRef)).toEqual(['name', 'id', 'statusId']);
    expect(second.apiRef.current.exportState().columns.columnVisibilityModel.statusId).toBe(false);
    expect(second.apiRef.current.getColumn('name').width).toBe(320);
    expect(second.apiRef.current.exportState().pinnedColumns.left).toContain('name');
});

it('keeps a visibility change made during the lookup column rebuild', async () => {
    let resolveList;
    mocks.getList.mockReturnValueOnce(new Promise(resolve => { resolveList = resolve; }));
    const { apiRef } = mount({ saved: {
        gridState: { columns: { orderedFields: ['name', 'statusId', 'id'], columnVisibilityModel: { statusId: false } } },
        rowSelectionModel: { type: 'include', ids: [] }
    } });
    await ready();
    let changed = false;
    // MUI emits this after replacing columns, before Grid's delayed layout restore.
    const unsubscribe = apiRef.current.subscribeEvent('columnsChange', () => {
        if (changed) return;
        changed = true;
        apiRef.current.setColumnVisibilityModel({ statusId: true, id: false });
    });
    await act(async () => resolveList({ records: [], recordCount: 100, lookups: { Status: [] } }));
    await waitFor(() => expect(changed).toBe(true));
    expect(fields(apiRef)).toEqual(['name', 'statusId', 'id']);
    expect(apiRef.current.exportState().columns.columnVisibilityModel).toMatchObject({ statusId: true, id: false });
    unsubscribe();
});

it('keeps a resized column width across the rebuild', async () => {
    const { apiRef } = mount();
    await ready();
    await act(async () => { await new Promise(r => setTimeout(r, 60)); });
    act(() => {
        apiRef.current.setColumnWidth('name', 320);
    });
    // A later fetch brings a new lookup key, rebuilding the column objects.
    mocks.getList.mockResolvedValue({ records: [], recordCount: 100, lookups: { Status: [], Kind: [] } });
    act(() => apiRef.current.setPaginationModel({ page: 1, pageSize: 50 }));
    await waitFor(() => expect(mocks.getList).toHaveBeenCalledTimes(2));
    await act(async () => { await new Promise(r => setTimeout(r, 120)); });
    expect(apiRef.current.getColumn('name').width).toBe(320);
});

it('does not re-assert a snapshot layout after Reset to Default', async () => {
    const saved = {
        currentPreference: null,
        gridState: { columns: { orderedFields: ['name', 'statusId', 'id'], dimensions: { name: { width: 240 } } } },
        rowSelectionModel: { type: 'include', ids: [] }
    };
    const { apiRef } = mount({ saved });
    await ready();
    await act(async () => { await new Promise(r => setTimeout(r, 120)); });
    expect(fields(apiRef)).toEqual(['name', 'statusId', 'id']);
    fireEvent.click(screen.getByRole('button', { name: /^Preferences/ }));
    fireEvent.click(await screen.findByText('Reset to Default'));
    await waitFor(() => expect(fields(apiRef)).toEqual(['id', 'name', 'statusId']));
    mocks.getList.mockResolvedValue({ records: [], recordCount: 100, lookups: { Status: [], Kind: [] } });
    act(() => apiRef.current.setPaginationModel({ page: 1, pageSize: 50 }));
    await waitFor(() => expect(mocks.getList.mock.calls.length).toBeGreaterThan(1));
    await act(async () => { await new Promise(r => setTimeout(r, 120)); });
    expect(fields(apiRef)).toEqual(['id', 'name', 'statusId']);
    expect(apiRef.current.getColumn('name').width).toBe(150);
});

it('leaves a newly added column in its natural position', async () => {
    const saved = {
        currentPreference: null,
        gridState: { columns: { orderedFields: ['name', 'statusId', 'id'] } },
        rowSelectionModel: { type: 'include', ids: [] }
    };
    const { apiRef, rerender } = mount({ saved });
    await ready();
    await act(async () => { await new Promise(r => setTimeout(r, 120)); });
    expect(fields(apiRef)).toEqual(['name', 'statusId', 'id']);
    rerender(<Grid model={model} apiRef={apiRef} preserveListState dynamicColumns={[{ field: 'extra', type: 'string' }]} />);
    await act(async () => { await new Promise(r => setTimeout(r, 120)); });
    expect(apiRef.current.exportState().columns.orderedFields.indexOf('extra'))
        .toBeLessThan(apiRef.current.exportState().columns.orderedFields.indexOf('id'));
});

// The panel lists columns down the page, so it reorders with up/down and by dragging. Pinning is a
// column's own setting and lives on its header menu, not here as a second copy.
it('reorders columns from the column panel and leaves pinning to the column menu', async () => {
    const { apiRef } = mount();
    await ready();
    fireEvent.click(screen.getByRole('button', { name: /^Columns/ }));
    const panel = await waitFor(() => {
        const found = document.querySelector('.df-grid-columns');
        if (!found) throw new Error('column panel did not open');
        return found;
    });
    const titles = [...panel.querySelectorAll('.df-grid-columns-row button')].map(button => button.title);
    expect(titles).toContain('Move up');
    expect(titles).toContain('Move down');
    expect(titles).not.toContain('Move left');
    expect(titles).not.toContain('Move right');
    expect(titles).not.toContain('Pin to left');
    expect(titles).not.toContain('Pin to right');

    expect(fields(apiRef)).toEqual(['id', 'name', 'statusId']);
    const rows = [...panel.querySelectorAll('.df-grid-columns-row')];
    fireEvent.click([...rows[0].querySelectorAll('button')].find(button => button.title === 'Move down'));
    await waitFor(() => expect(fields(apiRef)).toEqual(['name', 'id', 'statusId']));
});

it('reorders columns by dropping one row onto another', async () => {
    const { apiRef } = mount();
    await ready();
    fireEvent.click(screen.getByRole('button', { name: /^Columns/ }));
    const panel = await waitFor(() => {
        const found = document.querySelector('.df-grid-columns');
        if (!found) throw new Error('column panel did not open');
        return found;
    });
    const rows = [...panel.querySelectorAll('.df-grid-columns-row')];
    const dataTransfer = { effectAllowed: '', dropEffect: '' };
    fireEvent.dragStart(rows[2], { dataTransfer });
    fireEvent.dragOver(rows[0], { dataTransfer });
    fireEvent.drop(rows[0], { dataTransfer });
    await waitFor(() => expect(fields(apiRef)).toEqual(['statusId', 'id', 'name']));
});

// The panel used to list columns in the order they were defined, so once an applied order had moved
// one the list disagreed with the grid and every move was measured from the wrong row - the moved
// column looked like the one column that would not move.
it('lists columns in the applied order, so a move from the panel lands where the grid shows it', async () => {
    const { apiRef } = mount({ saved: { currentPreference: null, gridState: {
        columns: { orderedFields: ['name', 'statusId', 'id'], columnVisibilityModel: {}, dimensions: {} }
    } } });
    await ready();
    await waitFor(() => expect(fields(apiRef)).toEqual(['name', 'statusId', 'id']));
    fireEvent.click(screen.getByRole('button', { name: /^Columns/ }));
    const panel = await waitFor(() => {
        const found = document.querySelector('.df-grid-columns');
        if (!found) throw new Error('column panel did not open');
        return found;
    });
    const rows = [...panel.querySelectorAll('.df-grid-columns-row')];
    expect(rows.map(row => row.querySelector('label').textContent)).toEqual(['name', 'statusId', 'id']);
    // Moving the first row down swaps the two columns the grid actually shows first.
    fireEvent.click([...rows[0].querySelectorAll('button')].find(button => button.title === 'Move down'));
    await waitFor(() => expect(fields(apiRef)).toEqual(['statusId', 'name', 'id']));
});

// A layout saved before the action column existed, or with the pin taken off, must not leave the
// actions at the end of the scrolling area: the column is the grid's own and belongs at the right edge.
it('keeps the action column pinned right when a saved layout does not pin it', async () => {
    const withActions = { ...model, readOnly: false, permissions: { add: false, edit: true, delete: false } };
    sessionStorage.setItem('grid-list-state:saved', JSON.stringify({
        currentPreference: null,
        gridState: {
            columns: { orderedFields: ['name', 'statusId', 'id'], columnVisibilityModel: {}, dimensions: {} },
            pinnedColumns: { left: [], right: [] }
        },
        rowSelectionModel: { type: 'include', ids: [] }
    }));
    window.history.replaceState({}, '', '/items?ls=saved');
    const apiRef = { current: null };
    render(<Grid model={withActions} apiRef={apiRef} preserveListState />, { wrapper: TestTheme });
    await ready();
    await waitFor(() => expect(apiRef.current.exportState().pinnedColumns.right).toContain('actions'));
});

it.each([
    [{ actionWidth: 42, minActionWidth: 65 }, 65, 65],
    [{ actionWidth: 110, minActionWidth: 65 }, 110, 65],
    [{ actionWidth: 'auto', minActionWidth: 'auto' }, 50, 50]
])('sizes a single action with %j before browser measurement', async (options, width, minimum) => {
    const oneAction = { ...model, ...options, readOnly: false, showHistory: false,
        permissions: { add: false, edit: true, copy: false, delete: false } };
    const apiRef = { current: null };
    render(<Grid model={oneAction} apiRef={apiRef} />, { wrapper: TestTheme });
    await ready();
    const actions = () => apiRef.current.getAllColumns().find(({ field }) => field === 'actions');
    await waitFor(() => expect(actions()).toBeTruthy());
    expect(actions().width).toBe(width);
    expect(actions().minWidth).toBe(minimum);
    expect(screen.getByText('Actions').closest('th').style.width).toBe(width + 'px');
});

it('fits the action header when the translated title grows', async () => {
    const observers = new Map();
    vi.stubGlobal('ResizeObserver', class {
        constructor(callback) { this.callback = callback; }
        observe(node) { this.node = node; observers.set(node, this.callback); }
        unobserve(node) { observers.delete(node); }
        disconnect() { observers.delete(this.node); }
    });
    try {
        const oneAction = { ...model, readOnly: false, showHistory: false,
            permissions: { add: false, edit: true, copy: false, delete: false } };
        const { unmount } = render(<Grid model={oneAction} />, { wrapper: TestTheme });
        await ready();
        const title = screen.getByText('Actions').closest('.df-grid-header-title');
        const header = title.closest('th');
        header.style.paddingLeft = header.style.paddingRight = '10px';
        for (const width of [78, 196]) {
            title.getBoundingClientRect = () => ({ width });
            act(() => observers.get(title)());
            expect(header.style.width).toBe(width + 20 + 'px');
        }
        unmount();
        expect(observers.has(title)).toBe(false);
    } finally {
        vi.unstubAllGlobals();
    }
});

// The filler column takes up the width the columns leave over. Behind the action column it pushed
// the actions in from the grid's right edge, so they sat beside the last data column.
it('places the filler before the right-pinned action column', async () => {
    const withActions = { ...model, readOnly: false, permissions: { add: false, edit: true, delete: false } };
    mocks.getList.mockResolvedValue({ records: [{ id: 1, name: 'One', statusId: 1 }], recordCount: 1, lookups: { Status: [] } });
    render(<Grid model={withActions} />, { wrapper: TestTheme });
    await ready();
    const cellOrder = row => [...row.cells].map(cell => cell.hasAttribute('data-grid-filler') ? 'filler' : cell.dataset.field);
    await waitFor(() => expect(document.querySelector('tbody tr[data-grid-row]')).toBeTruthy());
    for (const row of [document.querySelector('thead tr:last-of-type'), document.querySelector('tbody tr[data-grid-row]')]) {
        const order = cellOrder(row);
        expect(order.indexOf('filler')).toBeLessThan(order.indexOf('actions'));
        expect(order.at(-1)).toBe('actions');
    }
});

// Pinning the actions left used to be discarded: the grid forced the column back to the right.
it('keeps the action column on the left when a saved layout pins it there', async () => {
    const withActions = { ...model, readOnly: false, permissions: { add: false, edit: true, delete: false } };
    sessionStorage.setItem('grid-list-state:saved', JSON.stringify({
        currentPreference: null,
        gridState: {
            columns: { orderedFields: ['name', 'statusId', 'id'], columnVisibilityModel: {}, dimensions: {} },
            pinnedColumns: { left: ['actions'], right: [] }
        },
        rowSelectionModel: { type: 'include', ids: [] }
    }));
    window.history.replaceState({}, '', '/items?ls=saved');
    const apiRef = { current: null };
    render(<Grid model={withActions} apiRef={apiRef} preserveListState />, { wrapper: TestTheme });
    await ready();
    await waitFor(() => expect(apiRef.current.exportState().pinnedColumns.left).toContain('actions'));
    expect(apiRef.current.exportState().pinnedColumns.right).not.toContain('actions');
    const header = document.querySelector('thead tr:last-of-type');
    expect([...header.cells].map(cell => cell.dataset.field)[0]).toBe('actions');
});

it('offers a real side change instead of unpinning a permanently pinned action', async () => {
    const withActions = { ...model, readOnly: false, permissions: { add: false, edit: true, delete: false } };
    render(<Grid model={withActions} />, { wrapper: TestTheme });
    await ready();
    fireEvent.click(screen.getByText('Actions').closest('th').querySelector('.df-grid-column-menu-btn'));
    const pin = await screen.findByText('Pin to left');
    expect(screen.queryByText('Unpin')).toBeNull();
    fireEvent.click(pin);
    await waitFor(() => expect(document.querySelector('thead th').dataset.field).toBe('actions'));
});
