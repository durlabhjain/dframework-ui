import { useState, use, createContext, useCallback, useMemo } from 'react'
import { useEffect } from 'react';
import { Alert, Affix } from '@mantine/core';
import ThemeBoundary from '../ThemeBoundary';
import { useTranslation } from 'react-i18next';
import { resolveErrorMessage } from '../../errors';

const SnackbarContext = createContext(null);
const colors = { error: 'red', warning: 'orange', success: 'green', info: 'blue' };
const SnackbarProvider = ({ children }) => {
    const [snack, setSnack] = useState({ open: false, title: null, message: null, severity: null, onAction: null });
    const { t } = useTranslation();


    const showMessage = useCallback((title, message, severity = "info", onAction) => {
        const titleStr = typeof title === 'string' ? title : String(title);
        const messageStr = message ? (typeof message === 'string' ? message : String(message)) : null;
        // A message is shown under the title instead of being joined to it as "title: message",
        // so a complete sentence (e.g. a validation message) reads on its own in every language.
        // onAction stored inside an object — React won't treat it as a state updater fn
        setSnack({ open: true, title: titleStr, message: messageStr, severity, onAction: onAction ?? null });
    }, []);

    const showError = useCallback((title, message, severity = "error", onAction) => {
        showMessage(title, message, severity, onAction);
    }, [showMessage]);

    const showErrorCode = useCallback((code, message, severity = "error", onAction) => {
        const resolvedTitle = resolveErrorMessage(code, t);
        showMessage(resolvedTitle, message, severity, onAction);
    }, [showMessage, t]);

    const handleClose = useCallback(() => {
        const { onAction } = snack;
        setSnack(prev => ({ ...prev, open: false, onAction: null }));
        if (onAction) onAction();
    }, [snack]);

    useEffect(() => {
        if (!snack.open) return;
        const timer = setTimeout(handleClose, 6000);
        const escape = event => { if (event.key === 'Escape') handleClose(); };
        window.addEventListener('keydown', escape);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('keydown', escape);
        };
    }, [snack.open, handleClose]);

    const contextValue = useMemo(() => ({ showMessage, showError, showErrorCode }), [showMessage, showError, showErrorCode]);

    return (
        <>
            <SnackbarContext.Provider value={contextValue}>
                {children}
            </SnackbarContext.Provider>
            {snack.open && <ThemeBoundary>
                <Affix position={{ bottom: 24, left: '50%' }} zIndex={2000} style={{ transform: 'translateX(-50%)', maxWidth: '95vw' }}>
                    <Alert variant="filled" color={colors[snack.severity]} role="alert" onClose={handleClose} withCloseButton>
                        {snack.message ? <><strong>{snack.title}</strong><div>{snack.message}</div></> : snack.title}
                    </Alert>
                </Affix>
            </ThemeBoundary>}
        </>
    );
};

const useSnackbar = () => use(SnackbarContext);

export { SnackbarProvider, SnackbarContext, useSnackbar }