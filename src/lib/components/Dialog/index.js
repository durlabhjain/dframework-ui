import { Button, Group } from '@mantine/core';
import AppModal from '../AppModal';

export function ConfirmDialog({ open, onConfirm, onCancel, title = 'Confirm', okText, cancelText, yesNo,
    children, maxWidth = 'sm', fullWidth = true, hideCancelButton, ...props }) {
    return <AppModal {...props} open={open} title={title} size={fullWidth ? maxWidth : 'auto'}
        onClose={typeof onCancel === 'function' ? onCancel : undefined} withCloseButton={Boolean(onCancel)}>
        {children}
        {(onConfirm || onCancel) && <Group justify="flex-end" mt="md">
            {onCancel && !hideCancelButton && <Button variant="default" onClick={onCancel}>{cancelText || (yesNo ? 'No' : 'Cancel')}</Button>}
            {onConfirm && <Button data-autofocus onClick={onConfirm}>{okText || (yesNo ? 'Yes' : 'Ok')}</Button>}
        </Group>}
    </AppModal>;
}

// Dialog widths in pixels by size name, for hosts that size their own dialogs to match.
export const dialogWidths = { xs: 444, sm: 600, md: 900, lg: 1200, xl: 1536 };

// Retain the original confirmation entry point and its width convention.
export function DialogComponent({ maxWidth = 'sm', ...props }) {
    return <ConfirmDialog {...props} maxWidth={dialogWidths[maxWidth] ?? maxWidth} />;
}
