import { useEffect, useState } from 'react';
import { Button, Checkbox, Group, Modal, Stack, Text, TextInput, NativeSelect } from '@mantine/core';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

function parseParameter(value) {
    try { return JSON.parse(value); }
    catch { return null; }
}

function filterSummary(parameters) {
    const labels = Object.keys(parameters).filter(key => key.endsWith('[field]')).map(key =>
        parameters[key] + ' ' + parameters[key.replace('[field]', '[data][value]')]);
    function visit(node) {
        if (node?.fieldName) labels.push(node.fieldName + ' ' + (Array.isArray(node.values) ? node.values.join(', ') : node.values ?? ''));
        if (node?.left) visit(node.left);
        if (node?.right) visit(node.right);
    }
    if (parameters.filter) visit(parseParameter(parameters.filter));
    return [parameters.quickSearch, ...labels].filter(Boolean).join(' · ');
}

// TimeOnly on the wire includes seconds. Browser time inputs may omit them.
function wireForm({ schedule, ...rest }) {
    const time = schedule.time.length === 5 ? schedule.time + ':00' : schedule.time;
    return { ...rest, schedule: { ...schedule, time } };
}

const dateFormat = 'YYYY-MM-DD';
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function GridSubscriptionDialog({ initial, snapshot, title, email, zone, preview, save, close }) {
    const { t } = useTranslation();
    const label = (key, fallback) => t('label.' + key, fallback);
    const [form, setForm] = useState(() => initial ?? {
        name: title + ' ' + dayjs().format(dateFormat), skipEmpty: false, rules: [],
        schedule: { frequency: 'daily', time: '08:00', zone: zone || Intl.DateTimeFormat().resolvedOptions().timeZone,
            days: [1], monthDay: 1, start: dayjs().format(dateFormat), end: null }
    });
    const [result, setResult] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(false);
    const schedule = form.schedule;
    const change = patch => setForm(current => ({ ...current, ...patch }));
    const update = patch => change({ schedule: { ...schedule, ...patch } });
    useEffect(() => {
        let current = true;
        const timer = setTimeout(async () => {
            try {
                const data = await preview(wireForm(form));
                if (current) setResult({ form, data });
            } catch {
                if (current) setResult(previous => ({ form, data: { dates: previous?.data?.dates || [] } }));
            }
        }, 300);
        return () => { current = false; clearTimeout(timer); };
    }, [preview, form, schedule]);
    const columns = parseParameter(snapshot.parameters.cols);
    const valid = Array.isArray(columns) && columns.length > 0 && result?.form === form && result.data?.next;
    const submit = async now => {
        if (!valid || busy) return;
        setBusy(true);
        try {
            await save({ ...wireForm(form), rules: result.data.dates.map(item => item.rule) }, now);
        } catch {
            setError(true);
            setBusy(false);
        }
    };
    const options = values => values.map(value => ({ value, label: label(value, value) }));
    return <Modal opened onClose={close} size="lg" title={t('action.subscribe', 'Subscribe')}>
        <Stack gap="sm">
            <TextInput required label={label('name', 'Name')} value={form.name} disabled={!!initial}
                onChange={event => change({ name: event.target.value })} />
            <Text size="sm">{snapshot.preference || title} · {columns?.length ?? 0} {label('columns', 'columns')} · {snapshot.parameters.sort} {snapshot.parameters.dir} · Excel (.xlsx)</Text>
            <Text size="sm">{filterSummary(snapshot.parameters)}</Text>
            <Text size="sm">{label('recipient', 'Recipient')} · {email}</Text>
            <NativeSelect label={label('schedule', 'Schedule')} data={options(['daily','weekly','monthly'])}
                value={schedule.frequency} onChange={event => update({ frequency: event.target.value })} />
            {schedule.frequency === 'weekly' && <Group>{weekdays.map((day, index) =>
                <Checkbox key={day} label={label(day.toLowerCase(), day)} checked={schedule.days.includes(index)}
                    onChange={event => update({ days: event.target.checked ? [...schedule.days, index] : schedule.days.filter(d => d !== index) })} />
            )}</Group>}
            {schedule.frequency === 'monthly' && <NativeSelect label={label('day','Day')} value={String(schedule.monthDay)}
                data={Array.from({ length: 32 }, (_, d) => ({ value: String(d), label: d ? String(d) : label('last-day','Last day') }))}
                onChange={event => update({ monthDay: Number(event.target.value) })} />}
            <Group grow>
                <TextInput type="time" label={label('time','Time')} value={schedule.time.slice(0,5)} onChange={event => update({ time: event.target.value })} />
                <TextInput label={label('timezone','Time zone')} value={schedule.zone} list="grid-zones" onChange={event => update({ zone: event.target.value })} />
                <datalist id="grid-zones">{Intl.supportedValuesOf?.('timeZone').map(id => <option key={id} value={id} />)}</datalist>
            </Group>
            <Group grow>
                <TextInput type="date" label={label('start-date','Start date')} value={schedule.start} onChange={event => update({ start: event.target.value })} />
                <TextInput type="date" label={label('end-date','End date')} value={schedule.end || ''} onChange={event => update({ end: event.target.value || null })} />
            </Group>
            <Text size="sm">{label('next-run','Next run')} · {valid || (result?.form === form ? label('invalid-schedule','Check dates and schedule') : '…')}</Text>
            {result?.data?.dates.map(({ field, rule: original, range }, index, dates) => {
                const rule = form.rules[index] ?? original;
                const adjust = patch => change({ rules: dates.map((item, i) => i === index ? { ...rule, ...patch } : form.rules[i] ?? item.rule) });
                return <Stack key={field + index} gap="xs">
                    <Text size="sm">{field} · {range}</Text>
                    <Group grow>
                        <NativeSelect aria-label={field} value={rule.mode} data={options(['fixed','last','previous','current'])} onChange={event => adjust({ mode: event.target.value })} />
                        {rule.mode === 'fixed' ? <>
                            {['from','to'].map(key => <TextInput key={key} type="date" aria-label={label(key,key)} value={rule[key] ?? ''} onChange={event => adjust({ [key]: event.target.value })} />)}
                        </> : <>
                            {rule.mode === 'last' && <TextInput type="number" min={1} aria-label={label('count','Count')} value={rule.count} onChange={event => adjust({ count: Number(event.target.value) })} />}
                            <NativeSelect aria-label={label('unit','Unit')} data={options(['day','week','month','quarter','year'])} value={rule.unit} onChange={event => adjust({ unit: event.target.value })} />
                            <TextInput type="number" min={0} label={label('offset-days','Offset days')} value={rule.offset} onChange={event => adjust({ offset: Number(event.target.value) })} />
                        </>}
                    </Group>
                </Stack>;
            })}
            <Checkbox label={label('skip-empty','Skip email when there are no rows')} checked={form.skipEmpty} onChange={event => change({ skipEmpty: event.target.checked })} />
            {error && <Text role="alert">{label('subscription-error','Could not save. Check your access and schedule.')}</Text>}
            <Group justify="end">
                <Button variant="subtle" onClick={close}>{t('action.cancel','Cancel')}</Button>
                {!initial && <Button variant="outline" disabled={!valid || busy} onClick={() => submit(true)}>{t('action.save-and-send','Save and send now')}</Button>}
                <Button disabled={!valid || busy} onClick={() => submit(false)}>{t('action.save','Save')}</Button>
            </Group>
        </Stack>
    </Modal>;
}
