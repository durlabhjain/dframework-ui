import request, { DATA_PARSERS, getErrorMessage } from "./httpRequest";
import { hasMultiplier, toStoredUnit } from "./columnMultiplier";

const dateDataTypes = ['date', 'dateTime'];
const lookupDataTypes = ['singleSelect'];
const exportDefaultLimit = 1_000_000;
const reversedComparisons = { '>': '<', '>=': '<=', '<': '>', '<=': '>=' };

function shouldApplyFilter(filter) {
    const { operator, value, type } = filter;

    const isUnaryOperator = ["isEmpty", "isNotEmpty"].includes(operator);
    const hasValidValue = value !== undefined &&
        value !== null &&
        (value !== '' || (type === 'number' && value === 0) || (type === 'boolean' && value === false));

    return isUnaryOperator || hasValidValue;
}

/**
 * Parses supported date strings into a JavaScript Date object.
 * @param {*} value - The input value to parse as a date when it is a string.
 * Supported handling:
 * - Compact: "YYYYMMDDHHmmssSSS" (e.g., "20260413104406000")
 * - Non-compact strings are parsed through the ISO branch:
 *   - `utc === true`: parsed via `new Date(value)`
 *   - `utc === false`: if the input ends with `Z`, parses `new Date(value.slice(0, -1))` to treat UTC input as local wall-clock time
 *   - otherwise parses via `new Date(value)` and returns the original value if parsing is invalid
 * @param {boolean} [utc=false] - If true, preserves UTC-instant behavior for supported UTC inputs.
 * If false, supported UTC strings are interpreted as local wall-clock date/time.
 * @returns {*} - Returns the original value for non-string inputs, null for empty strings, a Date object for successfully parsed strings, the original string when parsing fails in the final non-UTC fallback branch, or an Invalid Date object in branches that directly return `new Date(...)` for an invalid date string.
 * @example
 * dateParser("20260413104406000", true); 
 * @example
 * dateParser("2026-04-13T10:44:06.000Z", false);
 */
const dateParser = (value, utc = false) => {
    // Validation: Return original value if it's not a string or is undefined/null
    if (typeof value !== 'string' || value === undefined || value === null) {
        return value;
    }

    // Handle empty strings
    if (value.length === 0) {
        return null;
    }

    // Handle "Compact" Format (YYYYMMDDHHmmssSSS)
    if (value.length === 17) {
        const year = +value.slice(0, 4);
        const month = +value.slice(4, 6) - 1; // Months are 0-indexed in JS Date
        const day = +value.slice(6, 8);
        const hour = +value.slice(8, 10);
        const min = +value.slice(10, 12);
        const sec = +value.slice(12, 14);
        const ms = +value.slice(14, 17);

        if (utc) {
            // Create Date as UTC, which the browser automatically localizes
            return new Date(Date.UTC(year, month, day, hour, min, sec, ms));
        }
        // Create Date using system local time
        return new Date(year, month, day, hour, min, sec, ms);
    }

    // Handle non-compact string inputs (including ISO-like formats)
    if (utc) {
        // Standard behavior: 'Z' suffix indicates UTC
        return new Date(value);
    }

    if (value.endsWith('Z')) {
        // Slice off the 'Z' to force the constructor to treat it as local time
        return new Date(value.slice(0, -1));
    }

    const parsedValue = new Date(value);
    return Number.isNaN(parsedValue.getTime()) ? value : parsedValue;
};

/**
 * Executes the createRequestPayload hook if defined on the model.
 * This helper consolidates the duplicate pattern of building context and calling the hook.
 *
 * @param {Object} model - The UiModel instance
 * @param {Object} context - The context object containing request parameters (url, where, requestData, etc.)
 * @returns {Promise<Object>} The potentially modified context object
 */
async function executeRequestHook(model, context) {
    if (typeof model.createRequestPayload === 'function') {
        await model.createRequestPayload(context);
    }
    const method = String(context.method ?? '').toUpperCase();
    const data = {
        url: context.url,
        method: context.method,
        jsonPayload: context.jsonPayload,
        dataParser: context.dataParser,
        signal: context.signal,
        responseType: context.responseType,
        columns: context.columns
    };
    if (method !== 'GET' && method !== 'HEAD') {
        data.params = context.params ?? { ...context.requestData, where: context.where };
    }

    return data;
}

