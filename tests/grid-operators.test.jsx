import { expect, it } from 'vite-plus/test';
import { getGridBooleanOperators, getGridDateOperators, getGridNumericOperators,
    getGridSingleSelectOperators, getGridStringOperators } from '../grid-operators.js';

const predicate = (operators, name, value) =>
    operators.find(operator => operator.value === name).getApplyFilterFn({ value });

it('matches saved text lists literally and case insensitively', () => {
    expect(predicate(getGridStringOperators(), 'isAnyOf', ['New York', 'LA'])('new york')).toBe(true);
    expect(predicate(getGridStringOperators(), 'contains', '.*')('abc')).toBe(false);
    expect(predicate(getGridStringOperators(), 'isAnyOf', [])).toBeNull();
});

it('distinguishes blanks from zero, false and numeric lookup IDs', () => {
    expect(predicate(getGridNumericOperators(), '=', '0')(null)).toBe(false);
    expect(predicate(getGridNumericOperators(), 'isEmpty')(0)).toBe(false);
    expect(predicate(getGridBooleanOperators(), 'is', 'false')(false)).toBe(true);
    expect(predicate(getGridSingleSelectOperators(), 'isAnyOf', [0, 3])('0')).toBe(true);
});

it('applies date and date-time boundaries at the displayed precision', () => {
    const start = '2026-12-20T09:30:00';
    expect(predicate(getGridDateOperators(), 'is', start)('2026-12-20T16:00:00')).toBe(true);
    expect(predicate(getGridDateOperators(true), 'after', start)('2026-12-20T09:30:30')).toBe(false);
    expect(predicate(getGridDateOperators(true), 'after', start)('2026-12-20T09:31:00')).toBe(true);
    expect(predicate(getGridDateOperators(), 'before', start)('invalid')).toBe(false);
});

it('keeps blank cells for negated text, number and select filters, but not for dates', () => {
    expect(predicate(getGridStringOperators(), 'doesNotContain', 'x')(null)).toBe(true);
    expect(predicate(getGridStringOperators(), 'doesNotEqual', 'x')('')).toBe(true);
    expect(predicate(getGridNumericOperators(), '!=', 3)(null)).toBe(true);
    expect(predicate(getGridSingleSelectOperators(), 'not', 'Closed')(undefined)).toBe(true);
    expect(predicate(getGridStringOperators(), 'contains', 'x')(null)).toBe(false);
    expect(predicate(getGridDateOperators(), 'not', '2026-12-20')(null)).toBe(false);
});

it('trims the text being searched for and ignores a filter of spaces', () => {
    expect(predicate(getGridStringOperators(), 'equals', ' Acme ')('acme')).toBe(true);
    expect(predicate(getGridStringOperators(), 'isAnyOf', ['Acme '])('Acme')).toBe(true);
    expect(predicate(getGridStringOperators(), 'contains', '  ')).toBeNull();
});
