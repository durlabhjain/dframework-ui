import { barY, defineChart, lineY } from "@tanstack/charts";
import { Chart } from "@tanstack/charts/react";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scalePoint } from "@tanstack/charts/scales/point";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { jsx, jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { useElementSize } from "@mantine/hooks";
import { pie } from "@tanstack/charts/polar";

// src/lib/optional/SeriesChart.jsx
function SeriesChart({ kind = "bar", categories, values, label, xLabel, yLabel, color = "var(--mantine-primary-color-filled, currentColor)", height = 260 }) {
	const points = categories.map((category, index) => ({
		index,
		category,
		value: values[index]
	}));
	const line = kind === "line";
	const mark = line ? lineY(points, {
		x: "index",
		y: "value",
		stroke: color
	}) : barY(points, {
		x: "index",
		y: "value",
		fill: color
	});
	const definition = defineChart({
		marks: [mark],
		scales: {
			x: {
				scale: line ? scalePoint : () => scaleBand().padding(.18),
				axis: {
					label: xLabel,
					ticks: { format: (index) => String(categories[index]) }
				}
			},
			y: {
				scale: scaleLinear,
				nice: true,
				grid: true,
				axis: { label: yLabel }
			}
		},
		tooltip: {
			use: tooltip,
			items: [{
				field: "category",
				label: xLabel ?? ""
			}, {
				channel: "y",
				label: yLabel ?? label
			}]
		}
	});
	return /* @__PURE__ */ jsx(Chart, {
		definition,
		height,
		ariaLabel: label
	});
}

// src/lib/optional/LayeredChart.jsx
const palette = [
	"var(--mantine-primary-color-filled, currentColor)",
	"var(--mantine-color-teal-7, teal)",
	"var(--df-warning, orange)",
	"var(--mantine-color-grape-7, purple)",
	"var(--df-danger, red)",
	"var(--df-muted, gray)"
];
const colorAt = (index) => palette[index % palette.length];
function interaction(handler, item, label) {
	if (!handler) return {};
	return {
		role: "button",
		tabIndex: 0,
		"aria-label": label,
		style: { cursor: "pointer" },
		onClick: (event) => handler(event, item),
		onKeyDown: (event) => {
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				handler(event, item);
			}
		}
	};
}
function PieChart({ series, height = 300, onItemClick }) {
	const { data, arcLabel } = series[0];
	return /* @__PURE__ */ jsx("svg", {
		width: "100%",
		height,
		viewBox: "-105 -105 210 210",
		children: pie(data, { value: "value" }).map((slice) => {
			const dataIndex = slice.sourceIndexes[0];
			const item = data[dataIndex];
			const label = item.label + ": " + item.value;
			const point = (angle) => [100 * Math.sin(angle), -100 * Math.cos(angle)].join(" ");
			const path = [
				"M0 0 L",
				point(slice.startAngle),
				"A100 100 0",
				slice.fraction > .5 ? 1 : 0,
				1,
				point(slice.endAngle),
				"Z"
			].join(" ");
			return /* @__PURE__ */ jsxs("g", {
				fill: item.color ?? colorAt(dataIndex),
				...interaction(onItemClick, { dataIndex }, label),
				children: [
					/* @__PURE__ */ jsx("title", { children: label }),
					slice.fraction === 1 ? /* @__PURE__ */ jsx("circle", { r: 100 }) : /* @__PURE__ */ jsx("path", { d: path }),
					arcLabel && /* @__PURE__ */ jsx("text", {
						x: 62 * Math.sin(slice.angle),
						y: -62 * Math.cos(slice.angle),
						fill: "white",
						textAnchor: "middle",
						fontSize: 10,
						children: arcLabel(item)
					})
				]
			}, dataIndex);
		})
	});
}
function chartRows(series, kind, axes) {
	const totals = /* @__PURE__ */ new Map();
	return series.map((item, index) => {
		const axis = Math.max(0, axes.findIndex((a) => a.id === (item.yAxisId ?? item.yAxisKey)));
		const line = (item.type ?? kind) === "line";
		const group = axis + "/" + (item.stack ?? "series-" + index);
		return {
			item,
			index,
			line,
			axis,
			group,
			points: item.data.map((raw, dataIndex) => {
				if (raw == null || !Number.isFinite(Number(raw))) return null;
				const value = Number(raw);
				const key = group + "/" + dataIndex + "/" + (value < 0);
				const start = line ? 0 : totals.get(key) ?? 0;
				const end = start + value;
				if (!line) totals.set(key, end);
				return {
					start,
					end,
					value,
					dataIndex
				};
			}),
			color: item.color ?? colorAt(index)
		};
	});
}
function valueScale(axis, rows, range) {
	let low = 0;
	let high = 0;
	for (const row of rows) for (const point of row.points) {
		if (!point) continue;
		low = Math.min(low, point.end);
		high = Math.max(high, point.end);
	}
	const min = axis.min ?? low;
	const max = axis.max ?? high;
	return scaleLinear().domain([min, max > min ? max : min + 1]).range(range);
}
function drawSeries(row, { band, groupScale, center, scales, horizontal, onItemClick, onMarkClick, slots, categoryLabel, tips }) {
	const { item, index, line, axis, points, color, group } = row;
	const scale = scales[axis];
	let move = true;
	const path = [];
	const marks = points.map((point) => {
		if (!point) {
			if (!item.connectNulls) move = true;
			return null;
		}
		const { dataIndex, value, start, end } = point;
		const info = {
			dataIndex,
			seriesId: item.id ?? index
		};
		const label = [
			categoryLabel(dataIndex),
			item.label,
			item.valueFormatter?.(value, info) ?? value
		].filter((v) => v != null).join(" · ");
		const tip = tips && /* @__PURE__ */ jsx("title", { children: label });
		const position = scale(end);
		if (line) {
			const x = center(dataIndex);
			const y = position;
			path.push(move ? "M" : "L", x, y);
			move = false;
			return /* @__PURE__ */ jsxs("g", {
				...interaction(onMarkClick, info, label),
				children: [tip, slots?.mark ? slots.mark({
					x,
					y,
					color,
					...info
				}) : /* @__PURE__ */ jsx("circle", {
					cx: x,
					cy: y,
					r: item.showMark === false ? 5 : 3,
					fill: item.showMark === false ? "transparent" : color
				})]
			}, dataIndex);
		}
		const offset = band(dataIndex) + groupScale(group);
		const width = groupScale.bandwidth();
		const length = Math.abs(position - scale(start));
		const base = Math.min(position, scale(start));
		return /* @__PURE__ */ jsx("rect", {
			x: horizontal ? base : offset,
			y: horizontal ? offset : base,
			width: horizontal ? length : width,
			height: horizontal ? width : length,
			fill: color,
			...interaction(onItemClick, info, label),
			children: tip
		}, dataIndex);
	});
	return /* @__PURE__ */ jsxs("g", { children: [line && /* @__PURE__ */ jsx("path", {
		d: path.join(" "),
		fill: "none",
		stroke: color,
		strokeWidth: 2
	}), marks] }, item.id ?? index);
}
function LayeredChart({ kind = "bar", series, height, layout, xAxis = [{}], yAxis = [{}], margin = {}, hideLegend, emptyLabel, hideAxes, onItemClick, onMarkClick, slots, tooltip, highlightedAxis, onHighlightedAxisChange, children, grid }) {
	const { ref, width, height: measured } = useElementSize();
	const clipId = useId();
	const horizontal = layout === "horizontal";
	const category = horizontal && yAxis[0].data ? yAxis[0] : xAxis[0];
	const categories = category.data ?? series[0]?.data.map((_, i) => i + 1) ?? [];
	const categoryLabel = (index) => category.valueFormatter?.(categories[index], { location: "tooltip" }) ?? categories[index];
	const axes = horizontal && yAxis[0].data ? xAxis : yAxis;
	const rows = chartRows(series, kind, axes);
	const legend = !hideLegend && rows.some((row) => row.item.label);
	if (emptyLabel && !rows.some((row) => row.points.some(Boolean))) return /* @__PURE__ */ jsx("div", {
		role: "status",
		style: {
			display: "flex",
			alignItems: "center",
			justifyContent: "center",
			textAlign: "center",
			minHeight: height || 200,
			color: "var(--mantine-color-dimmed)"
		},
		children: emptyLabel
	});
	const top = margin.top ?? 16;
	const left = hideAxes ? 8 : Math.max(margin.left ?? 0, yAxis[0].width ?? (horizontal ? 96 : 48));
	const right = Math.max(left + 1, width - Math.max(margin.right ?? 12, axes.length > 1 ? 48 : 10));
	const bottom = Math.max(top + 1, (height || measured || 300) - (legend ? 26 : 0) - (xAxis[0].position === "none" ? 4 : Math.max(margin.bottom ?? 0, xAxis[0].label ? 46 : 26)));
	const band = scaleBand().domain(categories.map((_, i) => i)).range(horizontal ? [top, bottom] : [left, right]).paddingInner(category.categoryGapRatio ?? .2).paddingOuter(.1);
	const center = (i) => band(i) + band.bandwidth() / 2;
	const groups = [...new Set(rows.filter((row) => !row.line).map((row) => row.group))];
	const groupScale = scaleBand().domain(groups).range([0, band.bandwidth()]).paddingInner(.05);
	const scales = axes.map((axis, i) => valueScale(axis, rows.filter((row) => row.axis === i), horizontal ? [left, right] : [bottom, top]));
	const stride = Math.max(1, Math.ceil((horizontal ? 16 : 78) / band.step()));
	const selected = highlightedAxis?.[0]?.dataIndex;
	const tips = tooltip?.trigger !== false && tooltip?.trigger !== "none";
	return /* @__PURE__ */ jsxs("div", {
		ref,
		style: {
			width: "100%",
			height: height || "100%",
			minHeight: height || 160,
			flex: height ? void 0 : 1
		},
		children: [/* @__PURE__ */ jsxs("svg", {
			width: "100%",
			height: bottom + (xAxis[0].position === "none" ? 4 : xAxis[0].label ? 46 : 26),
			fontSize: 11,
			fill: "currentColor",
			onMouseLeave: () => onHighlightedAxisChange?.([]),
			children: [
				/* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("clipPath", {
					id: clipId,
					children: /* @__PURE__ */ jsx("rect", {
						x: left,
						y: top,
						width: right - left,
						height: bottom - top
					})
				}) }),
				!hideAxes && axes.map((axis, i) => scales[i].ticks(axis.tickNumber ?? 5).map((tick) => {
					const pos = scales[i](tick);
					if (axis.tickMinStep === 1 && !Number.isInteger(tick)) return null;
					return /* @__PURE__ */ jsxs("g", { children: [!i && (horizontal ? grid?.vertical !== false : grid?.horizontal !== false) && /* @__PURE__ */ jsx("line", {
						x1: horizontal ? pos : left,
						x2: horizontal ? pos : right,
						y1: horizontal ? top : pos,
						y2: horizontal ? bottom : pos,
						stroke: "currentColor",
						opacity: .14
					}), /* @__PURE__ */ jsx("text", {
						x: horizontal ? pos : i ? right + 5 : left - 5,
						y: horizontal ? bottom + 16 : pos + 4,
						textAnchor: horizontal ? "middle" : i ? "start" : "end",
						children: axis.valueFormatter?.(tick) ?? tick
					})] }, i + "/" + tick);
				})),
				!hideAxes && category.position !== "none" && categories.map((value, i) => i % stride === 0 && /* @__PURE__ */ jsx("text", {
					x: horizontal ? left - 5 : center(i),
					y: horizontal ? center(i) + 4 : bottom + 16,
					textAnchor: horizontal ? "end" : "middle",
					children: category.valueFormatter?.(value, { location: "tick" }) ?? value
				}, i)),
				xAxis[0].label && /* @__PURE__ */ jsx("text", {
					textAnchor: "middle",
					x: (left + right) / 2,
					y: bottom + 38,
					children: xAxis[0].label
				}),
				yAxis[0].label && /* @__PURE__ */ jsx("text", {
					textAnchor: "middle",
					transform: "rotate(-90)",
					x: -(top + bottom) / 2,
					y: 10,
					children: yAxis[0].label
				}),
				children?.({
					band,
					scale: scales[0],
					top,
					height: bottom - top
				}),
				/* @__PURE__ */ jsxs("g", {
					clipPath: "url(#" + clipId + ")",
					children: [
						rows.map((row) => drawSeries(row, {
							band,
							groupScale,
							center,
							scales,
							horizontal,
							onItemClick,
							onMarkClick,
							slots,
							categoryLabel,
							tips
						})),
						selected != null && /* @__PURE__ */ jsx("line", {
							x1: center(selected),
							x2: center(selected),
							y1: top,
							y2: bottom,
							stroke: "currentColor"
						}),
						onHighlightedAxisChange && categories.map((_, dataIndex) => /* @__PURE__ */ jsx("rect", {
							x: center(dataIndex) - band.step() / 2,
							y: top,
							height: bottom - top,
							width: band.step(),
							fill: "transparent",
							onMouseEnter: () => onHighlightedAxisChange([{
								axisId: category.id,
								dataIndex
							}])
						}, dataIndex))
					]
				})
			]
		}), legend && /* @__PURE__ */ jsx("div", {
			style: {
				textAlign: "center",
				fontSize: "var(--mantine-font-size-xs)"
			},
			children: rows.map((row) => /* @__PURE__ */ jsxs("span", {
				style: { marginInline: 6 },
				children: [/* @__PURE__ */ jsx("span", {
					style: { color: row.color },
					children: "■ "
				}), row.item.label]
			}, row.index))
		})]
	});
}
const BarChart = (props) => /* @__PURE__ */ jsx(LayeredChart, {
	...props,
	kind: "bar"
});
const LineChart = (props) => /* @__PURE__ */ jsx(LayeredChart, {
	...props,
	kind: "line"
});

export { BarChart, LayeredChart, LineChart, PieChart, SeriesChart };
//# sourceMappingURL=charts.js.map