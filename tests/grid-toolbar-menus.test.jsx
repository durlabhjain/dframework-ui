import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';
import Grid from '../src/lib/components/Grid/index.js';

const mocks = vi.hoisted(() => ({
    request: vi.fn(), getList: vi.fn(), downloadText: vi.fn(), downloadBytes: vi.fn(),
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
// The export itself is a file write: a real one hands a Blob to jsdom, which the test runner
// cannot read the bytes of. The format is still chosen and built, only the saving is stubbed.
vi.mock('../src/lib/components/Grid/helper', async original =>
    ({ ...await original(), downloadText: mocks.downloadText }));
vi.mock('../src/lib/components/Grid/xlsx', async original =>
    ({ ...await original(), downloadBytes: mocks.downloadBytes }));

const row = { id: 7, name: 'Record' };
const model = {
    title: 'Items', api: '/items', linkColumn: 'name', showHistory: false,
    columns: [{ field: 'id', type: 'number' }, { field: 'name', type: 'string', width: 150 }],
    permissions: { add: false, edit: false, delete: false, copy: false, export: true },
    updatePageTitle: false, showHeaderFilters: false
};

beforeEach(() => { vi.clearAllMocks(); sessionStorage.clear(); window.history.replaceState({}, '', '/items'); });
afterEach(cleanup);

const mountGrid = async () => {
    render(<Grid model={model} staticData={[row]} showToolbar />);
    await screen.findByText('Record');
    return document.querySelector('.df-grid-export-menu');
};

it('collapses the export menu once a format is chosen', async () => {
    const menu = await mountGrid();
    expect(menu).toBeTruthy();
    menu.open = true;
    const csv = [...menu.querySelectorAll('.df-grid-export')].find(b => /CSV/i.test(b.textContent));
    expect(csv).toBeTruthy();
    fireEvent.click(csv);
    expect(menu.open).toBe(false);
    expect(mocks.downloadText).toHaveBeenCalledWith('Items.csv', expect.any(String));
});

it('still opens from its own summary, which the close handler must not swallow', async () => {
    const menu = await mountGrid();
    expect(menu.open).toBe(false);
    fireEvent.click(menu.querySelector('.df-grid-export-toggle'));
    expect(menu.open).toBe(true);
});

it('collapses the export menu on Escape and when focus leaves it', async () => {
    const menu = await mountGrid();
    menu.open = true;
    fireEvent.keyDown(menu, { key: 'Escape' });
    expect(menu.open).toBe(false);
    expect(document.activeElement).toBe(menu.querySelector('summary'));
    menu.open = true;
    fireEvent.blur(menu, { relatedTarget: document.querySelector('.df-grid-column-menu-btn') });
    expect(menu.open).toBe(false);
});

it('stays open when focus goes nowhere, and closes on a press outside', async () => {
    // Safari does not focus a clicked button: the summary blurs to nothing before the click lands.
    const menu = await mountGrid();
    menu.open = true;
    fireEvent.pointerDown(menu.querySelector('.df-grid-export'));
    fireEvent.blur(menu.querySelector('summary'), { relatedTarget: null });
    expect(menu.open).toBe(true);
    fireEvent.pointerDown(document.body);
    expect(menu.open).toBe(false);
});

it('names the column by its caption in the group-by item, not by its field', async () => {
    // The field is a database identifier: it reads as one run of words and no locale translates it.
    render(<Grid model={{ ...model, disableRowGrouping: false,
        columns: [{ field: 'ClientName', label: 'Kølerklient', type: 'string', groupable: true, width: 150 }] }}
        staticData={[{ id: 7, ClientName: 'India Office QA' }]} showToolbar />);
    await screen.findByText('India Office QA');
    fireEvent.click(document.querySelector('th[data-field="ClientName"] .df-grid-column-menu-btn'));
    const item = await screen.findByText(/Group by/);
    expect(item.textContent).toContain('Kølerklient');
    expect(item.textContent).not.toContain('ClientName');
});
