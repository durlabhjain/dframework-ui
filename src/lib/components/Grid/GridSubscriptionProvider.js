import { createContext, useCallback, useContext, useState } from 'react';
import { Alert } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import GridSubscriptionDialog from './GridSubscriptionDialog';

const Subscribe = createContext(null);
export const useGridSubscription = () => useContext(Subscribe);

export function GridSubscriptionEditor({ item, request, email, zone, saved, close }) {
    const { t } = useTranslation();
    const { id = 0, snapshot, settings } = item;
    const preview = useCallback(form => request('preview', id, form, snapshot), [id, request, snapshot]);
    const save = async (form, now) => {
        await request('save', id, form, snapshot, now);
        saved();
    };
    return <GridSubscriptionDialog title={snapshot.title || snapshot.grid}
        email={email || t('label.my-account-email', 'My account email')}
        zone={zone} initial={settings} snapshot={snapshot} preview={preview} save={save} close={close} />;
}

export function GridSubscriptionProvider({ enabled = false, children, ...options }) {
    if (!enabled || !options.request) return children;
    return <ActiveSubscriptions {...options}>{children}</ActiveSubscriptions>;
}

function ActiveSubscriptions({ request, email, zone, manageUrl, children }) {
    const { t } = useTranslation();
    const [snapshot, setSnapshot] = useState(null);
    const [saved, setSaved] = useState(false);
    const open = useCallback(value => {
        setSaved(false);
        setSnapshot(value);
    }, []);
    return <Subscribe.Provider value={open}>
        {saved && <Alert withCloseButton onClose={() => setSaved(false)}>
            {t('label.subscription-saved', 'Subscription saved')}
            {manageUrl && <> · <a href={manageUrl}>{t('label.my-subscriptions', 'My Subscriptions')}</a></>}
        </Alert>}
        {children}
        {snapshot && <GridSubscriptionEditor item={{ snapshot }} request={request} email={email} zone={zone}
            close={() => setSnapshot(null)} saved={() => { setSnapshot(null); setSaved(true); }} />}
    </Subscribe.Provider>;
}
