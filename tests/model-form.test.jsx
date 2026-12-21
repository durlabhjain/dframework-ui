import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vite-plus/test';
import { useModelForm } from '../src/lib/hooks/useModelForm.js';

const mount = (initialValues, onSubmit = vi.fn()) => renderHook(props => useModelForm({ onSubmit, ...props }), { initialProps: { initialValues } });

it('stores dotted and indexed field names and function values literally', async () => {
    const { result } = mount({ 'p.q': 1, 'rows[0]': 'a', plain: '' });
    const fn = () => 'called';
    await act(async () => {
        result.current.setFieldValue('p.q', 2);
        result.current.setFieldValue('rows[0]', 'b');
        result.current.setFieldValue('plain', fn);
    });
    expect(result.current.values).toEqual({ 'p.q': 2, 'rows[0]': 'b', plain: fn });
    expect(result.current.dirty).toBe(true);
    await act(async () => { result.current.setValues({ 'p.q': 3, plain: 'text' }); });
    expect(result.current.values).toEqual({ 'p.q': 3, 'rows[0]': 'b', plain: 'text' });
});

it('takes changed initial values whole while the form is clean', async () => {
    const { result, rerender } = mount({ name: 'A', owner: 1 });
    rerender({ initialValues: { name: 'A', owner: 1 } });
    expect(result.current.dirty).toBe(false);
    await act(async () => { rerender({ initialValues: { name: 'B', owner: 2 } }); });
    expect(result.current.values).toEqual({ name: 'B', owner: 2 });
    expect(result.current.dirty).toBe(false);
});

it('merges changed initial values into the fields the user has not edited', async () => {
    const { result, rerender } = mount({ name: 'A', owner: 1, note: '' });
    await act(async () => { result.current.setFieldValue('name', 'Edited'); });
    await act(async () => { rerender({ initialValues: { name: 'Server', owner: 2, note: '' } }); });
    expect(result.current.values).toEqual({ name: 'Edited', owner: 2, note: '' });
    expect(result.current.dirty).toBe(true);
    // The merged key follows the next change too; the edited one stays.
    await act(async () => { rerender({ initialValues: { name: 'Server', owner: 3, note: '' } }); });
    expect(result.current.values).toEqual({ name: 'Edited', owner: 3, note: '' });
});
