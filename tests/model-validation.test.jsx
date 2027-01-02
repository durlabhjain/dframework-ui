import { expect, it, vi } from 'vite-plus/test';
import { UiModel } from '../src/lib/components/Grid/ui-models';

vi.mock('../src/lib/components/Grid/index', () => ({ default: () => null }));
vi.mock('../src/lib/components/Grid/ChildGridTabs', () => ({ default: () => null }));
vi.mock('../src/lib/components/Form/Form', () => ({ default: () => null }));

const schema = (...columns) => new UiModel({ columns }).getValidationSchema();
const message = (result) => result.error?.issues[0]?.message;

it('rejects a blank email even when the column is optional', () => {
    const email = schema({ field: 'email', type: 'email', label: 'Email' });
    for (const value of ['', '   ', null]) expect(message(email.safeParse({ email: value }))).toBe('Email: invalid email format');
    expect(email.safeParse({ email: ' a@b.co ' }).success).toBe(true);
});

it('rejects a blank password but accepts the unchanged-password placeholder', () => {
    const password = schema({ field: 'password', type: 'password', label: 'Password' });
    for (const value of ['', null, 'short']) expect(message(password.safeParse({ password: value }))).toBe('Password: invalid password');
    expect(password.safeParse({ password: '******' }).success).toBe(true);
    expect(password.safeParse({ password: 'Abcdef1!' }).success).toBe(true);
});

it('applies a minimum length to an empty string but not to a null value', () => {
    const code = schema({ field: 'code', type: 'string', label: 'Code', min: 3 });
    for (const value of ['', '  ', 'ab']) expect(message(code.safeParse({ code: value }))).toBe('Code: minimum 3 characters');
    expect(code.safeParse({ code: null }).success).toBe(true);
    expect(code.safeParse({ code: 'abc' }).success).toBe(true);
});

it('keeps an empty optional number valid and rejects a null file link', () => {
    const model = schema({ field: 'count', type: 'number', label: 'Count', min: 1 }, { field: 'link', type: 'fileUpload', label: 'Link' });
    expect(model.safeParse({ count: '', link: '' }).success).toBe(true);
    expect(message(model.safeParse({ count: null, link: null }))).toBe('Link: required');
});

it('reports a missing key through the translated rules and still runs record rules', () => {
    const model = schema(
        { field: 'name', type: 'string', label: 'Name', required: true },
        { field: 'email', type: 'email', label: 'Email' },
        { field: 'confirm', type: 'string', label: 'Confirm', validate: 'compare:name' }
    );
    const result = model.safeParse({ confirm: 'x' });
    expect(result.error.issues.map(issue => issue.message)).toEqual(['Name: required', 'Confirm: must match Name']);
});

it('treats an empty list as no choice in a required multi-select', () => {
    const tags = schema({ field: 'tags', type: 'autocomplete', multiSelect: true, label: 'Tags', required: true });
    expect(tags.safeParse({ tags: [] }).success).toBe(false);
    expect(tags.safeParse({ tags: [1] }).success).toBe(true);
});

it('gives column rules the Zod builders, not the whole library with every language', () => {
    let builders;
    const result = schema({ field: 'code', label: 'Code', validate: (config, context) => {
        builders = context.z;
        return context.z.string().min(2, 'Code: too short');
    } }).safeParse({ code: 'a' });
    expect(result.error.issues[0].message).toBe('Code: too short');
    expect(builders.locales).toBeUndefined();
});
