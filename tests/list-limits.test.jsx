import { afterEach, expect, it, vi } from 'vite-plus/test';
import request from '../src/lib/components/Grid/httpRequest.js';
import { ERROR_CODES, SERVER_LIMIT_CODES, resolveLimitMessage } from '../src/lib/errors.js';

afterEach(() => { vi.unstubAllGlobals(); });

const stubResponse = (status, body, contentType) => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), {
        status, headers: { 'content-type': contentType }
    })));
};

it('passes the server limit code and limit through a 400 list response', async () => {
    stubResponse(400, { success: false, info: 'start + limit exceeds ListSizeLimit (10000). Narrow the filters and retry.', moreInfo: { code: 'list-limit-exceeded', limit: 10000 } }, 'application/json');
    const result = await request({ url: '/x.ashx', jsonPayload: true });
    expect(result).toMatchObject({ error: true, status: 400, code: 'list-limit-exceeded', limit: 10000 });
});

it('reads the code from a JSON body served as text', async () => {
    stubResponse(400, { moreInfo: { code: 'export-limit-exceeded', limit: 60000 } }, 'text/html');
    const result = await request({ url: '/x.ashx', jsonPayload: true });
    expect(result).toMatchObject({ error: true, code: 'export-limit-exceeded', limit: 60000 });
});

it('leaves other errors without a code', async () => {
    stubResponse(400, { info: 'Unsupported filter comparison' }, 'application/json');
    const result = await request({ url: '/x.ashx', jsonPayload: true });
    expect(result.code).toBeUndefined();
    expect(result.message).toBe('Unsupported filter comparison');
});

it('maps server codes and formats the limit in the message', () => {
    expect(SERVER_LIMIT_CODES['list-limit-exceeded']).toBe(ERROR_CODES.LIST_LIMIT_EXCEEDED);
    expect(resolveLimitMessage(ERROR_CODES.EXPORT_LIMIT_EXCEEDED, 60000)).toBe(`Cannot export more than ${(60000).toLocaleString()} records. Apply filters to narrow the results.`);
    const t = vi.fn((key, options) => `${key}:${options.limit}:${options.defaultValue.length > 0}`);
    expect(resolveLimitMessage(ERROR_CODES.LIST_LIMIT_EXCEEDED, 10000, t)).toBe(`error.list_limit_exceeded:${(10000).toLocaleString()}:true`);
});
