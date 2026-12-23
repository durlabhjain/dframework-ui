import { Button, Checkbox, Group, NumberInput, Popover, Select, Stack, TextInput, Textarea } from "@mantine/core";
import { DateInput, DatePickerInput } from "@mantine/dates";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import dayjs from "dayjs";
import { t as dateIssue } from "./dateIssue-D8nnoSYV.js";
import { i as layers, n as DateTimePicker, r as TimePicker, t as DatePicker } from "./CalendarField-Kt52RziF.js";
import { t as LookupSelect } from "./LookupSelect-m6YODdtD.js";

// src/lib/optional/ConfigForm.jsx
const inputs = {
	text: TextInput,
	textarea: Textarea,
	number: NumberInput,
	select: Select,
	checkbox: Checkbox,
	date: DatePickerInput
};
function Control({ column, field, form, disabled }) {
	const { type = "text", label, name, props, render, required } = column;
	const error = field.state.meta.errors[0];
	const common = {
		...props,
		name,
		label,
		disabled: disabled || props?.disabled,
		withAsterisk: required,
		error: error?.message ?? error,
		onBlur: field.handleBlur
	};
	if (render) return render({
		field,
		form,
		inputProps: common
	});
	const Input = inputs[type];
	if (!Input) throw new Error(`Unsupported field type: ${type}`);
	if (type === "checkbox") return /* @__PURE__ */ jsx(Checkbox, {
		...common,
		checked: Boolean(field.state.value),
		onChange: (event) => field.handleChange(event.currentTarget.checked)
	});
	const direct = type === "date" || type === "select" || type === "number";
	return /* @__PURE__ */ jsx(Input, {
		...common,
		value: field.state.value ?? (direct && type !== "number" ? null : ""),
		onChange: direct ? (value) => field.handleChange(value) : (event) => field.handleChange(event.currentTarget.value)
	});
}
function ConfigForm({ fields, initialValues, schema, onSubmit, onCancel, submitLabel, cancelLabel, disabled = false }) {
	const form = useForm({
		defaultValues: initialValues,
		validators: { onSubmitAsync: schema },
		onSubmit: async ({ value }) => {
			if (disabled) return;
			await onSubmit(await z.parseAsync(schema, value));
		}
	});
	return /* @__PURE__ */ jsx("form", {
		noValidate: true,
		onSubmit: (event) => {
			event.preventDefault();
			event.stopPropagation();
			if (!disabled && !form.state.isSubmitting) form.handleSubmit();
		},
		children: /* @__PURE__ */ jsxs(Stack, {
			gap: "sm",
			children: [fields.map((column) => /* @__PURE__ */ jsx(form.Field, {
				name: column.name,
				children: (field) => /* @__PURE__ */ jsx(Control, {
					column,
					form,
					field,
					disabled
				})
			}, column.name)), /* @__PURE__ */ jsx(form.Subscribe, {
				selector: (state) => state.isSubmitting,
				children: (busy) => /* @__PURE__ */ jsxs(Group, {
					justify: "flex-end",
					children: [/* @__PURE__ */ jsx(Button, {
						type: "submit",
						loading: busy,
						disabled,
						children: submitLabel
					}), onCancel && /* @__PURE__ */ jsx(Button, {
						type: "button",
						variant: "default",
						disabled: busy,
						onClick: onCancel,
						children: cancelLabel
					})]
				})
			})]
		})
	});
}

// src/lib/optional/DateRangeField.jsx
const iso = (value) => dayjs(value).format("YYYY-MM-DD");
function DateRangeField({ value, onAccept, min, max, maxRangeDays, labels, disabled, format, size, fullWidth }) {
	const [draft, setDraft] = useState(null);
	const [start, end] = draft ?? value;
	const capped = start && maxRangeDays > 0 ? iso(dayjs(start).add(maxRangeDays, "day")) : null;
	const limit = capped && (!max || capped < max) ? capped : max;
	const valid = Boolean(start && end && !dateIssue(start, {
		min,
		max
	}) && !dateIssue(end, {
		min: start,
		max: limit
	}));
	const close = (accept) => {
		setDraft(null);
		if (accept && valid && !disabled) onAccept([start, end]);
	};
	const changeStart = (next) => {
		let nextEnd = end;
		if (next && maxRangeDays > 0) {
			const suggested = iso(dayjs(next).add(maxRangeDays, "day"));
			nextEnd = max && suggested > max ? max : suggested;
		} else if (next && end && next > end) nextEnd = null;
		setDraft([next, nextEnd]);
	};
	const props = {
		size,
		disabled,
		valueFormat: format,
		clearable: true,
		popoverProps: { withinPortal: false }
	};
	const caption = value.map((date, index) => date ? dayjs(date).format(format) : index ? labels.end : labels.start).join(" – ");
	return /* @__PURE__ */ jsxs(Popover, {
		opened: draft !== null,
		onDismiss: () => close(true),
		position: "bottom-start",
		trapFocus: true,
		returnFocus: true,
		closeOnEscape: false,
		zIndex: layers.modal,
		children: [/* @__PURE__ */ jsx(Popover.Target, { children: /* @__PURE__ */ jsx(Button, {
			variant: "default",
			size,
			disabled,
			fullWidth,
			onClick: () => draft ? close(true) : setDraft(value),
			children: caption
		}) }), /* @__PURE__ */ jsx(Popover.Dropdown, {
			onKeyDown: (event) => {
				if (event.key === "Escape") {
					event.stopPropagation();
					close(false);
				}
			},
			children: /* @__PURE__ */ jsxs(Stack, {
				gap: "xs",
				children: [
					/* @__PURE__ */ jsx(DateInput, {
						...props,
						label: labels.start,
						value: start,
						onChange: changeStart,
						minDate: min,
						maxDate: max
					}),
					/* @__PURE__ */ jsx(DateInput, {
						...props,
						label: labels.end,
						value: end,
						onChange: (next) => setDraft([start, next]),
						minDate: start ?? min,
						maxDate: limit
					}),
					/* @__PURE__ */ jsxs(Group, {
						justify: "flex-end",
						children: [/* @__PURE__ */ jsx(Button, {
							variant: "default",
							onClick: () => close(false),
							children: labels.cancel
						}), /* @__PURE__ */ jsx(Button, {
							disabled: !valid || disabled,
							onClick: () => close(true),
							children: labels.accept
						})]
					})
				]
			})
		})]
	});
}

export { ConfigForm, DatePicker, DateRangeField, DateTimePicker, LookupSelect, TimePicker };
//# sourceMappingURL=forms.js.map