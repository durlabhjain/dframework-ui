import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';
import Grid from '../src/lib/components/Grid/index.js';

const mocks = vi.hoisted(() => ({
    gridProps: null, request: vi.fn(), getList: vi.fn(),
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
vi.mock('../src/lib/components/Grid/TanStackGrid', async (importOriginal) => {
    const actual = await importOriginal();
    return { ...actual, default: props => {
        mocks.gridProps = props;
        return <actual.default {...props} disableVirtualization />;
    } };
});

globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };

const row = { id: 7, name: 'Record' };
const model = {
    title: 'Items', api: '/items', showHistory: false,
    columns: [{ field: 'id', type: 'number' }, { field: 'name', type: 'string', width: 150 }],
    permissions: { add: false, edit: false, delete: false, copy: false }, updatePageTitle: false,
    showHeaderFilters: true
};
beforeEach(() => { vi.clearAllMocks(); sessionStorage.clear(); window.history.replaceState({}, '', '/items'); });
afterEach(cleanup);

it('leaves "is any of" to the filter panel, and offers the rest on the column menu', async () => {
    mocks.getList.mockResolvedValue({ records: [row], recordCount: 1 });
    render(<Grid model={model} />);
    await screen.findByText('Record');
    fireEvent.click(screen.getByRole('button', { name: /name Menu/i }));
    const menu = await waitFor(() => {
        const found = document.querySelector('.df-grid-column-menu');
        if (!found) throw new Error('menu did not open');
        return found;
    });
    const entries = [...menu.querySelectorAll('button')].map(button => button.textContent);
    // The header box cannot show a list of values, so the menu does not offer the operator for one.
    expect(entries).not.toContain('Is any of');
    expect(entries).toContain('Contains');
    fireEvent.click([...menu.querySelectorAll('button')].find(button => button.textContent === 'Contains'));
    await waitFor(() => expect(document.querySelector('thead input[aria-label=name]').placeholder).toBe('Contains'));
});
