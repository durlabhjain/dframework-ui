import { expect, it, vi } from 'vite-plus/test';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { chartRows, LayeredChart, PieChart } from '../src/lib/optional/LayeredChart';

it('separates positive and negative stacks, groups and axes', () => {
    const rows = chartRows([
        { stack: 'total', data: [2, -1] }, { stack: 'total', data: [3, -4] },
        { stack: 'total', data: [-5, 3] }, { stack: 'total', yAxisKey: 'right', data: [1, null] }
    ], 'bar', [{ id: 'left' }, { id: 'right' }]);
    expect(rows[1].points.map(p => p.end)).toEqual([5, -5]);
    expect(rows[2].points.map(p => p.start)).toEqual([0, 0]);
    expect(rows[3].points).toEqual([{ dataIndex: 0, start: 0, end: 1, value: 1 }, null]);
});

it('keeps source indexes for duplicate categories, missing data and pie slices', () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
    const click = vi.fn();
    const view = render(<LayeredChart onItemClick={click} series={[{ data: [null, 3], id: 'a' }]} xAxis={[{ data: ['X', 'X'] }]} />);
    fireEvent.click(view.getByRole('button'));
    expect(click).toHaveBeenCalledWith(expect.anything(), { dataIndex: 1, seriesId: 'a' });
    view.rerender(<PieChart onItemClick={click} series={[{ data: [{ label: 'A', value: 1 }, { label: 'B', value: 2 }] }]} />);
    fireEvent.keyDown(view.getByRole('button', { name: 'B: 2' }), { key: 'Enter' });
    expect(click).toHaveBeenLastCalledWith(expect.anything(), { dataIndex: 1 });
    cleanup();
    vi.unstubAllGlobals();
});
