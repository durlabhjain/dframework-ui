import { LookupSelect } from '../../../optional/LookupSelect';
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import GridLookupFilter from '../../Grid/GridLookupFilter';
import useCascadingLookup from '../../../hooks/useCascadingLookup';
import useDebounce from '../../../hooks/useDebounce';

const DEFAULT_PAGE_SIZE = 50;
const SEARCH_DEBOUNCE_MS = 300;
const SCROLL_LOAD_MORE_THRESHOLD_PX = 48;
// Stable reference for "nothing selected" in multi-select: a fresh `[]` literal on every render would make
// Autocomplete's `value` prop change identity every time, tripping MUI's internal input-reset (which always
// blanks the input in multi-select) on every re-render - e.g. every state update while a chunk is loading.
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

    // Open is tracked locally (not passed to Autocomplete) purely to gate the reload effect below.
    const [open, setOpen] = useState(false);
    // Tracks DOM focus (distinct from `open`) so renderTags can mirror MUI's own limitTags rule:
    // collapse to column.limitTags while blurred, show every chip in a scrollable box once focused.
    const [isFocused, setIsFocused] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [searchInput, setSearchInput] = useState('');
    const searchTerm = useDebounce(searchInput, SEARCH_DEBOUNCE_MS);
    // Separate from the hook's isLoading, which is shared with the lookupId label-resolution fetch below.
    const [isChunkLoading, setIsChunkLoading] = useState(false);

    // Id of the most recently started request (reload or append), so a response from a
    // superseded request (e.g. an append pre-dating a later reload) is never committed.
    const latestRequestId = useRef(0);
    // DOM node of the listbox (via slotProps.listbox.ref below) and the scrollTop to reapply once an
    // appended chunk lands - see the scroll-restore effect below for why this is needed.
    const [listboxNode, setListboxNode] = useState(null);
    const [pendingScrollRestore, setPendingScrollRestore] = useState(null);

    // append replaces vs. adds; isStale (forwarded into fetchOptions) skips committing a response a later request has superseded.
    const loadChunk = useCallback(async ({ start, append }) => {
        const requestId = ++latestRequestId.current;
        const isStale = () => requestId !== latestRequestId.current;
        setIsChunkLoading(true);
        try {
            const result = await fetchOptions({ search: searchTerm, start, limit: chunkSize, append, isStale });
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
    // The chain to the [options] effect below is unavoidable: MUI resets listbox scroll only after the
    // options array reference actually changes post-commit, which loadChunk's async fetch can't resolve
    // synchronously here.
    useEffect(() => {
        if (!open) return;
        // react-doctor-disable-next-line no-chain-state-updates -- see rationale above
        setPendingScrollRestore(null);
        loadChunk({ start: 0, append: false });
    }, [open, loadChunk]);

    // MUI resets listbox scroll toward the selected option whenever the options array reference
    // changes (e.g. an appended chunk); restore the scrollTop the user was at. Scoped to [options] only.
    useEffect(() => {
        if (pendingScrollRestore == null || !listboxNode) return;
        listboxNode.scrollTop = pendingScrollRestore;
        setPendingScrollRestore(null);
    // oxlint-disable-next-line react/exhaustive-deps
    }, [options]);

    // isChunkLoading also guards against overlapping "load more" requests from rapid scroll events;
    // loadChunk's own request-id guard covers ordering against a reload started mid-append.
    const handleScroll = useCallback((e) => {
        if (isChunkLoading || !hasMore) return;
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        if (scrollHeight - scrollTop - clientHeight > SCROLL_LOAD_MORE_THRESHOLD_PX) return;
        setPendingScrollRestore(scrollTop);
        loadChunk({ start: options.length, append: true });
    }, [isChunkLoading, hasMore, loadChunk, options.length]);

    // Resolve display labels for pre-selected values that aren't cached in labelMap yet.
    // Tracks ids already requested so a labelMap update (which recomputes selectedIds) doesn't re-fire the fetch.
    // react-doctor-disable-next-line rerender-lazy-ref-init -- discarded empty Set alloc is negligible; not worth the added indirection of a lazy-init guard
    const requestedLookupIdsRef = useRef(new Set());
    const selectedIds = isMultiSelect ? currentValue : (currentValue !== '' ? [currentValue] : []);
    const selectedIdsKey = selectedIds.map(String).join(',');
    useEffect(() => {
        const missingIds = selectedIds.filter(id => {
            const idKey = String(id);
            if (!id || Number(id) === 0) return false;
            if (Object.prototype.hasOwnProperty.call(labelMap, idKey)) return false;
            return !requestedLookupIdsRef.current.has(idKey);
        });
        if (!missingIds.length) return;
        missingIds.forEach(id => requestedLookupIdsRef.current.add(String(id)));
        // Batched into a single request instead of one fetch per id.
        fetchOptions({ lookupId: missingIds.length === 1 ? missingIds[0] : missingIds }).then(result => {
            if (!result) missingIds.forEach(id => requestedLookupIdsRef.current.delete(String(id)));
        });
    // oxlint-disable-next-line react/exhaustive-deps
    }, [selectedIdsKey, fetchOptions]);

    // labelMap is a superset of options (it also carries past chunks and lookupId resolutions).
    const getLabel = useCallback((key) => labelMap[String(key)] ?? String(key), [labelMap]);

    // Keyed on just the selected ids' labels (not getLabel/labelMap directly) so unrelated labelMap growth from a search reload doesn't change this reference mid-keystroke and trigger MUI's internal input-reset.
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

    // No reset here: MUI also opens as a side effect of the first keystroke when focused-but-closed (e.g. grid filter auto-focus), which would wipe that keystroke.
    const handleOpen = useCallback(() => setOpen(true), []);
    // Search text isn't cleared here - it stays in sync with what's still visibly typed (see handleInputChange), so a later reload keeps filtering by it instead of silently going unfiltered.
    const handleClose = useCallback(() => { setOpen(false); setIsChunkLoading(false); }, []);
    const handleFocus = useCallback(() => setIsFocused(true), []);
    const handleBlur = useCallback(() => setIsFocused(false), []);
    // 'blur' syncs a real blur-away revert; 'reset' is excluded since MUI also fires it on every async labelMap-driven value reference change, which would wipe an in-progress keystroke.
    const handleInputChange = useCallback((e, value, reason) => {
        if (reason === 'input' || reason === 'clear' || reason === 'blur') setSearchInput(value);
    }, []);

    // Clear search on an actual pick/unpick (content change), not on every `value` reference change Autocomplete resets internally in multi-select.
    // Covers single-select too: picking a value closes the dropdown without clearing searchInput, so a stale search term would otherwise
    // survive (handleClose intentionally preserves it) and filter the list down on the next reopen.
    const selectionSignature = isMultiSelect ? currentValue.map(String).join(',') : String(currentValue);
    // Can't be a plain derived value: searchInput is also directly user-typed via handleInputChange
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
                column.onChange({ form, value: val, t: tTranslate, tOpts });
            }
        }
    }, [filterMode, onFilterChange, form, field, column, tTranslate, tOpts]);

    const handleChange = useCallback((e, newValue) => {
        applyValue(isMultiSelect ? newValue.map(o => o.value) : (newValue ? newValue.value : ''));
    }, [isMultiSelect, applyValue]);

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
    const getOptionSx = useCallback((option) => {
        if (typeof column.getOptionSx !== 'function') return undefined;
        return column.getOptionSx(option);
    }, [column]);

    if (!filterMode) {
        return <LookupSelect multiple={isMultiSelect} options={options} value={currentValue}
            selected={isMultiSelect ? selectedValue : selectedValue ? [selectedValue] : EMPTY_ARRAY}
            onChange={applyValue} onSearch={setSearchInput} loading={isChunkLoading}
            disabled={isReadOnly} aria-label={column.accessibleLabel}
            optionDisabled={isOptionDisabled} optionStyle={getOptionSx}
            onDropdownOpen={handleOpen} onDropdownClose={handleClose}
            scrollAreaProps={{ viewportRef: setListboxNode, onScrollPositionChange: () => {
                if (listboxNode) handleScroll({ currentTarget: listboxNode });
            } }}
            nothingFoundMessage={isChunkLoading ? tTranslate('Loading', tOpts) : tTranslate('No options available', tOpts)}
            error={form?.touched[field] && form?.errors[field]} />;
    }

    return <GridLookupFilter {...{
        isMultiSelect, isReadOnly, options, isOptionDisabled, isChunkLoading,
        tTranslate, tOpts, searchInput, selectedValue, handleChange,
        handleOpen, handleClose, handleFocus, handleBlur, handleInputChange,
        setListboxNode, handleScroll, column, isFocused, getOptionSx
    }} />;
});

export default RemoteSelectField;
