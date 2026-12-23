import { DialogComponent } from '../src/lib/components/Dialog';
import TaskDialog from '../src/lib/components/TaskDialog';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vite-plus/test';
import ActionMenu from '../src/lib/components/ActionMenu';
import ChoiceGroup from '../src/lib/components/ChoiceGroup';
import ViewTabs from '../src/lib/components/ViewTabs';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const options = [
    { value: 'admin', label: 'Admin', hidden: true },
    { value: 0, label: 'Overview' },
    { value: 1, label: 'Locked', disabled: true },
    { value: '0', label: 'History' }
];

it('navigates visible tabs with the keyboard without coercing numeric IDs', () => {
    const change = vi.fn();
    render(<ViewTabs options={options} value="0" onChange={change} aria-label="Views" />);
    expect(screen.queryByText('Admin')).toBeNull();
    const history = screen.getByRole('tab', { name: 'History' });
    expect(history.getAttribute('aria-selected')).toBe('true');
    fireEvent.click(screen.getByText('Locked'));
    expect(change).not.toHaveBeenCalled();
    history.focus();
    fireEvent.keyDown(history, { key: 'ArrowLeft' });
    expect(change).toHaveBeenCalledWith(0);
});

it('distinguishes false, zero, disabled and explicitly cleared choices', () => {
    const change = vi.fn();
    const items = [...options, { value: false, label: 'Off' }];
    render(<ChoiceGroup value={0} options={items} clearable onChange={change} />);
    expect(screen.getByRole('button', { name: 'Overview' }).getAttribute('aria-pressed')).toBe('true');
    for (const name of ['Locked', 'Off', 'Overview']) fireEvent.click(screen.getByRole('button', { name }));
    expect(change.mock.calls).toEqual([[false], [null]]);
});

it('opens actions from a trigger and dispatches only enabled choices', async () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
    const select = vi.fn();
    // Floating UI hides the dropdown when its trigger has no visible area in jsdom.
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 10, 90, 30));
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(1024);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(768);
    render(<ActionMenu trigger={<button type="button">Actions</button>} options={options} onSelect={select} />);
    fireEvent.click(screen.getByText('Actions'));
    expect(screen.queryByText('Admin')).toBeNull();
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Locked' }));
    expect(select).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Overview' }));
    expect(select).toHaveBeenCalledWith(0, expect.anything());
});

it('keeps action dialogs click-only and blocks submission and dismissal while busy', async () => {
    const action = vi.fn();
    const close = vi.fn();
    const props = { open: true, title: 'Task', actionLabel: 'Apply', cancelLabel: 'Cancel', onClose: close };
    const { rerender } = render(<TaskDialog {...props} onAction={action} />);
    const primary = await screen.findByRole('button', { name: 'Apply' });
    expect(primary.closest('form')).toBeNull();
    fireEvent.click(primary);
    expect(action).toHaveBeenCalledTimes(1);
    rerender(<TaskDialog {...props} busy onSubmit={action} />);
    const form = screen.getByRole('button', { name: 'Apply' }).closest('form');
    fireEvent.submit(form);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(close).not.toHaveBeenCalled();
    expect(action).toHaveBeenCalledTimes(1);
    rerender(<TaskDialog {...props} onSubmit={action} />);
    expect(fireEvent.submit(form)).toBe(false);
    expect(action).toHaveBeenCalledTimes(2);
});

it('keeps the public confirmation contract and permits non-dismissible messages', async () => {
    const confirm = vi.fn();
    const cancel = vi.fn();
    const props = { open: true, title: 'Continue?', yesNo: true, onConfirm: confirm };
    const { rerender } = render(<DialogComponent {...props} onCancel={false}>Changes pending</DialogComponent>);
    fireEvent.click(await screen.findByRole('button', { name: 'Yes' }));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'No' })).toBeNull();
    rerender(<DialogComponent {...props} onCancel={cancel} />);
    fireEvent.click(screen.getByRole('button', { name: 'No' }));
    expect(cancel).toHaveBeenCalledTimes(1);
});
