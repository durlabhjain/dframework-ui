import { selectionChange } from '../selection';
import { expect, it, vi } from 'vite-plus/test';
import { UiModel } from '../src/lib/components/Grid/ui-models';

vi.mock('../src/lib/components/Grid/index', () => ({ default: () => null }));
vi.mock('../src/lib/components/Grid/ChildGridTabs', () => ({ default: () => null }));
vi.mock('../src/lib/components/Form/Form', () => ({ default: () => null }));

const build = (options = {}, context = {}) => {
    const model = new UiModel({ columns: [{
        field: 'choice', type: 'select', label: 'Choice', required: true, validate: 'selection', ...options
    }] });
    return model.getValidationSchema(context);
};

it.each(['select', 'remoteSelect'])('validates %s without converting ids to strings', type => {
    const schema = build({ type });
    for (const choice of [null, undefined, '', 0, '0']) {
        expect(() => schema.parse({ choice })).toThrow('Choice: required');
    }
    expect(schema.parse({ choice: 42 }).choice).toBe(42);
    const allowZero = build({ type, treatZeroAsEmpty: false });
    for (const choice of [0, '0']) expect(allowZero.parse({ choice }).choice).toBe(choice);
    expect(allowZero.safeParse({ choice: '' }).success).toBe(false);
});

it('validates array presence independently of the values and localizes the error', () => {
    const required = build({ multiSelect: true, requiredMessageKey: 'missing' }, {
        tTranslate: key => key === 'missing' ? 'Pick a day' : key
    });
    for (const choice of [[], null, undefined]) expect(() => required.parse({ choice })).toThrow('Pick a day');
    expect(required.safeParse({ choice: '1,2' }).success).toBe(false);
    expect(required.parse({ choice: [0] }).choice).toEqual([0]);
    const optional = build({ multiSelect: true, required: false });
    for (const choice of [null, undefined, []]) expect(optional.safeParse({ choice }).success).toBe(true);
});

it('preserves requiredIfNew and legacy select defaults', () => {
    const options = { required: false, requiredIfNew: true };
    expect(build(options, { id: 0 }).safeParse({ choice: 0 }).success).toBe(false);
    expect(build(options, { id: 4 }).safeParse({ choice: null }).success).toBe(true);
    const legacy = build({ validate: undefined });
    expect(legacy.parse({ choice: 42 }).choice).toBe('42');
    expect(legacy.safeParse({ choice: 0 }).success).toBe(false);
});

it('normalizes lookup rows without dropping zero, empty labels or dependent values', () => {
    expect(UiModel.mapLookupItem([0, 'Left'])).toEqual({ value: 0, label: 'Left' });
    expect(UiModel.mapLookupItem({ LookupId: 0, value: 3, DisplayValue: '', name: 'Other', SKU: 'ABC' }))
        .toEqual({ value: 0, label: '', SKU: 'ABC' });
    expect(UiModel.mapLookupItem({ id: '8', name: 'Eight' })).toEqual({ value: '8', label: 'Eight' });
    expect(UiModel.mapLookupItem({ value: '9', label: 'Nine' })).toEqual({ value: '9', label: 'Nine' });
});

it('resets dependencies before custom logic and copies metadata from option zero', () => {
    const setFieldValue = vi.fn();
    const onChange = selectionChange({
        reset: { owner: null }, copy: { code: 'sku' }, afterChange: () => setFieldValue.mock.calls.length
    });
    expect(onChange({ form: { setFieldValue }, value: 0, options: [{ value: 0, sku: 'A' }] })).toBe(2);
    expect(setFieldValue.mock.calls).toEqual([['owner', null, false], ['code', 'A']]);
    expect(onChange({ form: { setFieldValue }, value: '' })).toBe(3);
});

it('reports Zod field and record rules together and preserves other record keys', () => {
    const model = new UiModel({ columns: [
        { field: 'min', label: 'Minimum', type: 'number', min: 1 },
        { field: 'max', label: 'Maximum', type: 'number', validate: (_schema, { check }) =>
            check('Out of order', (value, record) => value >= record.min) }
    ] });
    const schema = model.getValidationSchema();
    expect(schema.safeParse({ min: 0, max: -1 }).error.issues.map(issue => issue.path[0])).toEqual(['min', 'max']);
    expect(schema.parse({ min: 2, max: 4, extra: 7 }).extra).toBe(7);
});
