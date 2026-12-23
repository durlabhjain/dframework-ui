import { render, cleanup } from '@testing-library/react';
import { afterEach, expect, it } from 'vite-plus/test';
import { FrameworkProvider } from '../src/lib/theme';
import { layers } from '../src/lib/layers';
import Typography from '../src/lib/components/Typography';

afterEach(cleanup);

it('publishes the host palette as design variables', () => {
    render(<FrameworkProvider theme={{ primaryColor: 'grape', other: { danger: 'pink' } }}><span>Status</span></FrameworkProvider>);
    const css = Array.from(document.querySelectorAll('style'), node => node.textContent).join('');
    expect(css).toContain('--df-danger: #');
});

it('orders the portalled layers from dialogs up to tooltips', () => {
    expect(layers.modal).toBeLessThan(layers.popover);
    expect(layers.popover).toBeLessThan(layers.nested);
    expect(layers.nested).toBeLessThan(layers.tooltip);
});

it('maps the earlier text props instead of writing them to the DOM', () => {
    const { getByText } = render(<FrameworkProvider>
        <Typography variant="caption" component="p" text="Note" noWrap gutterBottom color="textSecondary" sx={{ mt: 1 }} />
    </FrameworkProvider>);
    const node = getByText('Note');
    for (const name of ['nowrap', 'gutterbottom', 'color', 'sx']) expect(node.hasAttribute(name)).toBe(false);
    expect(node.getAttribute('data-truncate')).toBe('end');
    expect(node.style.marginBottom).not.toBe('');
    expect(node.style.color).toBe('var(--mantine-color-dimmed)');
});
