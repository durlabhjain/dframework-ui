import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Alert } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import GridSubscriptionDialog from './GridSubscriptionDialog';

const Subscribe = createContext(null);
export const useGridSubscription = () => useContext(Subscribe);

const Period = createContext(undefined);
export const useSubscriptionPeriod = () => useContext(Period);

/** The rolling date rule that subscriptions made from the grids inside start with. */
export function GridSubscriptionPeriod({ value, children }) {
    // Pages build the value while rendering. Compared as text, an equal one does not re-render the grids.
    const text = JSON.stringify(value);
    const period = useMemo(() => text && JSON.parse(text), [text]);
    return <Period.Provider value={period}>{children}</Period.Provider>;
}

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
