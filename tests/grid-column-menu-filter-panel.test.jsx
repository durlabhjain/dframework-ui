import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';
import Grid from '../src/lib/components/Grid/index.js';

const mocks = vi.hoisted(() => ({
    request: vi.fn(), getList: vi.fn(),
    snackbar: { showMessage: vi.fn(), showErrorCode: vi.fn() },
    context: { stateData: { userData: {} }, getApiEndpoint: () => '', buildUrl: x => x, setPageTitle: vi.fn(), formatDate: vi.fn() },
    router: { navigate: vi.fn(), useParams: () => ({}), pathname: '/items' },
    translation: { tTranslate: x => x, tOpts: {}, translate: false }
}));
vi.mock('../src/lib/components/useRouter/StateProvider', () => ({ useStateContext: () => mocks.context, useRouter: () => mocks.router }));
vi.mock('../src/lib/components/SnackBar', () => ({ useSnackbar: () => mocks.snackbar }));
vi.mock('../src/lib/hooks/useModelTranslation', () => ({ useModelTranslation: () => mocks.translation }));
vi.mock('../src/lib/components/Grid/httpRequest', () => ({ default: mocks.request, DATA_PARSERS: { json: x => x } }));
vi.mock('../src/lib/components/Grid/crud-helper', () => ({ getList: mocks.getList, getRecord: vi.fn(), deleteRecord: vi.fn(), saveRecord: vi.fn() }));
vi.mock('../src/lib/components/PageTitle', () => ({ default: () => null }));

globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };

const row = { id: 7, name: 'Record' };
const model = {
    title: 'Items', api: '/items', showHistory: false, readOnly: true, updatePageTitle: false,
    columns: [{ field: 'id', type: 'number' }, { field: 'name', type: 'string', width: 150 }],
    showHeaderFilters: false
};
beforeEach(() => { vi.clearAllMocks(); sessionStorage.clear(); window.history.replaceState({}, '', '/items'); });
afterEach(cleanup);

const openMenu = async () => {
    fireEvent.click(screen.getByRole('button', { name: /name Menu/i }));
    return waitFor(() => {
        const found = document.querySelector('.df-grid-column-menu');
        if (!found) throw new Error('menu did not open');
        return found;
    });
};

it('opens the filter panel on the column when the grid has no header filter row', async () => {
    mocks.getList.mockResolvedValue({ records: [row], recordCount: 1 });
    render(<Grid model={model} />);
    await screen.findByText('Record');
    expect(document.querySelectorAll('thead input[aria-label=name]')).toHaveLength(0);
    const menu = await openMenu();
    fireEvent.click([...menu.querySelectorAll('button')].find(b => b.textContent === 'Contains'));
    const panel = await waitFor(() => {
        const found = document.querySelector('.df-grid-dialog');
        if (!found) throw new Error('filter panel did not open');
        return found;
    });
    const selects = panel.querySelectorAll('select');
    expect(selects[0].value).toBe('name');
    expect(selects[1].value).toBe('contains');
    // The value box is there to be typed into, which the header row never offered.
    const input = panel.querySelector('input[aria-label=name]');
    expect(input).toBeTruthy();
    fireEvent.change(input, { target: { value: 'Rec' } });
    fireEvent.click([...panel.querySelectorAll('button')].find(b => b.textContent === 'Apply'));
    await waitFor(() => {
        const applied = mocks.getList.mock.calls.at(-1)[0].filterModel.items;
        expect(applied).toEqual([{ id: 'name', field: 'name', type: 'string', operator: 'contains', value: 'Rec' }]);
    });
});

it('opens Filters where the browser offers no crypto.randomUUID, as on plain HTTP', async () => {
    mocks.getList.mockResolvedValue({ records: [row], recordCount: 1 });
    vi.stubGlobal('crypto', {});
    try {
        render(<Grid model={model} />);
        await screen.findByText('Record');
        fireEvent.click(screen.getByRole('button', { name: /^filters$/i }));
        expect(await waitFor(() => { const found = document.querySelector('.df-grid-dialog'); expect(found).toBeTruthy(); return found; })).toBeTruthy();
    } finally {
        vi.unstubAllGlobals();
    }
});
