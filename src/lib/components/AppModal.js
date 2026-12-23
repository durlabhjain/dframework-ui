import { Group, Modal } from '@mantine/core';
import ThemeBoundary from './ThemeBoundary';
import { layers } from '../layers';

// All application dialogs share the same portal, focus and dismissal policy.
// Use the compound sections when a screen owns its header or scroll container.
export default function AppModal({ open, onClose, busy = false, title, children, actions, withCloseButton = true,
    closeOnEscape = true, closeOnClickOutside = true, withOverlay = true, overlayProps, closeButtonProps,
    contentProps, bodyProps, compound = false, ...props }) {
    const dismissible = !busy && typeof onClose === 'function';
    return <ThemeBoundary>
        <Modal.Root centered zIndex={layers.modal} {...props} opened={Boolean(open)}
            closeOnEscape={dismissible && closeOnEscape} closeOnClickOutside={dismissible && closeOnClickOutside}
            onClose={() => { if (dismissible) onClose(); }}>
            {withOverlay && <Modal.Overlay {...overlayProps} />}
            <Modal.Content {...contentProps}>
                {compound ? children : <>
                    {(title != null || (withCloseButton && dismissible)) && <Modal.Header>
                        {title != null && <Modal.Title component="div">{title}</Modal.Title>}
                        {withCloseButton && dismissible && <Modal.CloseButton {...closeButtonProps} />}
                    </Modal.Header>}
                    <Modal.Body {...bodyProps}>{children}</Modal.Body>
                    {actions && <Group justify="flex-end" p="md">{actions}</Group>}
                </>}
            </Modal.Content>
        </Modal.Root>
    </ThemeBoundary>;
}

AppModal.Header = Modal.Header;
AppModal.Title = Modal.Title;
AppModal.Body = Modal.Body;
AppModal.CloseButton = Modal.CloseButton;
