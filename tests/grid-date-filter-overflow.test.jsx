import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';
import Grid from '../src/lib/components/Grid/index.js';

const mocks = vi.hoisted(() => ({
    request: vi.fn(), getList: vi.fn(),
    snackbar: { showMessage: vi.fn(), showErrorCode: vi.fn() },
    context: { stateData: { userData: {}, dateTime: {} }, systemDateTimeFormat: () => 'MM/DD/YYYY hh:mm:ss',
        getApiEndpoint: () => '', buildUrl: x => x, setPageTitle: vi.fn(), formatDate: vi.fn() },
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

const model = {
    title: 'Items', api: '/items', readOnly: true, updatePageTitle: false, showHeaderFilters: false,
    columns: [{ field: 'CreatedOn', label: 'Created On', type: 'dateTime' }, { field: 'name', type: 'string' }]
};
beforeEach(() => { vi.clearAllMocks(); mocks.getList.mockResolvedValue({ records: [{ id: 1, name: 'a' }], recordCount: 1, lookups: {} }); });
afterEach(cleanup);

// The picker keeps its text in a button, which does not clip: without the rule the format spills
// out of the box and over the calendar icon beside it.
it('keeps the date filter text inside its box', async () => {
    render(<Grid model={model} apiRef={{ current: null }} />);
    await waitFor(() => expect(mocks.getList).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: /^filters$/i }));
    const row = await waitFor(() => {
        const found = document.querySelector('.df-grid-dialog-row');
        if (!found) throw new Error('no filter row');
        return found;
    });
    const control = row.querySelector('.mantine-Input-input[data-dates-input]');
    expect(control).toBeTruthy();
    expect(control.textContent).toBe('MM/DD/YYYY hh:mm:ss');
    const css = [...document.querySelectorAll('style')].map(style => style.textContent).join('');
    expect(css).toContain('[data-grid-engine] .mantine-Input-input[data-dates-input] { overflow:hidden; white-space:nowrap }');
    expect(css).toContain('text-overflow:ellipsis');
});
