import { useId } from 'react';
import { useElementSize } from '@mantine/hooks';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { pie } from '@tanstack/charts/polar';

const palette = ['var(--mantine-primary-color-filled, currentColor)', 'var(--mantine-color-teal-7, teal)',
    'var(--df-warning, orange)', 'var(--mantine-color-grape-7, purple)', 'var(--df-danger, red)', 'var(--df-muted, gray)'];
const colorAt = index => palette[index % palette.length];

function interaction(handler, item, label) {
    if (!handler) return {};
    return {
        role: 'button', tabIndex: 0, 'aria-label': label, style: { cursor: 'pointer' },
        onClick: event => handler(event, item),
        onKeyDown: event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                handler(event, item);
            }
        }
    };
}

export function PieChart({ series, height = 300, onItemClick }) {
    const { data, arcLabel } = series[0];
    return <svg width="100%" height={height} viewBox="-105 -105 210 210">
        {pie(data, { value: 'value' }).map(slice => {
            const dataIndex = slice.sourceIndexes[0];
            const item = data[dataIndex];
            const label = item.label + ': ' + item.value;
            const point = angle => [100 * Math.sin(angle), -100 * Math.cos(angle)].join(' ');
            const path = ['M0 0 L', point(slice.startAngle), 'A100 100 0', slice.fraction > 0.5 ? 1 : 0, 1, point(slice.endAngle), 'Z'].join(' ');
            return <g key={dataIndex} fill={item.color ?? colorAt(dataIndex)} {...interaction(onItemClick, { dataIndex }, label)}>
                <title>{label}</title>
                {slice.fraction === 1 ? <circle r={100} /> : <path d={path} />}
                {arcLabel && <text x={62 * Math.sin(slice.angle)} y={-62 * Math.cos(slice.angle)}
                    fill="white" textAnchor="middle" fontSize={10}>{arcLabel(item)}</text>}
            </g>;
        })}
    </svg>;
}

