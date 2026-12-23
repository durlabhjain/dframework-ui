import { Loader, MultiSelect, Select } from "@mantine/core";
import { i as layers } from "./CalendarField-Kt52RziF.js";
import { jsx } from "react/jsx-runtime";

// src/lib/components/options.js
const optionsById = (options) => new Map(options.map((option) => [String(option.value), option]));
const typedValue = (rows, id) => rows.get(id)?.value ?? id;
const optionKey = (item) => item.key ?? typeof item.value + ":" + item.value;

// src/lib/optional/LookupSelect.jsx
function LookupSelect({ multiple, options = [], selected = [], value, onChange, onSearch, loading, disabled, optionDisabled, optionStyle, emptyValue = "", ...props }) {
	const Control = multiple ? MultiSelect : Select;
	const rows = optionsById(options);
	const visible = new Set(rows.keys());
	for (const row of selected) if (!rows.has(String(row.value))) rows.set(String(row.value), row);
	const original = (id) => typedValue(rows, id);
	return /* @__PURE__ */ jsx(Control, {
		searchable: true,
		clearable: true,
		comboboxProps: { zIndex: layers.popover },
		maxDropdownHeight: 280,
		...multiple ? {} : { allowDeselect: false },
		...props,
		disabled,
		data: Array.from(rows, ([id, row]) => ({
			value: id,
			label: String(row.label ?? ""),
			disabled: optionDisabled?.(row)
		})),
		value: multiple ? (value ?? []).map(String) : value == null || value === emptyValue ? null : String(value),
		onInput: (event) => onSearch?.(event.target.value),
		onDropdownClose: () => {
			onSearch?.("");
			props.onDropdownClose?.();
		},
		filter: onSearch ? ({ options: items }) => items.filter((item) => visible.has(item.value)) : void 0,
		rightSection: loading ? /* @__PURE__ */ jsx(Loader, { size: 16 }) : void 0,
		renderOption: ({ option }) => /* @__PURE__ */ jsx("span", {
			style: optionStyle?.(rows.get(option.value)),
			children: option.label
		}),
		onChange: (next) => {
			if (disabled) return;
			onSearch?.("");
			onChange(multiple ? next.map(original) : next == null ? emptyValue : original(next));
		}
	});
}

export { typedValue as i, optionKey as n, optionsById as r, LookupSelect as t };
//# sourceMappingURL=LookupSelect-m6YODdtD.js.map