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

const name = { field: 'name', type: 'string', label: 'Name', required: true };
const startDate = { field: 'startDate', type: 'date', label: 'Start Date', required: true, skipCopy: true };
const model = {
    title: 'Items', api: '/items', linkColumn: 'name', tabs: {}, formConfig: {},
    columns: [name, startDate],
    initialValues: { name: '', startDate: '', notes: '' },
    permissions: { add: true, edit: true, delete: false, copy: true },
    getValidationSchema: () => z.object({
        name: z.string().min(1, 'Name: required'),
        startDate: z.unknown().refine(Boolean, 'Start Date: required')
    }),
    navigateBack: false
};
const stepped = (...tabbedColumns) => ({ ...model, formConfig: { showTabbed: true }, tabs: { first: 'First', second: 'Second' }, columns: tabbedColumns });

const renderForm = (override) => render(<Form model={override || model} />);
const findInput = (field) => waitFor(() => { const input = document.querySelector(`input[name="${field}"]`); expect(input).toBeTruthy(); return input; });
const shownFields = () => [...document.querySelectorAll('input')].map(input => input.name);
const click = async (label) => { await act(async () => { fireEvent.click(screen.getByRole('button', { name: label })); }); };

beforeEach(() => {
    vi.clearAllMocks();
    mocks.router.useParams = () => ({ id: '0' });
    window.history.replaceState({}, '', '/items/0');
    mocks.getRecord.mockResolvedValue({ id: '0', record: {}, lookups: {} });
    mocks.saveRecord.mockResolvedValue(true);
    mocks.getLookups.mockResolvedValue([]);
});
afterEach(cleanup);

it('Next holds an invalid step open until its fields are filled', async () => {
    renderForm(stepped({ ...name, tab: 'first' }, { field: 'notes', type: 'string', label: 'Notes', tab: 'second' }));
    await screen.findByRole('button', { name: 'Next' });
    await click('Next');
    expect(shownFields()).toEqual(['name']);
    expect(screen.getByText('Name: required')).toBeTruthy();

    await act(async () => { fireEvent.change(await findInput('name'), { target: { name: 'name', value: 'Weekly check' } }); });
    await click('Next');
    expect(shownFields()).toEqual(['notes']);
});

it('Finish validates the final step', async () => {
    renderForm(stepped({ field: 'notes', type: 'string', label: 'Notes', tab: 'first' }, { ...name, tab: 'second' }));
    await screen.findByRole('button', { name: 'Next' });
    await click('Next');
    await click('Finish');
    expect(mocks.saveRecord).not.toHaveBeenCalled();
    expect(mocks.snackbar.showError).toHaveBeenCalledWith('Name: required', null, 'error');
});

it('read-only forms can navigate past invalid values', async () => {
    mocks.router.useParams = () => ({ id: '7' });
    renderForm({
        ...stepped({ ...name, tab: 'first' }, { field: 'notes', type: 'string', label: 'Notes', tab: 'second' }),
        permissions: { edit: false, delete: true }
    });
    await screen.findByRole('button', { name: 'Next' });
    await click('Next');
    expect(shownFields()).toEqual(['notes']);
    expect(screen.getByRole('button', { name: 'Finish' }).disabled).toBe(true);
});

it('a failed Finish returns to the earlier error and keeps Next available', async () => {
    renderForm({
        ...stepped({ ...name, tab: 'first' }, { field: 'notes', type: 'string', label: 'Notes', tab: 'second' }),
        getValidationSchema: () => z.object({
            name: z.string(),
            notes: z.string()
        }).refine(data => data.notes !== 'require name' || data.name.length > 0, { path: ['name'], message: 'Name: required' })
    });
    await screen.findByRole('button', { name: 'Next' });
    await click('Next');
    await act(async () => { fireEvent.change(await findInput('notes'), { target: { value: 'require name' } }); });
    await click('Finish');
    expect(mocks.saveRecord).not.toHaveBeenCalled();
    expect(shownFields()).toEqual(['name']);
    expect(screen.getByRole('button', { name: 'Next' })).toBeTruthy();
    await act(async () => { fireEvent.change(await findInput('name'), { target: { value: 'Weekly check' } }); });
    await click('Next');
    expect(shownFields()).toEqual(['notes']);
    await click('Finish');
    expect(mocks.saveRecord).toHaveBeenCalledTimes(1);
});

