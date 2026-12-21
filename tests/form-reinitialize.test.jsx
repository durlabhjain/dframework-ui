import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';
import { z } from 'zod';
import Form from '../src/lib/components/Form/Form.js';

const mocks = vi.hoisted(() => ({
    getRecord: vi.fn(), saveRecord: vi.fn(), deleteRecord: vi.fn(), transport: vi.fn(), getLookups: vi.fn(),
    router: { navigate: vi.fn(), useParams: () => ({ id: '0' }), pathname: '/items/0' },
    context: { stateData: { userData: {}, dateTime: {} }, buildUrl: x => x, setPageTitle: vi.fn(), getApiEndpoint: () => '/api', systemDateTimeFormat: () => 'DD-MMM-YYYY' },
    snackbar: { showMessage: vi.fn(), showError: vi.fn(), showErrorCode: vi.fn() },
    translation: { tTranslate: x => x, tOpts: {}, translate: false }
}));
vi.mock('../src/lib/components/useRouter/StateProvider', () => ({ useRouter: () => mocks.router, useStateContext: () => mocks.context }));
vi.mock('../src/lib/components/SnackBar', () => ({ useSnackbar: () => mocks.snackbar }));
vi.mock('../src/lib/hooks/useModelTranslation', () => ({ useModelTranslation: () => mocks.translation }));
vi.mock('../src/lib/components/Grid/crud-helper', () => ({ getRecord: mocks.getRecord, saveRecord: mocks.saveRecord, deleteRecord: mocks.deleteRecord, getLookups: mocks.getLookups }));
vi.mock('../src/lib/components/Grid/httpRequest', () => ({ default: vi.fn(), transport: mocks.transport, DATA_PARSERS: { json: x => x } }));
vi.mock('../src/lib/components/PageTitle', () => ({ default: () => null }));
vi.mock('../src/lib/components/Dialog', () => ({ ConfirmDialog: () => null }));
vi.mock('../src/lib/components/Form/relations', () => ({ default: () => null }));

const model = {
    title: 'Items', api: '/items', linkColumn: 'name', tabs: {}, formConfig: {},
    columns: [{ field: 'name', type: 'string', label: 'Name' }, { field: 'amount', type: 'number', label: 'Amount' }],
    initialValues: { name: '', amount: null },
    permissions: { add: true, edit: true },
    getValidationSchema: () => z.looseObject({}),
    navigateBack: false
};
const input = (field) => waitFor(() => { const node = document.querySelector(`input[name="${field}"]`); expect(node).toBeTruthy(); return node; });
const type = async (field, value) => { await act(async () => { fireEvent.change(await input(field), { target: { name: field, value } }); }); };
const save = async () => { await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Save' })); }); };
const saved = () => mocks.saveRecord.mock.calls.at(-1)[0].values;

beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState({}, '', '/items/0');
    mocks.getRecord.mockResolvedValue({ id: '0', record: {}, lookups: {} });
    mocks.saveRecord.mockResolvedValue(true);
});
afterEach(cleanup);

it('saves the latest base save data, also after the user has edited the form', async () => {
    const view = render(<Form model={model} baseSaveData={{ ParentId: 1 }} />);
    await input('name');
    await act(async () => { view.rerender(<Form model={model} baseSaveData={{ ParentId: 2 }} />); });
    await save();
    expect(saved()).toMatchObject({ ParentId: 2 });

    await type('name', 'Edited');
    await act(async () => { view.rerender(<Form model={model} baseSaveData={{ ParentId: 3 }} />); });
    await save();
    expect(saved()).toMatchObject({ name: 'Edited', ParentId: 3 });
});

it('saves a value a custom field pushes through onChange and keeps the user edits', async () => {
    const Layout = ({ form, onChange }) => <>
        <input name="name" value={form.values.name ?? ''} onChange={form.handleChange} />
        <button type="button" onClick={() => onChange({ target: { name: 'picked', value: 42 } })}>Pick</button>
    </>;
    render(<Form model={model} Layout={Layout} />);
    await type('name', 'Edited');
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Pick' })); });
    await save();
    expect(saved()).toMatchObject({ name: 'Edited', picked: 42 });
});

it.each([['1.50', 1.5], ['1.', 1], ['-0', 0], ['', null]])('saves the number text %j as %j', async (text, expected) => {
    const Layout = ({ form }) => <button type="button" onClick={() => form.setFieldValue('amount', text)}>Set</button>;
    render(<Form model={model} Layout={Layout} />);
    await act(async () => { fireEvent.click(await screen.findByRole('button', { name: 'Set' })); });
    await save();
    expect(saved().amount).toBe(expected);
});

it('calls a disabled function with the form, which also carries form, formik and isAdd', async () => {
    const disabled = vi.fn(() => true);
    render(<Form model={{ ...model, columns: [{ field: 'name', type: 'string', label: 'Name', disabled }] }} />);
    await input('name');
    const argument = disabled.mock.calls.at(-1)[0];
    expect(argument.values).toMatchObject({ name: '' });
    expect(argument.form.values).toBe(argument.values);
    expect(argument.formik).toBe(argument.form);
    expect(argument.isAdd).toBe(true);
});
