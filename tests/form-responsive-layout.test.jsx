import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';
import * as yup from 'yup';
import Form from '../src/lib/components/Form/Form.js';

const mocks = vi.hoisted(() => ({
    getRecord: vi.fn(), saveRecord: vi.fn(), deleteRecord: vi.fn(), transport: vi.fn(), getLookups: vi.fn(),
    router: { navigate: vi.fn(), useParams: () => ({ id: '0' }), pathname: '/clients/0' },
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
vi.mock('../src/lib/components/Dialog', () => ({ DialogComponent: () => null }));
vi.mock('../src/lib/components/Form/relations', () => ({ default: () => null }));

// Resolves the width queries MUI builds from theme breakpoints and the max-height query the
// layout builds from its own estimated height.
const originalMatchMedia = window.matchMedia;
const setViewport = (width, height) => {
    window.matchMedia = (query) => {
        const bound = (axis, kind) => {
            const found = new RegExp(`${kind}-${axis}:\\s*([\\d.]+)px`).exec(query);
            return found ? Number(found[1]) : null;
        };
        const [maxW, minW, maxH] = [bound('width', 'max'), bound('width', 'min'), bound('height', 'max')];
        const matches = (maxW === null || width <= maxW) && (minW === null || width >= minW)
            && (maxH === null || height <= maxH);
        return {
            matches, media: query, onchange: null,
            addListener() { }, removeListener() { }, addEventListener() { }, removeEventListener() { }, dispatchEvent: () => false
        };
    };
};
const sections = (count, perSection) => {
    const tabs = {}, columns = [];
    for (let section = 0; section < count; section++) {
        const key = `s${section}`;
        tabs[key] = `Section ${section}`;
        for (let row = 0; row < perSection; row++) columns.push(field(`s${section}f${row}`, key));
    }
    return { tabs, columns };
};

const field = (name, tab) => ({ field: name, type: 'string', label: name, tab });
const model = {
    title: 'Clients', api: '/clients', linkColumn: 'clientCode',
    tabs: { general: 'General Information', business: 'Business Information' },
    formConfig: { showGrouped: true },
    columns: [field('clientCode', 'general'), field('clientName', 'general'), field('taxId', 'business')],
    initialValues: { clientCode: '', clientName: '', taxId: '' },
    permissions: { add: true, edit: true, delete: false, copy: false },
    getValidationSchema: () => yup.object({}),
    navigateBack: false
};

const renderForm = (override) => render(<LocalizationProvider dateAdapter={AdapterDayjs}><Form model={override || model} /></LocalizationProvider>);
const shownFields = () => [...document.querySelectorAll('input')].map(input => input.name);
const settled = () => waitFor(() => expect(document.querySelector('input')).toBeTruthy());
const click = async (name) => { await act(async () => { fireEvent.click(screen.getByRole('button', { name })); }); };

beforeEach(() => {
    vi.clearAllMocks();
    mocks.router.useParams = () => ({ id: '0' });
    window.history.replaceState({}, '', '/clients/0');
    mocks.getRecord.mockResolvedValue({ id: '0', record: {}, lookups: {} });
    mocks.saveRecord.mockResolvedValue(true);
    mocks.getLookups.mockResolvedValue([]);
    setViewport(1920, 1080);
});
afterEach(() => {
    cleanup();
    window.matchMedia = originalMatchMedia;
});

const long = sections(8, 12);
const longModel = (formConfig) => ({ ...model, ...long, formConfig: { showGrouped: true, autoStep: true, ...formConfig } });
const fieldsOf = (from, to) => long.columns.slice(from, to).map(column => column.field);

it('keeps a short grouped form whole, even on a small screen', async () => {
    setViewport(430, 900);
    renderForm();
    await settled();
    expect(shownFields()).toEqual(['clientCode', 'clientName', 'taxId']);
    expect(screen.getByText('General Information')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
});

it('steps a long grouped form on a desktop screen it cannot fill', async () => {
    renderForm(longModel());
    await settled();
    expect(shownFields()).toEqual(fieldsOf(0, 12));
    expect(screen.getByRole('button', { name: 'Next' })).toBeTruthy();
});

it('keeps the same long form whole on a screen tall enough to show it', async () => {
    setViewport(1920, 9000);
    renderForm(longModel());
    await settled();
    expect(shownFields()).toHaveLength(long.columns.length);
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
});

it('walks the long form section by section', async () => {
    renderForm(longModel());
    await settled();
    await click('Next');
    expect(shownFields()).toEqual(fieldsOf(12, 24));
});

it('stays whole unless the model opts in to automatic stepping', async () => {
    renderForm(longModel({ autoStep: undefined }));
    await settled();
    expect(shownFields()).toHaveLength(long.columns.length);
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
});

it('never steps a grouped form that has a single section', async () => {
    setViewport(430, 900);
    const single = sections(1, 40);
    renderForm({ ...model, ...single, formConfig: { showGrouped: true, autoStep: true } });
    await settled();
    expect(shownFields()).toHaveLength(40);
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
});

it('leaves an explicit stepper model stepped however tall the screen is', async () => {
    setViewport(1920, 9000);
    renderForm({ ...model, formConfig: { showTabbed: true } });
    await settled();
    expect(shownFields()).toEqual(['clientCode', 'clientName']);
    expect(screen.getByRole('button', { name: 'Next' })).toBeTruthy();
    // An explicit stepper keeps its existing look; only auto-stepped forms get the compact titles.
    expect(document.querySelector('.MuiStepper-alternativeLabel')).toBeNull();
});

it('gives an auto-stepped form compact step titles under their markers', async () => {
    renderForm(longModel());
    await settled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeTruthy();
    expect(document.querySelector('.MuiStepper-alternativeLabel')).not.toBeNull();
});
