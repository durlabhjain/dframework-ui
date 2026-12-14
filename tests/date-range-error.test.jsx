import { cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vite-plus/test';
import request from '../src/lib/components/Grid/httpRequest.js';
import { ERROR_CODES, ERROR_MESSAGES } from '../src/lib/errors.js';
import Grid from '../src/lib/components/Grid/index.js';

// What AssetPurity.ashx returns when the Image Date/Time filter falls outside the
// main range: JSON the legacy router serves as text/html for grid requests (#78053).
const dateRangeBody = {
    success: false,
    code: 'INVALID_DATE_RANGE',
    message: 'error.invalid-date-range',
    info: 'The PurityDateTime start date must not be after its end date.',
    maxRangeDays: 30
};

const stubResponse = (status, body, contentType) => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), {
        status, headers: { 'content-type': contentType }
    })));
};

const mocks = vi.hoisted(() => ({
    snackbar: { showMessage: vi.fn(), showErrorCode: vi.fn() },
    context: {
        stateData: { userData: {} },
        getApiEndpoint: () => '',
        buildUrl: (url) => url,
        setPageTitle: vi.fn(),
        formatDate: vi.fn()
    },
    router: { navigate: vi.fn(), getParams: {}, useParams: () => ({}), pathname: '/images' },
    // Stands in for the live dbo.Translation row for this key.
    translation: {
        tTranslate: (text) => (text === 'error.invalid-date-range' ? 'Invalid date range please check' : text),
        tOpts: {},
        translate: false
    }
}));
vi.mock('../src/lib/components/useRouter/StateProvider', () => ({
    useStateContext: () => mocks.context,
    useRouter: () => mocks.router
}));
vi.mock('../src/lib/components/SnackBar', () => ({ useSnackbar: () => mocks.snackbar }));
vi.mock('../src/lib/hooks/useModelTranslation', () => ({ useModelTranslation: () => mocks.translation }));
vi.mock('@mui/icons-material', () => ({ GridOn: () => null, Code: () => null, Language: () => null, TableChart: () => null, DataObject: () => null }));
vi.mock('../src/lib/components/PageTitle', () => ({ default: () => null }));

const model = {
    title: 'Images', api: '/Controllers/AssetPurity.ashx', readOnly: true, idProperty: 'id',
    columns: [{ field: 'PurityDateTime', label: 'Image Date/Time', type: 'dateTime' }],
    permissions: { add: false, edit: false, delete: false },
    updatePageTitle: false, showHeaderFilters: false
};

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

it('reads the message from a date-range error body served as text', async () => {
    stubResponse(400, dateRangeBody, 'text/html');
    const result = await request({ url: '/Controllers/AssetPurity.ashx', jsonPayload: true });
    expect(result).toMatchObject({ error: true, status: 400, message: 'error.invalid-date-range' });
});

it('reads the message from a date-range error body served as JSON', async () => {
    stubResponse(400, dateRangeBody, 'application/json');
    const result = await request({ url: '/Controllers/AssetPurity.ashx', jsonPayload: true });
    expect(result.message).toBe('error.invalid-date-range');
});

it('falls back to a generic message when the body carries no readable message', async () => {
    stubResponse(400, { success: false, maxRangeDays: 30 }, 'text/html');
    const result = await request({ url: '/Controllers/AssetPurity.ashx', jsonPayload: true });
    expect(result.message).toBe(ERROR_MESSAGES[ERROR_CODES.AN_ERROR_OCCURRED]);
    expect(result.message).not.toContain('maxRangeDays');
});

it('keeps a plain-text error body as the message', async () => {
    stubResponse(400, 'Filter column is not allowed', 'text/plain');
    const result = await request({ url: '/Controllers/AssetPurity.ashx', jsonPayload: true });
    expect(result.message).toBe('Filter column is not allowed');
});

it('shows the translated date-range message in the grid toast, never the raw JSON', async () => {
    stubResponse(400, dateRangeBody, 'text/html');
    render(<Grid model={model} />);
    await waitFor(() => expect(mocks.snackbar.showErrorCode).toHaveBeenCalled());
    const [code, detail] = mocks.snackbar.showErrorCode.mock.calls.at(-1);
    expect(code).toBe(ERROR_CODES.DATA_LOAD_FAILED);
    expect(detail).toBe('Invalid date range please check');
    expect(detail).not.toContain('INVALID_DATE_RANGE');
});
