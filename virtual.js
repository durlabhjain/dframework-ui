import { useEffect, useEffectEvent, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { jsx } from "react/jsx-runtime";

// src/lib/optional/VirtualList.jsx
function VirtualList({ count, estimateSize, getItemKey, renderRow, overscan = 3, measure = false, className, style, onScroll }) {
	"use no memo";
	const viewport = useRef(null);
	const list = useVirtualizer({
		count,
		overscan,
		...getItemKey && { getItemKey },
		estimateSize: typeof estimateSize === "function" ? estimateSize : () => estimateSize,
		getScrollElement: () => viewport.current
	});
	const notify = useEffectEvent((element) => onScroll?.(element));
	const watchSize = Boolean(onScroll);
	useEffect(() => {
		if (!watchSize) return void 0;
		const element = viewport.current;
		const observer = new ResizeObserver(() => notify(element));
		observer.observe(element);
		return () => observer.disconnect();
	}, [count, watchSize]);
	return /* @__PURE__ */ jsx("div", {
		ref: viewport,
		className,
		style: {
			height: "100%",
			overflow: "auto",
			...style
		},
		onScroll: (event) => onScroll?.(event.currentTarget),
		children: /* @__PURE__ */ jsx("div", {
			style: {
				height: list.getTotalSize(),
				position: "relative"
			},
			children: list.getVirtualItems().map((row) => /* @__PURE__ */ jsx("div", {
				"data-index": row.index,
				ref: measure ? list.measureElement : void 0,
				style: {
					position: "absolute",
					top: 0,
					width: "100%",
					display: "flow-root",
					height: measure ? void 0 : row.size,
					transform: `translateY(${row.start}px)`
				},
				children: renderRow({
					index: row.index,
					key: row.key,
					style: measure ? void 0 : { height: "100%" }
				})
			}, row.key))
		})
	});
}

export { VirtualList };
//# sourceMappingURL=virtual.js.map