/**
 * Executes the parseResponsePayload hook if defined on the model and action is supported.
 * This helper consolidates the duplicate pattern of checking and calling the response hook.
 *
 * @param {Object} model - The UiModel instance
 * @param {string} action - The action being performed (list, load, lookups, etc.)
 * @param {Object} responseData - The response from the API
 * @param {Object} context - Additional context to pass to the hook (dateColumns, props, etc.)
 * @returns {Promise<Object>} The potentially transformed response data
 */
async function executeResponseHook({ model, action, responseData, context = {} }) {
    if (typeof model.parseResponsePayload === 'function' &&
        model.parseResponseActions?.includes(action)) {
        return await model.parseResponsePayload({
            responseData,
            model,
            action,
            ...context
        });
    }
    return responseData;
}

/**
 * Validates the response and throws an error if the response indicates failure.
 * This helper consolidates the duplicate error checking pattern.
 *
 * @param {Object} response - The response object to validate
 * @param {string} defaultMessage - The default error message if none is provided
 * @throws {Error} If the response contains an error or success is false
 */
function validateResponse(response, defaultMessage) {
    if (response?.error || response?.success === false) {
        const error = new Error(getErrorMessage(response) || defaultMessage);
        if (response.code) {
            error.code = response.code;
            error.limit = response.limit;
        }
        throw error;
    }
}

const buildRequestData = ({ gridColumns, page, pageSize, sortModel, filterModel, baseFilters, action = 'list', extraParams = {}, model, api }) => {
    const isElasticExport = action === 'export' && model.isElasticExport === true;

    const lookups = [];
    const seenLookups = new Set();
    const lookupWithDeps = []; // for backward compatibility having two lookups arrays
    const dateColumns = [];
    gridColumns.forEach(({ lookup, type, field, localize = false, dependsOn }) => {
        if (dateDataTypes.includes(type)) {
            dateColumns.push({ field, localize });
        }
        if (!lookup) {
            return;
        }
        if (!seenLookups.has(lookup) && lookupDataTypes.includes(type)) {
            seenLookups.add(lookup);
            lookups.push(lookup);
            lookupWithDeps.push({ lookup, dependsOn });
        }
    });

    const where = [];
    if (filterModel?.items?.length) {
        filterModel.items.forEach(filter => {
            if (shouldApplyFilter(filter)) {
                const { field, filterField } = filter;
                let { value, operator } = filter;
                const column = gridColumns.find((item) => item?.field === field);
                const type = column?.type;
                if (type === 'boolean') {
                    value = (value === 'true' || value === true) ? 1 : 0;
                } else if (type === 'number') {
                    value = Array.isArray(value) ? value.filter(e => e !== null && e !== undefined && e !== '') : value;
                }
                value = filter.filterValues || value;
                // A column read in another unit (multiplier) is filtered in that unit too, since that is
                // what the grid shows: the typed value goes back to the stored one - volts to millivolts.
                if (hasMultiplier(column?.multiplier)) {
                    value = toStoredUnit(value, column.multiplier);
                    if (column.multiplier < 0) operator = reversedComparisons[operator] ?? operator;
                }
                where.push({
                    field: filterField || field,
                    operator,
                    value,
                    type
                });
            }
        });
    }

    // Add baseFilters if present (already includes parentFilters merged in Grid component)
    if (baseFilters && Array.isArray(baseFilters)) {
        where.push(...baseFilters);
    }

    const requestData = {
        start: page * pageSize,
        limit: isElasticExport ? (model.exportSize || exportDefaultLimit) : pageSize,
        ...extraParams,
        logicalOperator: filterModel.logicOperator,
        sort: sortModel.map(sort => (sort.filterField || sort.field) + ' ' + sort.sort).join(','),
        // Note: where is excluded here and returned separately to allow modification via createRequestPayload hook
        isElasticExport,
        model: model.module,
        fileName: model.overrideFileName
    };

    if (lookups.length) {
        requestData.lookups = lookups.join(',');
    }

    if (lookupWithDeps.length) {
        requestData.lookupWithDeps = JSON.stringify(lookupWithDeps);
    }

    const url = `${api}/${action}`;

    return { requestData, url, where, dateColumns };
};

