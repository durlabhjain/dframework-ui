import { useEffect, useEffectEvent, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

export function VirtualList({ count, estimateSize, getItemKey, renderRow, overscan = 3, measure = false, className, style, onScroll }) {
    // Virtualizer methods read mutable measurements. Keep them local to this component.
    "use no memo";
    const viewport = useRef(null);
    // The compiler directive above deliberately isolates this API. No virtualizer escapes.
    // oxlint-disable-next-line react/incompatible-library
    const list = useVirtualizer({
        count, overscan, ...(getItemKey && { getItemKey }),
        estimateSize: typeof estimateSize === 'function' ? estimateSize : () => estimateSize,
        getScrollElement: () => viewport.current
    });

    // A short first page may never produce a scroll event.
    const notify = useEffectEvent(element => onScroll?.(element));
    const watchSize = Boolean(onScroll);
    useEffect(() => {
        if (!watchSize) return undefined;
        const element = viewport.current;
        const observer = new ResizeObserver(() => notify(element));
        observer.observe(element);
        return () => observer.disconnect();
    }, [count, watchSize]);

    return (
        <div ref={viewport} className={className} style={{ height: '100%', overflow: 'auto', ...style }}
            onScroll={event => onScroll?.(event.currentTarget)}>
            <div style={{ height: list.getTotalSize(), position: 'relative' }}>
                {list.getVirtualItems().map(row => (
                    <div key={row.key} data-index={row.index} ref={measure ? list.measureElement : undefined}
                        style={{ position: 'absolute', top: 0, width: '100%', display: 'flow-root',
                            height: measure ? undefined : row.size, transform: `translateY(${row.start}px)` }}>
                        {renderRow({ index: row.index, key: row.key, style: measure ? undefined : { height: '100%' } })}
                    </div>
                ))}
            </div>
        </div>
    );
}