it('waits for asynchronous validation before allowing Next or Back', async () => {
    let pauseValidation = false;
    let releaseValidation;
    renderForm({
        ...stepped({ ...name, tab: 'first' }, { field: 'notes', type: 'string', label: 'Notes', tab: 'second' }),
        tabs: { first: 'First', second: 'Second', third: 'Third' },
        getValidationSchema: () => z.object({
            name: z.string().refine(() => pauseValidation
                ? new Promise(resolve => { releaseValidation = resolve; })
                : true, 'Invalid')
        })
    });
    await screen.findByRole('button', { name: 'Next' });
    await click('Next');
    pauseValidation = true;
    await click('Next');
    expect(screen.getByRole('button', { name: 'Next' }).disabled).toBe(true);
    expect(screen.getByRole('button', { name: 'Back' }).disabled).toBe(true);
    await click('Back');
    expect(shownFields()).toEqual(['notes']);
    await act(async () => { releaseValidation(true); });
    expect(screen.getByRole('button', { name: 'Finish' }).disabled).toBe(false);
});

it('Next skips a configured step without validating its fields', async () => {
    renderForm({
        ...stepped(
            { field: 'skipNotes', type: 'boolean', label: 'Skip notes', tab: 'first', skip: { step: 1 } },
            { field: 'notes', type: 'string', label: 'Notes', tab: 'second' },
            { ...name, tab: 'third' }
        ),
        tabs: { first: 'First', second: 'Second', third: 'Third' },
        initialValues: { skipNotes: true, name: '', notes: '' },
        getValidationSchema: () => z.object({ notes: z.string().min(1, 'Notes: required') })
    });
    await screen.findByRole('button', { name: 'Next' });
    await click('Next');
    expect(shownFields()).toEqual(['name']);
    await click('Back');
    expect(shownFields()).toEqual(['skipNotes']);
});

it('copy clears a skipCopy date and cannot be saved until it is re-entered', async () => {
    mocks.router.useParams = () => ({ id: '0-7' });
    mocks.getRecord.mockResolvedValue({ id: '7', record: { name: 'Weekly check', startDate: '2020-01-15T12:00:00.000Z' }, lookups: {} });
    renderForm();
    await screen.findByRole('button', { name: 'Save' });
    expect((await findInput('startDate')).value).toBe('');

    // Copy also blanks the linkColumn, so name has to be re-entered before the date is the open error.
    await act(async () => { fireEvent.change(await findInput('name'), { target: { name: 'name', value: 'Weekly check copy' } }); });
    await click('Save');
    expect(mocks.saveRecord).not.toHaveBeenCalled();
    expect(mocks.snackbar.showError).toHaveBeenCalledWith('Start Date: required', null, 'error');
});

it('editing the original keeps its saved date', async () => {
    mocks.router.useParams = () => ({ id: '7' });
    mocks.getRecord.mockResolvedValue({ id: '7', record: { name: 'Weekly check', startDate: '2020-01-15T12:00:00.000Z' }, lookups: {} });
    renderForm();
    await screen.findByRole('button', { name: 'Save' });
    expect((await screen.findByDisplayValue('15-Jan-2020')).value).toBe('15-Jan-2020');
});

it('an unparseable date clears the field instead of crashing Next', async () => {
    mocks.router.useParams = () => ({ id: '7' });
    mocks.getRecord.mockResolvedValue({ id: '7', record: { startDate: '2026-03-10T12:00:00.000Z' }, lookups: {} });
    renderForm(stepped({ ...startDate, tab: 'first' }, { field: 'notes', type: 'string', label: 'Notes', tab: 'second' }));
    await screen.findByRole('button', { name: 'Next' });

    const input = await screen.findByDisplayValue('10-Mar-2026');
    fireEvent.change(input, { target: { value: '31-Feb-2026' } });
    fireEvent.blur(input);
    await click('Next');
    expect((await findInput('startDate')).value).toBe('');
    expect(shownFields()).toContain('startDate');
    expect(screen.getByText('Start Date: required')).toBeTruthy();
});

it.each(['resolve', 'reject'])('ignores a late record %s after navigating to another id', async outcome => {
    const first = Promise.withResolvers();
    mocks.getRecord.mockReturnValueOnce(first.promise)
        .mockResolvedValueOnce({ id: '2', record: { name: 'Second' }, lookups: {} });
    mocks.router.useParams = () => ({ id: '1' });
    const view = renderForm();
    const { signal } = mocks.getRecord.mock.calls[0][0];
    mocks.router.useParams = () => ({ id: '2' });
    view.rerender(<Form model={model} />);
    expect(signal.aborted).toBe(true);
    await screen.findByDisplayValue('Second');
    await act(async () => {
        if (outcome === 'reject') first.reject(new Error('Old record failed'));
        else first.resolve({ id: '1', record: { name: 'First' }, lookups: {} });
    });
    expect(screen.getByDisplayValue('Second')).toBeTruthy();
    expect(mocks.snackbar.showErrorCode).not.toHaveBeenCalled();
    expect(mocks.router.navigate).not.toHaveBeenCalled();
    view.unmount();
    expect(mocks.getRecord.mock.calls[1][0].signal.aborted).toBe(true);
});
