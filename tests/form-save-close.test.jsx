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
vi.mock('../src/lib/components/Dialog', () => ({ DialogComponent: () => null }));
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

it('sticks the action bar to the top, at the offset the app needs under its own header', async () => {
    render(<Form model={{ ...model, formConfig: { stickyActionsTop: 64 } }} />);
    const actions = (await screen.findByRole('button', { name: 'Save' })).parentElement;
    expect(getComputedStyle(actions).position).toBe('sticky');
    expect(getComputedStyle(actions).top).toBe('64px');
});

it('leaves the action bar in the page flow when stickyActions is off', async () => {
    render(<Form model={{ ...model, formConfig: { stickyActions: false } }} />);
    const actions = (await screen.findByRole('button', { name: 'Save' })).parentElement;
    expect(getComputedStyle(actions).position).not.toBe('sticky');
});
