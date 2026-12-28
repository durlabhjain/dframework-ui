import TanStackGrid from '../src/lib/components/Grid/TanStackGrid';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import Grid from '../src/lib/components/Grid/index.js';

const mocks = vi.hoisted(() => ({
    request: vi.fn(),
    getList: vi.fn(),
    snackbar: { showMessage: vi.fn(), showErrorCode: vi.fn() },
    context: {
        stateData: { userData: {} },
        getApiEndpoint: () => '',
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
// Avoid loading the entire icon catalog through the export menu's barrel import.
vi.mock('../src/lib/components/PageTitle', () => ({ default: () => null }));

const model = {
    title: 'Items', api: '/items', readOnly: true, idProperty: 'id',
    columns: [
        { field: 'Category', label: 'Category', type: 'string' },
        { field: 'Name', label: 'Name', type: 'string' },
        { field: 'Score', label: 'Score', type: 'number' }
    ],
    permissions: { add: false, edit: false, delete: false },
    updatePageTitle: false, showHeaderFilters: false,
    isServerGrouping: true,
    groupAggregations: { Score: 'avg' }
};

// What the list API returns for a page: a summary row ahead of its group's rows on this page.
// Fruit holds 120 rows in all and Veg 40, of which only these few are paged onto this page.
const pageOne = {
    records: [
        { Category: 'Fruit', childrenCount: 120, Score: 7.5 },
        { id: 1, Category: 'Fruit', Name: 'Apple', Score: 8 },
        { id: 2, Category: 'Fruit', Name: 'Pear', Score: 7 },
        { Category: 'Veg', childrenCount: 40, Score: 3.25 },
        { id: 3, Category: 'Veg', Name: 'Leek', Score: 3 }
    ],
    recordCount: 160,
    lookups: {}
};

beforeEach(() => {
    vi.clearAllMocks();
    mocks.getList.mockResolvedValue(pageOne);
});
afterEach(cleanup);

async function mountGrouped(gridRenderer) {
    const apiRef = { current: null };
    const view = render(<Grid gridRenderer={gridRenderer} model={model} apiRef={apiRef} rowGroupingField={['Category']} />);
    await waitFor(() => expect(mocks.getList).toHaveBeenCalled());
    await waitFor(() => expect(view.container.textContent).toContain('Fruit'));
    return { ...view, apiRef };
}

const groupCell = (container, label) =>
    [...container.querySelectorAll('[data-field="__tree_data_group__"]')].find(cell => cell.textContent.includes(label));

describe.each([['TanStack', TanStackGrid]])('%s server-side row grouping', (_name, gridRenderer) => {
    it('uses the first field when restoring a multi-field layout on a server grid', async () => {
        const { apiRef } = await mountGrouped(gridRenderer);
        await act(async () => apiRef.current.restoreState({ rowGrouping: { model: ['Name', 'Category'] } }));
        await waitFor(() => expect(mocks.getList.mock.calls.at(-1)[0].extraParams.rowGroupField).toBe('Name'));
    });

    it('requests the grouped page with its aggregates', async () => {
        await mountGrouped(gridRenderer);
        const { extraParams } = mocks.getList.mock.calls[0][0];
        expect(extraParams.rowGroupField).toBe('Category');
        expect(extraParams.rowGroupAggregations).toEqual({ Score: 'avg' });
    });

    it('shows each group’s whole count, not the rows it has on this page', async () => {
        const { container } = await mountGrouped(gridRenderer);
        // Fruit has 2 of its 120 rows on this page, and Veg 1 of 40.
        expect(groupCell(container, 'Fruit').textContent).toContain('(120)');
        expect(groupCell(container, 'Veg').textContent).toContain('(40)');
    });

    it('shows the server-side average on the group row', async () => {
        const { container } = await mountGrouped(gridRenderer);
        const scores = [...container.querySelectorAll('[data-field="Score"]')].map(cell => cell.textContent);
        expect(scores).toContain('7.5');
        expect(scores).toContain('3.25');
    });

    it('keeps the group total when the rest of the group pages in', async () => {
        const { apiRef, container } = await mountGrouped(gridRenderer);
        // A later page carries more of Fruit's rows; the count is still the group's own total.
        mocks.getList.mockResolvedValue({
            records: [
                { Category: 'Fruit', childrenCount: 120, Score: 7.5 },
                { id: 4, Category: 'Fruit', Name: 'Plum', Score: 6 }
            ],
            recordCount: 160,
            lookups: {}
        });
        await act(async () => { apiRef.current.setPage(1); });
        await waitFor(() => expect(mocks.getList).toHaveBeenCalledTimes(2));
        await act(async () => { apiRef.current.setRowChildrenExpansion('__group__Fruit', true); });
        await waitFor(() => expect(container.textContent).toContain('Plum'));
        // One of Fruit's rows on this page, but the count is still the group's own total.
        expect(groupCell(container, 'Fruit').textContent).toContain('(120)');
    });

    it('expands a group to the rows it has on this page', async () => {
        const { apiRef, container } = await mountGrouped(gridRenderer);
        expect(container.textContent).not.toContain('Apple');
        await act(async () => { apiRef.current.setRowChildrenExpansion('__group__Fruit', true); });
        await waitFor(() => expect(container.textContent).toContain('Apple'));
        expect(container.textContent).toContain('Pear');
        // The rest of Fruit's 120 rows arrive on later pages, as before.
        expect(groupCell(container, 'Fruit').textContent).toContain('(120)');
    });

    it('offers grouping in the column menu and groups by the column picked there', async () => {
        // A server-grouped grid groups through its request, so the menu entry must not be hidden with the client one.
        const groupable = { ...model, disableRowGrouping: false, columns: model.columns.map(column => ({ ...column, groupable: true })) };
        render(<Grid gridRenderer={gridRenderer} model={groupable} apiRef={{ current: null }} rowGroupingField={['Category']} />);
        await waitFor(() => expect(mocks.getList).toHaveBeenCalled());
        fireEvent.click(screen.getByRole('button', { name: /name Menu/i }));
        const menu = await waitFor(() => {
            const found = document.querySelector('.df-grid-column-menu');
            if (!found) throw new Error('menu did not open');
            return found;
        });
        const groupItem = [...menu.querySelectorAll('button')].find(button => /group by/i.test(button.textContent));
        expect(groupItem).toBeTruthy();
        await act(async () => { fireEvent.click(groupItem); });
        // One group level per request: Name replaces Category rather than nesting under it.
        await waitFor(() => expect(mocks.getList.mock.calls.at(-1)[0].extraParams.rowGroupField).toBe('Name'));
    });

    it('leaves rows with no group value as plain top-level rows', async () => {
        mocks.getList.mockResolvedValue({
            records: [{ id: 7, Category: null, Name: 'Loose item', Score: 1 }], recordCount: 1, lookups: {}
        });
        const apiRef = { current: null };
        const { container } = render(<Grid gridRenderer={gridRenderer} model={model} apiRef={apiRef} rowGroupingField={['Category']} />);
        await waitFor(() => expect(mocks.getList).toHaveBeenCalled());
        // Not bucketed into a group of their own, and not dropped either.
        await waitFor(() => expect(container.textContent).toContain('Loose item'), { timeout: 3000 });
        expect(apiRef.current.getRowNode('7')?.depth).toBe(0);
    });
});
