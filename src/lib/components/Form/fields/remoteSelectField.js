import { LookupSelect } from '../../../optional/LookupSelect';
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import useCascadingLookup from '../../../hooks/useCascadingLookup';
import useDebounce from '../../../hooks/useDebounce';

const DEFAULT_PAGE_SIZE = 50;
const SEARCH_DEBOUNCE_MS = 300;
const SCROLL_LOAD_MORE_THRESHOLD_PX = 48;
// Stable references keep the memoised values and effects below from re-running on every render.
const EMPTY_ARRAY = [];
const EMPTY_OBJECT = {};

const RemoteSelectField = React.memo(function RemoteSelectField({
    column,
    field,
    form,
    model,
    lookups = EMPTY_OBJECT,
    dependsOn = EMPTY_ARRAY,
    tTranslate = k => k,
    tOpts = EMPTY_OBJECT,
    filterMode = false,
    filterValue,
    onFilterChange,
    multiSelect: multiSelectProp,
}) {
    const chunkSize = column.pageSize || DEFAULT_PAGE_SIZE;
    const isMultiSelect = Boolean(multiSelectProp) || (Boolean(column.multiSelect) && !filterMode);
    const isReadOnly = Boolean(column.readOnly);

    const { options, fetchOptions, labelMap } = useCascadingLookup({
        column, form, lookups, dependsOn, model, lazy: true,
    });

    const rawValue = filterMode ? filterValue : form?.values[field];
    const currentValue = useMemo(() => {
        if (isMultiSelect) {
            if (!rawValue || rawValue.length === 0) return EMPTY_ARRAY;
            if (!Array.isArray(rawValue)) return String(rawValue).split(',').map(v => v.trim()).map(v => (isNaN(v) ? v : Number(v)));
            return rawValue;
        }
        if (rawValue == null || ((filterMode || column.treatZeroAsEmpty !== false) && (rawValue === 0 || rawValue === '0'))) return '';
        return rawValue;
    }, [rawValue, isMultiSelect, filterMode, column.treatZeroAsEmpty]);

    // Open is tracked locally purely to gate the reload effect below.
    const [open, setOpen] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [searchInput, setSearchInput] = useState('');
    const searchTerm = useDebounce(searchInput, SEARCH_DEBOUNCE_MS);
    // Separate from the hook's isLoading, which is shared with the lookupId label-resolution fetch below.
    const [isChunkLoading, setIsChunkLoading] = useState(false);

    // Page requests supersede each other independently of selected label lookups.
    const chunkRequest = useRef(null);
    // Scroll viewport of the option list, read to load the next chunk near its end.
    const [listboxNode, setListboxNode] = useState(null);

    // append replaces vs. adds; isStale (forwarded into fetchOptions) skips committing a response a later request has superseded.
    const loadChunk = useCallback(async ({ start, append }) => {
        chunkRequest.current?.abort();
        const controller = new AbortController();
        chunkRequest.current = controller;
        const isStale = () => controller.signal.aborted;
        setIsChunkLoading(true);
        try {
            const result = await fetchOptions({ search: searchTerm, start, limit: chunkSize, append, isStale, signal: controller.signal });
            if (isStale() || !result) return;
            const incomingLength = result.options?.length ?? 0;
            setHasMore(result.recordCount != null
                ? start + incomingLength < result.recordCount
                : incomingLength >= chunkSize);
        } finally {
            if (!isStale()) setIsChunkLoading(false);
        }
    }, [fetchOptions, searchTerm, chunkSize]);

    // Reloads on open/searchTerm change or when loadChunk's identity changes (e.g. fetchOptions becoming ready).
    useEffect(() => {
        if (!open) return;
        loadChunk({ start: 0, append: false });
        return () => chunkRequest.current?.abort();
    }, [open, loadChunk]);

    // isChunkLoading also guards against overlapping "load more" requests from rapid scroll events;
    // loadChunk's own request-id guard covers ordering against a reload started mid-append.
    const handleScroll = useCallback((e) => {
        if (isChunkLoading || !hasMore) return;
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        if (scrollHeight - scrollTop - clientHeight > SCROLL_LOAD_MORE_THRESHOLD_PX) return;
        loadChunk({ start: options.length, append: true });
    }, [isChunkLoading, hasMore, loadChunk, options.length]);

    // Resolve display labels for pre-selected values that aren't cached in labelMap yet.
    const selectedIds = isMultiSelect ? currentValue : (currentValue !== '' ? [currentValue] : []);
    // Only restart label resolution when the unresolved ids change, not on every page append.
    const missingKey = JSON.stringify(selectedIds.filter(id => id && Number(id) !== 0 && !Object.hasOwn(labelMap, String(id))));
    useEffect(() => {
        const missingIds = JSON.parse(missingKey);
        if (!missingIds.length) return;
        const controller = new AbortController();
        fetchOptions({ signal: controller.signal, lookupId: missingIds.length === 1 ? missingIds[0] : missingIds });
        return () => controller.abort();
    }, [missingKey, fetchOptions]);

    // labelMap is a superset of options (it also carries past chunks and lookupId resolutions).
    const getLabel = useCallback((key) => labelMap[String(key)] ?? String(key), [labelMap]);

    // Keyed on just the selected ids' labels (not getLabel/labelMap directly) so unrelated labelMap growth from a search reload doesn't change this reference mid-keystroke.
    // JSON.stringify (not a manual join) avoids delimiter-collision: a label containing the join
    // separator could otherwise make two different id/label sets serialize to the same key.
    // A missing labelMap entry and one resolved to '' must serialize differently, or a resolution to
    // '' won't change this key and selectedValue will keep showing the stale getLabel fallback.
    const selectedLabelsKey = JSON.stringify(selectedIds.map(id => {
        const idKey = String(id);
        return Object.prototype.hasOwnProperty.call(labelMap, idKey) ? [idKey, labelMap[idKey]] : [idKey];
    }));
    // Synthesised from labelMap (not looked up in options) so a selection outside the loaded/filtered page still shows its label.
    const selectedValue = useMemo(() => {
        if (isMultiSelect) return currentValue.length === 0 ? EMPTY_ARRAY : currentValue.map(v => ({ value: v, label: getLabel(v) }));
        return currentValue === '' ? null : { value: currentValue, label: getLabel(currentValue) };
    // oxlint-disable-next-line react/exhaustive-deps
    }, [currentValue, isMultiSelect, selectedLabelsKey]);

    // No search reset here: the list also opens on the first keystroke of a focused, closed field (e.g. grid filter auto-focus), which would wipe that keystroke.
    const handleOpen = useCallback(() => setOpen(true), []);
    // Search text isn't cleared here - it stays in sync with what's still visibly typed (see handleInputChange), so a later reload keeps filtering by it instead of silently going unfiltered.
    const handleClose = useCallback(() => { setOpen(false); setIsChunkLoading(false); }, []);
    // Clear search on an actual pick/unpick (content change), not on every `value` reference change.
    // Covers single-select too: picking a value closes the dropdown without clearing searchInput, so a stale search term would otherwise
    // survive (handleClose intentionally preserves it) and filter the list down on the next reopen.
    const selectionSignature = isMultiSelect ? currentValue.map(String).join(',') : String(currentValue);
    // Can't be a plain derived value: searchInput is also directly user-typed through LookupSelect
    // between selection changes, so it must stay independent state that only resets on a pick/unpick.
    // react-doctor-disable-next-line no-derived-state-effect -- see rationale above
    useEffect(() => {
        setSearchInput('');
    }, [selectionSignature]);

    const applyValue = useCallback((val) => {
        if (filterMode) {
            onFilterChange?.(val);
        } else if (form) {
            form.setFieldValue(field, val);
            if (typeof column.onChange === 'function') {
                column.onChange({ form, value: val, options, t: tTranslate, tOpts });
            }
        }
    }, [filterMode, onFilterChange, form, field, column, options, tTranslate, tOpts]);

    // Mirrors select.js: an option carrying isDisabled is unselectable. A column can also derive it
    // from the lookup row (e.g. an inactive record) - skipped in filterMode, where filtering by an
    // existing-but-inactive value is still valid.
    const isOptionDisabled = useCallback((option) => {
        if (option?.isDisabled) return true;
        if (filterMode || typeof column.getOptionDisabled !== 'function') return false;
        return Boolean(column.getOptionDisabled(option));
    }, [filterMode, column]);

    // Per-option styling derived from the lookup row, for a distinction that must not block
    // selection (e.g. greying an inactive record that existing records still point at).
    const getOptionStyle = useCallback((option) => {
        if (typeof column.getOptionStyle !== 'function') return undefined;
        return column.getOptionStyle(option);
    }, [column]);

    return <LookupSelect multiple={isMultiSelect} options={options} value={currentValue}
            selected={isMultiSelect ? selectedValue : selectedValue ? [selectedValue] : EMPTY_ARRAY}
            onChange={applyValue} onSearch={setSearchInput} loading={isChunkLoading}
            disabled={isReadOnly} aria-label={column.accessibleLabel ?? column.headerName ?? column.label ?? field}
            optionDisabled={isOptionDisabled} optionStyle={getOptionStyle}
            onDropdownOpen={handleOpen} onDropdownClose={handleClose}
            scrollAreaProps={{ viewportRef: setListboxNode, onScrollPositionChange: () => {
                if (listboxNode) handleScroll({ currentTarget: listboxNode });
            } }}
            nothingFoundMessage={isChunkLoading ? tTranslate('Loading', tOpts) : tTranslate('No options available', tOpts)}
            error={form?.touched[field] && form?.errors[field]} />;
});

export default RemoteSelectField;
