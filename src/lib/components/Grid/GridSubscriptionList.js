import { useEffect, useState } from 'react';
import { Alert, Button, Group, Stack, Table, Title } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { GridSubscriptionEditor } from './GridSubscriptionProvider';
import dayjs from 'dayjs';

const format = time => time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '—';

export default function GridSubscriptionList({ request, params, setParams, email, zone, openView }) {
    const { t } = useTranslation();
    const [rows, setRows] = useState([]);
    const [editing, setEditing] = useState(null);
    const [error, setError] = useState(false);
    const [busy, setBusy] = useState(false);
    const [revision, setRevision] = useState(0);
    const refresh = () => setRevision(value => value + 1);
    useEffect(() => {
        let current = true;
        request('list', 0).then(data => {
            if (current) setRows(data);
        }).catch(() => { if (current) setError(true); });
        return () => { current = false; };
    }, [request, revision]);

    const run = async (action, row) => {
        setBusy(true);
        setError(false);
        try {
            const result = await request(action, row.id);
            if (action === 'download') {
                const link = document.createElement('a');
                link.download = row.settings.name + '_' + dayjs(row.last).format('YYYYMMDD') + '.xlsx';
                const url = URL.createObjectURL(result);
                try {
                    link.href = url;
                    link.click();
                } finally {
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                }
            }
            setParams({});
            refresh();
        } catch {
            setError(true);
        } finally {
            setBusy(false);
        }
    };
    const unsubscribe = rows.find(row => String(row.id) === params.get('unsubscribe'));
    return <Stack p="md">
        <Group justify="space-between">
            <Title order={2}>{t('label.my-subscriptions', 'My Subscriptions')}</Title>
            <Button onClick={refresh}>{t('action.refresh', 'Refresh')}</Button>
        </Group>
        {error && <Alert color="red">{t('label.subscription-error', 'Unable to complete the subscription request.')}</Alert>}
        {unsubscribe && <Alert>
            {unsubscribe.settings.name}
            <Button disabled={busy} onClick={() => run('delete', unsubscribe)}>{t('action.confirm-unsubscribe', 'Confirm unsubscribe')}</Button>
            <Button variant="subtle" onClick={() => setParams({})}>{t('action.cancel', 'Cancel')}</Button>
        </Alert>}
        <Table.ScrollContainer minWidth={800}>
            <Table striped>
                <Table.Thead><Table.Tr>{['name', 'schedule', 'last-run', 'next-run', 'actions'].map(key =>
                    <Table.Th key={key}>{t('label.' + key, key.replace('-', ' '))}</Table.Th>)}</Table.Tr></Table.Thead>
                <Table.Tbody>{rows.map(row => {
                    const { schedule } = row.settings;
                    return <Table.Tr key={row.id} bg={String(row.id) === params.get('download') ? 'var(--mantine-color-blue-light)' : undefined}>
                        <Table.Td><Button variant="subtle" onClick={() => openView(row.id)}>{row.settings.name}</Button></Table.Td>
                        <Table.Td>{t('label.' + schedule.frequency, schedule.frequency)} {schedule.time} {schedule.zone}</Table.Td>
                        <Table.Td>{row.status} {format(row.last)}</Table.Td>
                        <Table.Td>{row.active ? format(row.next) : t('label.inactive', 'Inactive')}</Table.Td>
                        <Table.Td><Group gap="xs">
                            <Button size="xs" variant="light" onClick={() => setEditing(row)}>{t('action.edit', 'Edit')}</Button>
                            <Button size="xs" variant="light" disabled={busy} onClick={() => run(row.active ? 'pause' : 'resume', row)}>
                                {row.active ? t('action.pause', 'Pause') : t('action.resume', 'Resume')}
                            </Button>
                            <Button size="xs" disabled={busy || !row.active} onClick={() => run('send', row)}>{t('action.send-now', 'Send now')}</Button>
                            {row.expires && dayjs().isBefore(dayjs(row.expires)) && <Button size="xs" disabled={busy} onClick={() => run('download', row)}>{t('action.download', 'Download')}</Button>}
                            <Button size="xs" variant="subtle" color="red" onClick={() => setParams({ unsubscribe: row.id })}>{t('action.delete', 'Delete')}</Button>
                        </Group></Table.Td>
                    </Table.Tr>;
                })}</Table.Tbody>
            </Table>
        </Table.ScrollContainer>
        {editing && <GridSubscriptionEditor request={request} email={email} zone={zone} item={editing} close={() => setEditing(null)} saved={() => { setEditing(null); refresh(); }} />}
    </Stack>;
}
