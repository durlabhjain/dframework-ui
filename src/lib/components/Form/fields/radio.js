import { Flex, Radio } from '@mantine/core';

export default function Field({ column, field, form, orientation = 'row', lookups, fieldConfigs = {}, mode, tTranslate, tOpts }) {
    const value = form.values[field];
    const disabled = column.readOnly || column.disableForValues?.includes(value) || (mode !== 'copy' && fieldConfigs.disabled);
    return <Radio.Group name={field} aria-label={column.accessibleLabel} value={String(value ?? '')}
        error={form.touched[field] && form.errors[field]}
        onChange={next => { if (!disabled) form.setFieldValue(field, next); }}>
        <Flex direction={orientation} gap="sm" wrap="wrap">
            {lookups?.[column.lookup]?.map(option =>
                <Radio key={option.value} value={String(option.value)} label={tTranslate(option.label, tOpts)} disabled={disabled} />
            )}
        </Flex>
    </Radio.Group>;
}
