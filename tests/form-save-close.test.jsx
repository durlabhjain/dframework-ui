import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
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

it.each([
    ['a bare id', { data: 42 }, '/items/42'],
    ['no id', { success: true }, '/items']
])('Save on a new record never leaves it new when the answer holds %s', async (_label, answer, target) => {
    editRoute('0');
    mocks.getRecord.mockResolvedValue({ id: '0', record: {}, lookups: {} });
    mocks.saveRecord.mockResolvedValue(answer);
    render(<Form model={model} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Save' }));
    await waitFor(() => expect(mocks.router.navigate).toHaveBeenCalledWith(target));
});

it('keeps saved values when a custom field pushes another one after Save', async () => {
    const Layout = ({ form, onChange }) => <>
        <input aria-label="Name" name="name" value={form.values.name ?? ''} onChange={form.handleChange} />
        <button type="button" onClick={() => onChange({ target: { name: 'picked', value: 5 } })}>Pick</button>
    </>;
    render(<Form model={model} Layout={Layout} />);
    fireEvent.change(await screen.findByLabelText('Name'), { target: { value: 'Changed' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(mocks.snackbar.showMessage).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: 'Pick' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(mocks.saveRecord).toHaveBeenCalledTimes(2));
    expect(mocks.saveRecord.mock.calls[1][0].values).toMatchObject({ name: 'Changed', picked: 5 });
});

it('ignores the submit of a form inside the record form', async () => {
    const Layout = () => <form aria-label="Inner" onSubmit={event => event.preventDefault()}><button type="submit">Go</button></form>;
    render(<Form model={model} Layout={Layout} />);
    fireEvent.submit(await screen.findByRole('form', { name: 'Inner' }));
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(mocks.saveRecord).not.toHaveBeenCalled();
});

it.each(['Save', 'Save & Close'])('reports a late %s but leaves the record opened since alone', async action => {
    let finish;
    const saved = vi.fn();
    mocks.saveRecord.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
    const Layout = ({ form }) => <span>{form.values.name}</span>;
    const view = render(<Form model={model} Layout={Layout} onSaveSuccess={saved} />);
    fireEvent.click(await screen.findByRole('button', { name: action }));
    await waitFor(() => expect(mocks.saveRecord).toHaveBeenCalledOnce());
    editRoute('8');
    mocks.getRecord.mockResolvedValue({ id: '8', record: { name: 'Second' }, lookups: {} });
    view.rerender(<Form model={model} Layout={Layout} />);
    await screen.findByText('Second');
    await act(async () => finish({ data: { ItemId: 7 } }));
    expect(saved).toHaveBeenCalledOnce();
    expect(mocks.snackbar.showMessage).toHaveBeenCalledOnce();
    expect(screen.getByText('Second')).toBeTruthy();
    expect(mocks.router.navigate).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Save' }).disabled).toBe(false);
});

it('shows the error of a save that fails after the form was closed', async () => {
    let fail;
    mocks.saveRecord.mockReturnValueOnce(new Promise((_resolve, reject) => { fail = reject; }));
    const view = render(<Form model={model} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Save' }));
    await waitFor(() => expect(mocks.saveRecord).toHaveBeenCalledOnce());
    view.unmount();
    await act(async () => fail(new Error('Refused')));
    expect(mocks.snackbar.showErrorCode).toHaveBeenCalledWith(expect.anything(), 'Refused');
});