/**
 * Fetches a list of records or triggers a file export depending on whether `contentType` is provided.
 *
 * - Without `contentType` (list path):
 *   - Performs a JSON POST request via `request`.
 *   - Returns the parsed response.
 *   - Throws on HTTP or application-level errors.
 *
 * - With `contentType` (export path):
 *   - Builds a POST payload and submits a hidden `<form>` to trigger a file download in a new window/tab.
 *   - This is a fire-and-forget operation: the promise resolves once the form is submitted.
 *   - No errors from the export request are propagated back to the caller; failures are effectively silent
 *     from this function's perspective and should be handled via server-side logging or a custom UX flow
 *     (e.g. returning an error file or exposing a separate export-status API).
 */
const getList = async (props = {}) => {
    const { contentType, columns, extraParams = {}, action = 'list', model, signal } = props;
    const { requestData, url, where, dateColumns } = buildRequestData({ ...props, extraParams });

    if (contentType) {
        // Build context object and execute request hook
        const context = await executeRequestHook(model, {
            where,
            url,
            requestData,
            dataParsers: DATA_PARSERS,
            responseType: contentType,
            columns,
            action,
            ...props
        });

        // Apply potentially modified values to requestData
        const finalRequestData = {
            ...context.params,
            columns: context.columns,
            responseType: context.responseType
        };

        // Capture after both beforeList and the model's request hook. Never persist transport headers or the URL.
        if (props.captureExport) {
            const parameters = {};
            for (const [key, value] of Object.entries(finalRequestData)) {
                if (key !== '__RequestVerificationToken' && value != null) parameters[key] = typeof value === 'string' ? value : JSON.stringify(value);
            }
            // A host adapter may already supply the final workbook layout (including calculated columns).
            if (!parameters.cols) parameters.cols = JSON.stringify(Object.values(columns).map(column => ({
                ColumnName: column.exportIndex ?? column.field, Header: column.headerName, Width: column.width,
                Multiplier: column.multiplier
            })));
            return props.captureExport(parameters);
        }

        const form = document.createElement("form");
        form.setAttribute("method", "POST");
        form.setAttribute("id", "exportForm");
        form.setAttribute("target", "_blank");
        for (const key in finalRequestData) {
            let v = finalRequestData[key];
            if (v === undefined || v === null) {
                continue;
            } else if (typeof v !== 'string') {
                v = JSON.stringify(v);
            }
            const hiddenTag = document.createElement('input');
            hiddenTag.type = "hidden";
            hiddenTag.name = key;
            hiddenTag.value = v;
            form.append(hiddenTag);
        }
        form.setAttribute('action', context.url);
        document.body.appendChild(form);
        form.submit();
        setTimeout(() => { form.remove(); }, 0);
        return;
    }

    // Build context object and execute request hook
    const context = await executeRequestHook(model, {
        where,
        url,
        requestData,
        dataParsers: DATA_PARSERS,
        dataParser: DATA_PARSERS.json,
        jsonPayload: true,
        action,
        signal,
        additionalHeaders: {
            "Content-Type": "application/json"
        },
        ...props
    });

    const response = await request(context);

    if (response?.aborted) {
        return response;
    }

    validateResponse(response, 'An error occurred while fetching data');

    // Execute response hook if defined
    await executeResponseHook({ model, action, responseData: response, context: { dateColumns, model, action,  ...props } });

    // Default response processing for date columns and display indexes
    response.records.forEach(record => {
        dateColumns.forEach(column => {
            const { field, localize } = column;
            if (record[field]) {
                record[field] = dateParser(record[field], localize);
            }
        });
        model.columns.forEach(({ field, displayIndex }) => {
            if (!displayIndex) return;
            record[field] = record[displayIndex];
        });
    });

    return response;
};

/**
 * Loads a single record by id along with its lookups.
 * Returns { id, title, record, lookups } or throws on error.
 */
