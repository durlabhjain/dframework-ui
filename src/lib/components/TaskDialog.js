import { Button, Group } from '@mantine/core';
import AppModal from './AppModal';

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
    return <AppModal open={open} title={title} size={size} busy={busy} onClose={onClose} withCloseButton={false}>
        {onSubmit ? <form onSubmit={event => {
            event.preventDefault();
            if (!busy && !disabled) onSubmit(event);
        }}>{content}</form> : content}
    </AppModal>;
}
