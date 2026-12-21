import { barY, defineChart, lineY } from '@tanstack/charts';
import { Chart } from '@tanstack/charts/react';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scalePoint } from '@tanstack/charts/scales/point';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { tooltip } from '@tanstack/charts/tooltip';

export function SeriesChart({ kind = 'bar', categories, values, label, xLabel, yLabel, color = 'var(--mantine-primary-color-filled, currentColor)', height = 260 }) {
    // Use the position as the domain key so repeated translated labels stay distinct.
    const points = categories.map((category, index) => ({ index, category, value: values[index] }));
    const line = kind === 'line';
    const mark = line
        ? lineY(points, { x: 'index', y: 'value', stroke: color })
        : barY(points, { x: 'index', y: 'value', fill: color });
    const definition = defineChart({
        marks: [mark],
        scales: {
            x: { scale: line ? scalePoint : () => scaleBand().padding(0.18), axis: { label: xLabel, ticks: { format: index => String(categories[index]) } } },
            y: { scale: scaleLinear, nice: true, grid: true, axis: { label: yLabel } }
        },
        tooltip: {
            use: tooltip,
            items: [{ field: 'category', label: xLabel ?? '' }, { channel: 'y', label: yLabel ?? label }]
        }
    });
    return <Chart definition={definition} height={height} ariaLabel={label} />;
}