const getRecord = async (props = {}) => {
    const { id, model, parentFilters, where = {} } = props;
    let { api } = props;
    api = api || model.api;
    const searchParams = new URLSearchParams();
    const url = `${api}/${id === undefined || id === null ? '-' : id}`;
    const lookupsToFetch = [];
    const seenLookups = new Set();
    const fields = model.formDef || model.columns;
    fields?.forEach(field => {
        if (field.lookup && !seenLookups.has(field.lookup) && !field.dependsOn) {
            seenLookups.add(field.lookup);
            lookupsToFetch.push(field.lookup);
        }
    });
    searchParams.set("lookups", lookupsToFetch);
    if (where && Object.keys(where)?.length) {
        searchParams.set("where", JSON.stringify(where));
    }

    // Build context object and execute request hook
    const context = await executeRequestHook(model, {
        url: `${url}?${searchParams.toString()}`,
        method: 'GET',
        lookupsToFetch,
        jsonPayload: true,
        action: 'load',
        dataParsers: DATA_PARSERS,
        ...props
    });

    const response = await request(context);
    validateResponse(response, 'Load failed');

    // Execute response hook if defined
    await executeResponseHook({ model, action: 'load', responseData: response, context: props });

    // Default response processing
    const { data: record, lookups } = response || {};
    let title = record[model.linkColumn];
    const columnConfig = model.columns.find(a => a.field === model.linkColumn);
    if (columnConfig && columnConfig.lookup) {
        if (lookups && lookups[columnConfig.lookup] && lookups[columnConfig.lookup]?.length) {
            const lookupValue = lookups[columnConfig.lookup].find(a => a.value === title);
            if (lookupValue) {
                title = lookupValue.label;
            }
        }
    }
    const defaultValues = { ...model.defaultValues };
    return { id, title, record: { ...defaultValues, ...record, ...parentFilters }, lookups };
};

/**
 * Deletes a record by id. Returns true on success or throws on error.
 */
const deleteRecord = async function (props = {}) {
    const { id, api, model } = props;
    if (!id) {
        throw new Error('Delete failed. No active record.');
    }

    // Build context object and execute request hook
    const context = await executeRequestHook(model, {
        url: `${api}/${id}`,
        method: 'DELETE',
        dataParsers: DATA_PARSERS,
        jsonPayload: true,
        action: 'delete',
        ...props
    });

    const response = await request(context);
    validateResponse(response, 'Delete failed');
    return true;
};

/**
 * Creates or updates a record. Returns the response on success or throws on error.
 */
const saveRecord = async function (props = {}) {
    const { id, api, values, model } = props;
    let url, method;

    if (id !== 0) {
        url = `${api}/${id}`;
        method = 'PUT';
    } else {
        url = api;
        method = 'POST';
    }

    // Build context object and execute request hook
    const context = await executeRequestHook(model, {
        url,
        method,
        params: values,
        action: 'save',
        jsonPayload: true,
        additionalHeaders: {
            'Content-Type': 'application/json'
        },
        dataParsers: DATA_PARSERS,
        ...props
    });

    const response = await request(context);
    validateResponse(response, 'Save failed');
    return response;
};

/**
 * Fetches lookup data for a given scope. Returns the response or throws on error.
 */
const getLookups = async (props = {}) => {
    const { model, lookups, scopeId, reqData } = props;
    let { api } = props;
    api = api || model.api;
    const searchParams = new URLSearchParams();
    const url = `${api}/lookups`;
    searchParams.set("lookups", lookups);
    // Only set when defined — avoids sending the literal string "undefined" in the querystring
    if (scopeId !== undefined) searchParams.set("scopeId", scopeId);

    // Build context object and execute request hook
    const context = await executeRequestHook(model, {
        url: `${url}?${searchParams.toString()}`,
        method: 'GET',
        lookups,
        scopeId,
        dataParsers: DATA_PARSERS,
        dataParser: DATA_PARSERS.json,
        jsonPayload: true,
        action: 'lookups',
        ...reqData,
        ...props
    });

    const response = await request(context);
    validateResponse(response, 'Could not load lookups');

    // Execute response hook if defined
    return await executeResponseHook({ model, action: 'lookups', responseData: response, context: props });
};

export {
    getList,
    getRecord,
    deleteRecord,
    saveRecord,
    getLookups,
};

const crudHelper = {
    getList,
    getRecord,
    deleteRecord,
    saveRecord,
    getLookups,
};

export default crudHelper;
