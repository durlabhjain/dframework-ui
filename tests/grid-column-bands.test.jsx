import { FrameworkProvider } from '../src/lib/theme';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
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

const model = {
    title: 'Images', api: '/images', readOnly: true, preferenceId: null,
    columns: [
        { field: 'capturedOn', type: 'string', headerName: 'Captured' },
        { field: 'compliance', type: 'number', headerName: 'Compliance' },
        { field: 'outOfStock', type: 'number', headerName: 'OOS' },
        { field: 'own', type: 'number', headerName: 'Own' }
    ],
    columnGroupingModel: [
        { groupId: 'portfolio', headerName: 'Target Portfolio', headerAlign: 'center', children: [{ field: 'compliance' }, { field: 'outOfStock' }] },
        { groupId: 'shelf', headerName: 'Share of Shelf', children: [{ field: 'own' }] }
    ],
    permissions: { add: false, edit: false, delete: false },
    updatePageTitle: false, showHeaderFilters: false
};

beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    window.history.replaceState({}, '', '/items');
    mocks.request.mockResolvedValue({ preferences: [] });
    mocks.getList.mockResolvedValue({ records: [], recordCount: 0 });
});
afterEach(cleanup);

it('centres a column band that asks for it and spans its own children', async () => {
    render(<Grid model={model} />, { wrapper: TestTheme });
    await waitFor(() => expect(mocks.getList).toHaveBeenCalled());

    const band = await screen.findByText('Target Portfolio');
    expect(band.tagName).toBe('TH');
    expect(band.getAttribute('colspan')).toBe('2');
    expect(band.style.textAlign).toBe('center');

    // A band without headerAlign keeps the header's default alignment.
    const plain = screen.getByText('Share of Shelf');
    expect(plain.style.textAlign).toBe('start');
});