// Keep separate baselines per stack, axis and sign. Missing samples break lines.
export function chartRows(series, kind, axes) {
    const totals = new Map();
    return series.map((item, index) => {
        const axis = Math.max(0, axes.findIndex(a => a.id === (item.yAxisId ?? item.yAxisKey)));
        const line = (item.type ?? kind) === 'line';
        const group = axis + '/' + (item.stack ?? 'series-' + index);
        const points = item.data.map((raw, dataIndex) => {
            if (raw == null || !Number.isFinite(Number(raw))) return null;
            const value = Number(raw);
            const key = group + '/' + dataIndex + '/' + (value < 0);
            const start = line ? 0 : totals.get(key) ?? 0;
            const end = start + value;
            if (!line) totals.set(key, end);
            return { start, end, value, dataIndex };
        });
        return { item, index, line, axis, group, points, color: item.color ?? colorAt(index) };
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
    const marks = points.map(point => {
        if (!point) {
            if (!item.connectNulls) move = true;
            return null;
        }
        const { dataIndex, value, start, end } = point;
        const info = { dataIndex, seriesId: item.id ?? index };
        const label = [categoryLabel(dataIndex), item.label, item.valueFormatter?.(value, info) ?? value].filter(v => v != null).join(' · ');
        const tip = tips && <title>{label}</title>;
        const position = scale(end);
        if (line) {
            const x = center(dataIndex);
            const y = position;
            path.push(move ? 'M' : 'L', x, y);
            move = false;
            return <g key={dataIndex} {...interaction(onMarkClick, info, label)}>
                {tip}
                {slots?.mark ? slots.mark({ x, y, color, ...info }) :
                    <circle cx={x} cy={y} r={item.showMark === false ? 5 : 3} fill={item.showMark === false ? 'transparent' : color} />}
            </g>;
        }
        const offset = band(dataIndex) + groupScale(group);
        const width = groupScale.bandwidth();
        const length = Math.abs(position - scale(start));
        const base = Math.min(position, scale(start));
        return <rect key={dataIndex} x={horizontal ? base : offset} y={horizontal ? offset : base}
            width={horizontal ? length : width} height={horizontal ? width : length} fill={color}
            {...interaction(onItemClick, info, label)}>{tip}</rect>;
    });
    return <g key={item.id ?? index}>
        {line && <path d={path.join(' ')} fill="none" stroke={color} strokeWidth={2} />}
        {marks}
    </g>;
}

export function LayeredChart({ kind = 'bar', series, height, layout, xAxis = [{}], yAxis = [{}], margin = {},
    hideLegend, emptyLabel, hideAxes, onItemClick, onMarkClick, slots, tooltip, highlightedAxis, onHighlightedAxisChange, children, grid }) {
    const { ref, width, height: measured } = useElementSize();
    const clipId = useId();
    const horizontal = layout === 'horizontal';
    const category = horizontal && yAxis[0].data ? yAxis[0] : xAxis[0];
    const categories = category.data ?? series[0]?.data.map((_, i) => i + 1) ?? [];
    const categoryLabel = index => category.valueFormatter?.(categories[index], { location: 'tooltip' }) ?? categories[index];
    const axes = horizontal && yAxis[0].data ? xAxis : yAxis;
    const rows = chartRows(series, kind, axes);
    const legend = !hideLegend && rows.some(row => row.item.label);
    // Centred in the space the chart would have filled, rather than against its top left.
    if (emptyLabel && !rows.some(row => row.points.some(Boolean))) return <div role="status"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
            minHeight: height || 200, color: 'var(--mantine-color-dimmed)' }}>{emptyLabel}</div>;
    const top = margin.top ?? 16;
    const left = hideAxes ? 8 : Math.max(margin.left ?? 0, yAxis[0].width ?? (horizontal ? 96 : 48));
    const right = Math.max(left + 1, width - Math.max(margin.right ?? 12, axes.length > 1 ? 48 : 10));
    const bottom = Math.max(top + 1, (height || measured || 300) - (legend ? 26 : 0) -
        (xAxis[0].position === 'none' ? 4 : Math.max(margin.bottom ?? 0, xAxis[0].label ? 46 : 26)));
    const band = scaleBand().domain(categories.map((_, i) => i)).range(horizontal ? [top, bottom] : [left, right])
        .paddingInner(category.categoryGapRatio ?? 0.2).paddingOuter(0.1);
    const center = i => band(i) + band.bandwidth() / 2;
    const groups = [...new Set(rows.filter(row => !row.line).map(row => row.group))];
    const groupScale = scaleBand().domain(groups).range([0, band.bandwidth()]).paddingInner(0.05);
    const scales = axes.map((axis, i) => valueScale(axis, rows.filter(row => row.axis === i), horizontal ? [left, right] : [bottom, top]));
    const stride = Math.max(1, Math.ceil((horizontal ? 16 : 78) / band.step()));
    const selected = highlightedAxis?.[0]?.dataIndex;
    const tips = tooltip?.trigger !== false && tooltip?.trigger !== 'none';
    return <div ref={ref} style={{ width: '100%', height: height || '100%', minHeight: height || 160, flex: height ? undefined : 1 }}>
        <svg width="100%" height={bottom + (xAxis[0].position === 'none' ? 4 : xAxis[0].label ? 46 : 26)}
            fontSize={11} fill="currentColor" onMouseLeave={() => onHighlightedAxisChange?.([])}>
            <defs><clipPath id={clipId}><rect x={left} y={top} width={right-left} height={bottom-top} /></clipPath></defs>
            {!hideAxes && axes.map((axis, i) => scales[i].ticks(axis.tickNumber ?? 5).map(tick => {
                const pos = scales[i](tick);
                if (axis.tickMinStep === 1 && !Number.isInteger(tick)) return null;
                return <g key={i + '/' + tick}>
                    {!i && (horizontal ? grid?.vertical !== false : grid?.horizontal !== false) &&
                        <line x1={horizontal ? pos : left} x2={horizontal ? pos : right} y1={horizontal ? top : pos} y2={horizontal ? bottom : pos} stroke="currentColor" opacity={0.14} />}
                    <text x={horizontal ? pos : i ? right + 5 : left - 5} y={horizontal ? bottom + 16 : pos + 4}
                        textAnchor={horizontal ? 'middle' : i ? 'start' : 'end'}>{axis.valueFormatter?.(tick) ?? tick}</text>
                </g>;
            }))}
            {!hideAxes && category.position !== 'none' && categories.map((value, i) => i % stride === 0 &&
                <text key={i} x={horizontal ? left - 5 : center(i)} y={horizontal ? center(i) + 4 : bottom + 16}
                    textAnchor={horizontal ? 'end' : 'middle'}>{category.valueFormatter?.(value, { location: 'tick' }) ?? value}</text>)}
            {xAxis[0].label && <text textAnchor="middle" x={(left+right)/2} y={bottom+38}>{xAxis[0].label}</text>}
            {yAxis[0].label && <text textAnchor="middle" transform="rotate(-90)" x={-(top+bottom)/2} y={10}>{yAxis[0].label}</text>}
            {children?.({ band, scale: scales[0], top, height: bottom - top })}
            <g clipPath={'url(#' + clipId + ')'}>
                {rows.map(row => drawSeries(row, { band, groupScale, center, scales, horizontal, onItemClick, onMarkClick, slots, categoryLabel, tips }))}
                {selected != null && <line x1={center(selected)} x2={center(selected)} y1={top} y2={bottom} stroke="currentColor" />}
                {onHighlightedAxisChange && categories.map((_, dataIndex) =>
                    <rect key={dataIndex} x={center(dataIndex) - band.step()/2} y={top} height={bottom-top} width={band.step()}
                        fill="transparent" onMouseEnter={() => onHighlightedAxisChange([{ axisId: category.id, dataIndex }])} />)}
            </g>
        </svg>
        {legend && <div style={{ textAlign: 'center', fontSize: 'var(--mantine-font-size-xs)' }}>
            {rows.map(row => <span key={row.index} style={{ marginInline: 6 }}><span style={{ color: row.color }}>■ </span>{row.item.label}</span>)}
        </div>}
    </div>;
}

export const BarChart = props => <LayeredChart {...props} kind="bar" />;
export const LineChart = props => <LayeredChart {...props} kind="line" />;
