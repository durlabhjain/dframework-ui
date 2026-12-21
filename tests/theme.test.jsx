import { render, cleanup } from '@testing-library/react';
import { afterEach, expect, it } from 'vite-plus/test';
import { FrameworkProvider } from '../src/lib/theme';
import { Panel, surface } from '../src/lib/components/layout';

afterEach(cleanup);

it('uses the host palette, typography and responsive rules without forwarding layout props', () => {
    const Item = surface('div', ({ active }) => ({ opacity: active ? 1 : 0 }), ['active']);
    const { getByText } = render(<FrameworkProvider theme={{ primaryColor: 'grape', other: { danger: 'pink' } }}>
        <Panel rules={{ typography: 'caption', color: 'error.main', p: 2 }}>Status</Panel>
        <Item active rules={{ width: { xs: 1, md: 0.5 }, '&:hover': { color: 'primary.main' } }}>Item</Item>
    </FrameworkProvider>);
    expect(getByText('Status').style.fontSize).toBe('var(--mantine-font-size-xs)');
    expect(getByText('Status').style.color).toBe('var(--df-danger)');
    expect(getByText('Item').hasAttribute('active')).toBe(false);
    const css = Array.from(document.querySelectorAll('style'), node => node.textContent).join('');
    expect(css).toContain('width:50%');
    expect(css).toContain(':hover');
    expect(css).toContain('--df-danger: #');
});
