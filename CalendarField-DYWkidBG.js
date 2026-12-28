import { DateInput, DateTimePicker as DateTimePicker$1, TimePicker as TimePicker$1, YearPickerInput, useDatesContext } from "@mantine/dates";
import { IconCalendar, IconClock } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat.js";
import { jsx } from "react/jsx-runtime";

// src/lib/layers.js
const layers = {
	modal: 1500,
	popover: 1600,
	nested: 1650,
	tooltip: 1700
};

// src/lib/optional/CalendarField.jsx
dayjs.extend(customParseFormat);
function CalendarField({ kind, value, onChange, onAccept, onError, minDate, maxDate, minDateTime, maxDateTime, disableFuture, disablePast, shouldDisableDate, disabled, readOnly, label, name, format, required, onBlur, "aria-label": accessibleLabel, views, slotProps, helperText, error, autoFocus, id, rightSection, commitOnAccept, placeholder }) {
	const committed = value ? dayjs(value) : null;
	const [draft, setDraft] = useState();
	const draftRef = useRef();
	const date = commitOnAccept && draft !== void 0 ? draft : committed;
	const locale = useDatesContext().getLocale();
	const min = minDateTime || minDate;
	const max = maxDateTime || maxDate;
	const lower = disablePast && (!min || dayjs(min).isBefore(dayjs(), "day")) ? dayjs() : min;
	const upper = disableFuture && (!max || dayjs(max).isAfter(dayjs(), "day")) ? dayjs() : max;
	const unit = kind === "datetime" ? "second" : "day";
	const issue = !date ? null : !date.isValid() ? "invalidDate" : lower && date.isBefore(lower, unit) ? "minDate" : upper && date.isAfter(upper, unit) ? "maxDate" : null;
	const lastIssue = useRef();
	useEffect(() => {
		if (lastIssue.current === issue) return;
		lastIssue.current = issue;
		onError?.(issue);
	}, [issue, onError]);
	const field = typeof slotProps?.textField === "function" ? slotProps.textField({ error: Boolean(issue) }) : slotProps?.textField;
	const mandatory = required ?? field?.required;
	const failed = Boolean(error || field?.error || issue);
	const text = field?.helperText || helperText || void 0;
	const clearable = !readOnly && !mandatory && !rightSection;
	const icon = kind === "time" ? /* @__PURE__ */ jsx(IconClock, {
		size: 16,
		"aria-hidden": "true"
	}) : /* @__PURE__ */ jsx(IconCalendar, {
		size: 16,
		"aria-hidden": "true"
	});
	const props = {
		"aria-label": accessibleLabel,
		label,
		name,
		id: id ?? field?.id,
		disabled,
		readOnly,
		autoFocus,
		required: mandatory,
		onBlur: () => onBlur?.({ target: { name } }),
		size: field?.size === "small" ? "xs" : "sm",
		style: {
			width: "100%",
			...field?.style
		},
		placeholder: placeholder ?? (typeof format === "string" ? format : void 0),
		error: failed ? text || true : void 0,
		description: failed ? void 0 : text,
		clearable,
		rightSection: rightSection ?? (clearable && date?.isValid() ? void 0 : icon),
		rightSectionPointerEvents: rightSection || clearable && date?.isValid() ? void 0 : "none"
	};
	const change = (next) => {
		if (disabled || readOnly) return;
		draftRef.current = void 0;
		setDraft(void 0);
		onChange?.(next);
		onAccept?.(next);
	};
	const commitDraft = () => {
		if (draftRef.current !== void 0) change(draftRef.current);
	};
	if (kind === "time") return /* @__PURE__ */ jsx(TimePicker$1, {
		...props,
		value: date?.format("HH:mm:ss") ?? "",
		onChange: (next) => change(next ? dayjs((date ?? dayjs()).format("YYYY-MM-DD") + "T" + next) : null)
	});
	const Component = kind === "datetime" ? DateTimePicker$1 : views?.length === 1 && views[0] === "year" ? YearPickerInput : DateInput;
	const pattern = kind === "datetime" ? "YYYY-MM-DD HH:mm:ss" : "YYYY-MM-DD";
	const clock = kind === "datetime" && typeof format === "string" ? {
		withSeconds: format.includes("ss"),
		timePickerProps: { format: /a/i.test(format) ? "12h" : "24h" }
	} : void 0;
	const typed = Component === DateInput && typeof format === "string" ? (text) => {
		const parsed = dayjs(text, [format, format.replace(/\bDD\b/, "D").replace(/\bMM\b/, "M")], locale, true);
		return parsed.isValid() ? parsed.format(pattern) : null;
	} : void 0;
	const pick = (next) => {
		if (!commitOnAccept || !next) return change(next ? dayjs(next) : null);
		draftRef.current = dayjs(next);
		setDraft(draftRef.current);
	};
	return /* @__PURE__ */ jsx(Component, {
		...props,
		...clock,
		valueFormat: format,
		dateParser: typed,
		popoverProps: { zIndex: layers.popover },
		...commitOnAccept && {
			submitButtonProps: { onClick: commitDraft },
			onDropdownClose: commitDraft
		},
		value: date?.isValid() ? date.format(pattern) : null,
		minDate: lower ? dayjs(lower).format(pattern) : void 0,
		maxDate: upper ? dayjs(upper).format(pattern) : void 0,
		excludeDate: shouldDisableDate ? (next) => shouldDisableDate(dayjs(next)) : void 0,
		onChange: pick
	});
}
const DatePicker = (props) => /* @__PURE__ */ jsx(CalendarField, {
	...props,
	kind: "date"
});
const DateTimePicker = (props) => /* @__PURE__ */ jsx(CalendarField, {
	...props,
	kind: "datetime"
});
const TimePicker = (props) => /* @__PURE__ */ jsx(CalendarField, {
	...props,
	kind: "time"
});

export { layers as i, DateTimePicker as n, TimePicker as r, DatePicker as t };
//# sourceMappingURL=CalendarField-DYWkidBG.js.map