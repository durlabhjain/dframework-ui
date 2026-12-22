import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';
import Form from '../src/lib/components/Form/Form.js';

const mocks = vi.hoisted(() => ({
    getRecord: vi.fn(), saveRecord: vi.fn(), deleteRecord: vi.fn(), getLookups: vi.fn(),
    router: { navigate: vi.fn(), useParams: () => ({ id: '7' }), pathname: '/items/7' },
    context: { stateData: { userData: {} }, buildUrl: x => x, setPageTitle: vi.fn(), getApiEndpoint: () => '/api' },
    snackbar: { showMessage: vi.fn(), showError: vi.fn(), showErrorCode: vi.fn() },
    translation: { tTranslate: x => x, tOpts: {}, translate: false }
}));
vi.mock('../src/lib/components/useRouter/StateProvider', () => ({ useRouter: () => mocks.router, useStateContext: () => mocks.context }));
vi.mock('../src/lib/components/SnackBar', () => ({ useSnackbar: () => mocks.snackbar }));
vi.mock('../src/lib/hooks/useModelTranslation', () => ({ useModelTranslation: () => mocks.translation }));
vi.mock('../src/lib/components/Grid/crud-helper', () => ({ getRecord: mocks.getRecord, saveRecord: mocks.saveRecord, deleteRecord: mocks.deleteRecord, getLookups: mocks.getLookups }));
vi.mock('../src/lib/components/Grid/httpRequest', () => ({ default: vi.fn(), transport: vi.fn(), DATA_PARSERS: { json: x => x } }));
vi.mock('../src/lib/components/PageTitle', () => ({ default: () => null }));
vi.mock('../src/lib/components/Dialog', () => ({ ConfirmDialog: () => null }));
vi.mock('../src/lib/components/Form/relations', () => ({ default: () => <div data-testid="relations" /> }));

const model = {
    title: 'Items', api: 'item', idProperty: 'ItemId', columns: [{ field: 'name', type: 'string', label: 'Name' }],
    initialValues: {}, permissions: { add: true, edit: true, delete: false }, formConfig: {},
    getValidationSchema: () => undefined
};
const editRoute = (id = '7') => { mocks.router.useParams = () => ({ id }); mocks.router.pathname = `/items/${id}`; window.history.replaceState({}, '', `/items/${id}`); };

beforeEach(() => {
    vi.clearAllMocks();
    editRoute('7');
    mocks.getRecord.mockResolvedValue({ id: '7', record: { name: 'Example' }, lookups: {} });
    mocks.saveRecord.mockResolvedValue({ data: { ItemId: 42, name: 'Example' } });
    mocks.getLookups.mockResolvedValue([]);
});
afterEach(cleanup);

it('Save keeps the form open and Save & Close returns to the list', async () => {
    render(<Form model={model} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Save' }));
    await waitFor(() => expect(mocks.saveRecord).toHaveBeenCalledTimes(1));
    expect(mocks.router.navigate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Save & Close' }));
    await waitFor(() => expect(mocks.router.navigate).toHaveBeenCalledWith('/items'));
});

it('Save on a new record reopens it on the saved id so its tabs become available', async () => {
    editRoute('0');
    mocks.getRecord.mockResolvedValue({ id: '0', record: {}, lookups: {} });
    render(<Form model={{ ...model, relations: ['child'] }} />);
    expect(screen.queryByTestId('relations')).toBeNull();
    fireEvent.click(await screen.findByRole('button', { name: 'Save' }));
    await waitFor(() => expect(mocks.router.navigate).toHaveBeenCalledWith('/items/42'));
});

it('Save on a new record carries the list state snapshot to the saved record', async () => {
    editRoute('0');
    window.history.replaceState({}, '', '/items/0?ls=abc');
    mocks.getRecord.mockResolvedValue({ id: '0', record: {}, lookups: {} });
    render(<Form model={model} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Save' }));
    await waitFor(() => expect(mocks.router.navigate).toHaveBeenCalledWith('/items/42?ls=abc'));
});

it.each([
    ['navigateBack false', { navigateBack: false }, {}],
    ['a detail panel', {}, { detailPanelId: 5 }]
])('hides Save & Close for %s and still saves in place', async (_label, modelOverrides, props) => {
    render(<Form model={{ ...model, ...modelOverrides }} {...props} />);
    await screen.findByRole('button', { name: 'Save' });
    expect(screen.queryByRole('button', { name: 'Save & Close' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(mocks.saveRecord).toHaveBeenCalledTimes(1));
    expect(mocks.router.navigate).not.toHaveBeenCalled();
});

it.each([
    ['Save', 'Save & Close'],
    ['Save & Close', 'Save']
])('spins %s alone while it saves, so the form says which ending is in flight', async (clicked, other) => {
    let finishSave;
    mocks.saveRecord.mockReturnValue(new Promise(resolve => { finishSave = () => resolve({ data: { ItemId: 7 } }); }));
    render(<Form model={model} />);
    const clickedButton = await screen.findByRole('button', { name: clicked });
    const otherButton = screen.getByRole('button', { name: other });
    fireEvent.click(clickedButton);
    await waitFor(() => expect(clickedButton.getAttribute('data-loading')).toBe('true'));
    expect(otherButton.getAttribute('data-loading')).toBe(null);
    expect(otherButton.disabled).toBe(true);
    finishSave();
    await waitFor(() => expect(clickedButton.getAttribute('data-loading')).toBe(null));
});
