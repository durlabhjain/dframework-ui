import { Button, Group, Modal } from '@mantine/core';
import ThemeBoundary from './ThemeBoundary';

// Only explicit form submissions enable Enter. Action dialogs require a deliberate click.
export default function TaskDialog({ open, title, size = 600, busy, onClose, cancelLabel, actionLabel,
    disabled, onAction, onSubmit, children }) {
    const content = <>
        {children}
        <Group justify="flex-end" mt="md">
            <Button type="button" variant="subtle" disabled={busy} onClick={onClose}>{cancelLabel}</Button>
            <Button type={onSubmit ? 'submit' : 'button'} disabled={busy || disabled}
                onClick={onSubmit ? undefined : onAction}>{actionLabel}</Button>
        </Group>
    </>;
    return <ThemeBoundary>
        <Modal opened={Boolean(open)} centered title={title} size={size} zIndex={1500}
            withCloseButton={false} closeOnEscape={!busy} closeOnClickOutside={!busy}
            onClose={() => { if (!busy) onClose(); }}>
            {onSubmit ? <form onSubmit={event => {
                event.preventDefault();
                if (!busy && !disabled) onSubmit(event);
            }}>{content}</form> : content}
        </Modal>
    </ThemeBoundary>;
}
