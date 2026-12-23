import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

const empty = [];

// Supply a cache key containing every authorization and parent dependency.
export function useLookup({ queryKey, load, search = '', selectedId, enabled = true, resolveSelection = enabled, debounceMs = 300, staleTime = 0 }) {
    const [term, setTerm] = useState(search);
    useEffect(() => {
        const timer = setTimeout(() => setTerm(search), debounceMs);
        return () => clearTimeout(timer);
    }, [search, debounceMs]);
    const active = enabled && term === search;
    const results = useQuery({
        queryKey: ['lookup', ...queryKey, 'search', term],
        enabled: active, staleTime,
        queryFn: ({ signal }) => load({ query: term, signal })
    });
    const selection = useQuery({
        queryKey: ['lookup', ...queryKey, 'id', selectedId],
        enabled: resolveSelection && selectedId != null, staleTime,
        queryFn: ({ signal }) => load({ lookupId: selectedId, signal })
    });
    return {
        options: active ? results.data ?? empty : empty,
        selected: !resolveSelection || selectedId == null ? null : selection.data?.find(item => item.value === selectedId) ?? null,
        loading: active && results.isFetching,
        resolving: resolveSelection && selectedId != null && selection.isFetching,
        error: (active ? results.error : null) ?? (resolveSelection ? selection.error : null)
    };
}
