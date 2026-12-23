import { useState } from 'react';
import { splitFilterValues } from './gridOperators';
import { ClearableNumber } from './TableControls';
// undefined for anything that isn't a number at all, so it is left out instead of filtered on;
// an isAnyOf list is coerced entry by entry
export const toIntegerFilterValue = (value) => {
    if (Array.isArray(value)) {
        return value.map(toIntegerFilterValue).filter(entry => entry !== undefined);
    }
    // Accept a complete numeric value, not a numeric prefix such as "12abc" or "1e".
    // Check blanks before Number(), which would otherwise turn an empty input into zero.
    if (typeof value !== 'number' && (typeof value !== 'string' || value.trim() === '')) return undefined;
    const integer = Math.trunc(Number(value));
    return Number.isFinite(integer) ? integer : undefined;
};

const NumberInput = ({ item, applyValue, colDef }) => (
    <ClearableNumber aria-label={colDef.headerName ?? item.field} style={{ width: '100%' }}
        value={item.value ?? ''} onChange={event => applyValue({ ...item, value: event.target.value })}
        onClear={() => applyValue({ ...item, value: '' })} />
);
function NumberList({ item, applyValue, colDef }) {
    const [draft, setDraft] = useState('');
    const values = Array.isArray(item.value) ? item.value : [];
    const add = value => {
        const entries = toIntegerFilterValue(splitFilterValues(value, true));
        if (entries.length) applyValue({ ...item, value: [...new Set([...values, ...entries])] });
        setDraft('');
    };
    return <div>
        {values.map(value => <button key={value} type="button" onClick={() =>
            applyValue({ ...item, value: values.filter(entry => entry !== value) })}>{value}</button>)}
        <input aria-label={colDef.headerName ?? item.field} type="number" style={{ width: '100%' }} value={draft}
            onChange={event => setDraft(event.target.value)} onBlur={() => add(draft)}
            onPaste={event => { event.preventDefault(); add(event.clipboardData.getData('text')); }}
            onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ',') { event.preventDefault(); add(draft); }
            }} />
    </div>;
}

// Keep custom filter inputs mounted when lookups or translations change.
const integerFilterInputs = new WeakMap();
const asIntegerFilterInput = (InputComponent) => {
    if (!integerFilterInputs.has(InputComponent)) {
        const IntegerFilterInput = ({ applyValue, ...props }) => (
            <InputComponent
                {...props}
                applyValue={(item) => applyValue({
                    ...item,
                    value: toIntegerFilterValue(item.value),
                })}
            />
        );
        IntegerFilterInput.displayName = 'IntegerFilterInput';
        integerFilterInputs.set(InputComponent, IntegerFilterInput);
    }
    return integerFilterInputs.get(InputComponent);
};

// Restricts every value-taking operator to whole numbers; isEmpty/isNotEmpty carry no input to wrap
export const withIntegerFilterValues = (operators) => operators.map(op => op.requiresFilterValue === false ? op : ({
    ...op, InputComponent: asIntegerFilterInput(op.InputComponent ?? (op.value === 'isAnyOf' ? NumberList : NumberInput))
}));
