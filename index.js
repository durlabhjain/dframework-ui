import * as React from "react";
import React$1, { createContext, memo, use, useCallback, useContext, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ActionIcon, Affix, Alert, Anchor, Box, Breadcrumbs, Button, Center, Checkbox, Divider, Flex, Grid, Group, Loader, Menu, Modal, MultiSelect, NativeSelect, NumberInput as NumberInput$1, Paper, PasswordInput, Radio, Select, Stack, Table, Tabs, TagsInput, Text, TextInput, Textarea, Title, Tooltip } from "@mantine/core";
import { C as frameworkTheme, S as designColors, _ as displayValue, a as buildCsv, b as ThemeBoundary, c as downloadText, d as currentSearchParams, f as generateId, g as cellValue, h as writeListState, i as areEqual, l as getDefaultOperator, m as stripListStateFromUrl, n as TanStackGrid, o as clampSplitHeight, p as readListState, r as ClearableNumber, s as convertDefaultSort, t as StandaloneGrid, u as clearListState, v as resolveFilterOperators, x as FrameworkProvider, y as withMultiValueTagInput } from "./TanStackGrid-C-KUkNuH.js";
import { useTranslation, withTranslation } from "react-i18next";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { i as layers, n as DateTimePicker, r as TimePicker, t as DatePicker } from "./CalendarField-DYWkidBG.js";
import { IconArticle, IconCaretDownFilled, IconCheck, IconCopy, IconDeviceFloppy, IconDownload, IconHistory, IconMinus, IconPencil, IconPlus, IconRefresh, IconSettings, IconTrash, IconX } from "@tabler/icons-react";
import dayjs from "dayjs";
import { i as getGridSingleSelectOperators, n as getGridDateOperators, o as splitFilterValues, r as getGridNumericOperators } from "./gridOperators-DF2wolae.js";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";
import { i as typedValue, n as optionKey, r as optionsById, t as LookupSelect } from "./LookupSelect-qpBFnyRR.js";
import { evaluate, useForm, useStore } from "@tanstack/react-form";
import { z } from "zod";
import { n as mapLookupItem, t as getSelectionSchema } from "./selection-Ci1h5iJb.js";
import { useMediaQuery } from "@mantine/hooks";

// src/lib/errors.js
/**
* Centralized error code registry.
*
* Each code is a stable, dot-namespaced key that can be used directly as an
* i18next translation key. Consuming applications add these keys to their
* translation files to override the default English messages in ERROR_MESSAGES.
*
* Pattern: error.<domain>_<verb>
*/
const ERROR_CODES = {
	SESSION_EXPIRED: "error.session_expired",
	ACCESS_DENIED: "error.access_denied",
	NETWORK_FAILURE: "error.network_failure",
	INTERNAL_SERVER_ERROR: "error.internal_server_error",
	LOAD_FAILED: "error.load_failed",
	SAVE_FAILED: "error.save_failed",
	DELETE_FAILED: "error.delete_failed",
	DELETE_NO_RECORD: "error.delete_no_record",
	LOOKUPS_FAILED: "error.lookups_failed",
	SELECT_AT_LEAST_ONE: "error.select_at_least_one",
	DATA_LOAD_FAILED: "error.data_load_failed",
	LIST_LIMIT_EXCEEDED: "error.list_limit_exceeded",
	EXPORT_LIMIT_EXCEEDED: "error.export_limit_exceeded",
	API_UNDEFINED: "error.api_undefined",
	AN_ERROR_OCCURRED: "error.an_error_occurred",
	UNKNOWN: "error.unknown"
};
/**
* Default English messages keyed by error code.
*
* These serve as the built-in fallback when the consuming application has not
* provided a translation for a given code. Place these keys in your i18next
* translation JSON to localize them.
*
* @example i18n translation file entry
*   {
*     "error": {
*       "save_failed": "Echec de l'enregistrement",
*       ...
*     }
*   }
*/
const ERROR_MESSAGES = {
	[ERROR_CODES.SESSION_EXPIRED]: "Session Expired!",
	[ERROR_CODES.ACCESS_DENIED]: "Access Denied!",
	[ERROR_CODES.NETWORK_FAILURE]: "Network failure or server unreachable. Please try again.",
	[ERROR_CODES.INTERNAL_SERVER_ERROR]: "Internal Server Error",
	[ERROR_CODES.LOAD_FAILED]: "Could not load record",
	[ERROR_CODES.SAVE_FAILED]: "Save failed",
	[ERROR_CODES.DELETE_FAILED]: "Delete failed",
	[ERROR_CODES.DELETE_NO_RECORD]: "Delete failed. No active record.",
	[ERROR_CODES.LOOKUPS_FAILED]: "Could not load lookups",
	[ERROR_CODES.AN_ERROR_OCCURRED]: "An error occurred.",
	[ERROR_CODES.UNKNOWN]: "An unknown error occurred.",
	[ERROR_CODES.SELECT_AT_LEAST_ONE]: "Please select at least one record to proceed.",
	[ERROR_CODES.DATA_LOAD_FAILED]: "Could not load data",
	[ERROR_CODES.LIST_LIMIT_EXCEEDED]: "Paging stops after the first {{limit}} records. Apply filters to narrow the results.",
	[ERROR_CODES.EXPORT_LIMIT_EXCEEDED]: "Cannot export more than {{limit}} records. Apply filters to narrow the results.",
	[ERROR_CODES.API_UNDEFINED]: "This action requires an API endpoint."
};
/**
* Resolves an error code or plain string to a displayable message.
*
* When the consuming app supplies an i18next `t` function the error is
* translated; otherwise the built-in English message is used as a fallback.
*
* @param {string} codeOrMessage - An ERROR_CODES value or a plain message string.
* @param {Function} [t] - Optional i18next t() function from useTranslation().
* @returns {string}
*/
const resolveErrorMessage = (codeOrMessage, t, values) => {
	const effectiveCode = codeOrMessage || ERROR_CODES.UNKNOWN;
	const isKnownCode = effectiveCode in ERROR_MESSAGES;
	const fallback = isKnownCode ? ERROR_MESSAGES[effectiveCode] : effectiveCode;
	if (isKnownCode && typeof t === "function") return t(effectiveCode, {
		...values,
		defaultValue: fallback
	});
	return values ? fallback.replace(/{{\s*(\w+)\s*}}/g, (match, name) => name in values ? values[name] : match) : fallback;
};
/** Server limit codes (`moreInfo.code` on a 400 list/export response) mapped to their error codes (#78318). */
const SERVER_LIMIT_CODES = Object.freeze({
	"list-limit-exceeded": ERROR_CODES.LIST_LIMIT_EXCEEDED,
	"export-limit-exceeded": ERROR_CODES.EXPORT_LIMIT_EXCEEDED
});
/** Localized "limit exceeded" message; the limit is shown with thousands separators. */
const resolveLimitMessage = (code, limit, t) => resolveErrorMessage(code, t, { limit: Number(limit).toLocaleString() });
/**
* Structured application error that pairs a stable error code with an optional
* server-supplied detail message and HTTP status.
*
* Using AppError instead of plain strings means callers receive a predictable
* shape regardless of which operation failed, and the display layer can
* translate the code independently of the service layer.
*
* @example
*   throw new AppError(ERROR_CODES.SAVE_FAILED, response.data.message, 200);
*
* @example
*   setError(new AppError(ERROR_CODES.NETWORK_FAILURE));
*/
var AppError = class extends Error {
	constructor(code, detail = null, httpStatus = null) {
		const effectiveCode = code || ERROR_CODES.UNKNOWN;
		super(ERROR_MESSAGES[effectiveCode] ?? effectiveCode);
		this.name = "AppError";
		this.code = effectiveCode;
		this.detail = detail;
		this.httpStatus = httpStatus;
	}
};

// src/lib/components/SnackBar/index.js
const SnackbarContext = createContext(null);
const colors = {
	error: "red",
	warning: "orange",
	success: "green",
	info: "blue"
};
const SnackbarProvider = ({ children }) => {
	const [snack, setSnack] = useState({
		open: false,
		title: null,
		message: null,
		severity: null,
		onAction: null
	});
	const { t } = useTranslation();
	const showMessage = useCallback((title, message, severity = "info", onAction) => {
		setSnack({
			open: true,
			title: typeof title === "string" ? title : String(title),
			message: message ? typeof message === "string" ? message : String(message) : null,
			severity,
			onAction: onAction ?? null
		});
	}, []);
	const showError = useCallback((title, message, severity = "error", onAction) => {
		showMessage(title, message, severity, onAction);
	}, [showMessage]);
	const showErrorCode = useCallback((code, message, severity = "error", onAction) => {
		const resolvedTitle = resolveErrorMessage(code, t);
		showMessage(resolvedTitle, message, severity, onAction);
	}, [showMessage, t]);
	const handleClose = useCallback(() => {
		const { onAction } = snack;
		setSnack((prev) => ({
			...prev,
			open: false,
			onAction: null
		}));
		if (onAction) onAction();
	}, [snack]);
	useEffect(() => {
		if (!snack.open) return;
		const timer = setTimeout(handleClose, 6e3);
		const escape = (event) => {
			if (event.key === "Escape") handleClose();
		};
		window.addEventListener("keydown", escape);
		return () => {
			clearTimeout(timer);
			window.removeEventListener("keydown", escape);
		};
	}, [snack.open, handleClose]);
	const contextValue = useMemo(() => ({
		showMessage,
		showError,
		showErrorCode
	}), [
		showMessage,
		showError,
		showErrorCode
	]);
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(SnackbarContext.Provider, {
		value: contextValue,
		children
	}), snack.open && /* @__PURE__ */ jsx(ThemeBoundary, { children: /* @__PURE__ */ jsx(Affix, {
		position: {
			bottom: 24,
			left: "50%"
		},
		zIndex: 2e3,
		style: {
			transform: "translateX(-50%)",
			maxWidth: "95vw"
		},
		children: /* @__PURE__ */ jsx(Alert, {
			variant: "filled",
			color: colors[snack.severity],
			role: "alert",
			onClose: handleClose,
			withCloseButton: true,
			children: snack.message ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("strong", { children: snack.title }), /* @__PURE__ */ jsx("div", { children: snack.message })] }) : snack.title
		})
	}) })] });
};
const useSnackbar = () => use(SnackbarContext);

// src/lib/components/AppModal.js
function AppModal({ open, onClose, busy = false, title, children, actions, withCloseButton = true, closeOnEscape = true, closeOnClickOutside = true, withOverlay = true, overlayProps, closeButtonProps, contentProps, bodyProps, compound = false, ...props }) {
	const dismissible = !busy && typeof onClose === "function";
	return /* @__PURE__ */ jsx(ThemeBoundary, { children: /* @__PURE__ */ jsxs(Modal.Root, {
		centered: true,
		zIndex: layers.modal,
		...props,
		opened: Boolean(open),
		closeOnEscape: dismissible && closeOnEscape,
		closeOnClickOutside: dismissible && closeOnClickOutside,
		onClose: () => {
			if (dismissible) onClose();
		},
		children: [withOverlay && /* @__PURE__ */ jsx(Modal.Overlay, { ...overlayProps }), /* @__PURE__ */ jsx(Modal.Content, {
			...contentProps,
			children: compound ? children : /* @__PURE__ */ jsxs(Fragment$1, { children: [
				(title != null || withCloseButton && dismissible) && /* @__PURE__ */ jsxs(Modal.Header, { children: [title != null && /* @__PURE__ */ jsx(Modal.Title, {
					component: "div",
					children: title
				}), withCloseButton && dismissible && /* @__PURE__ */ jsx(Modal.CloseButton, { ...closeButtonProps })] }),
				/* @__PURE__ */ jsx(Modal.Body, {
					...bodyProps,
					children
				}),
				actions && /* @__PURE__ */ jsx(Group, {
					justify: "flex-end",
					p: "md",
					children: actions
				})
			] })
		})]
	}) });
}
AppModal.Header = Modal.Header;
AppModal.Title = Modal.Title;
AppModal.Body = Modal.Body;
AppModal.CloseButton = Modal.CloseButton;

// src/lib/components/Dialog/index.js
function ConfirmDialog({ open, onConfirm, onCancel, title = "Confirm", okText, cancelText, yesNo, children, maxWidth = "sm", fullWidth = true, hideCancelButton, ...props }) {
	return /* @__PURE__ */ jsxs(AppModal, {
		...props,
		open,
		title,
		size: fullWidth ? maxWidth : "auto",
		onClose: typeof onCancel === "function" ? onCancel : void 0,
		withCloseButton: Boolean(onCancel),
		children: [children, (onConfirm || onCancel) && /* @__PURE__ */ jsxs(Group, {
			justify: "flex-end",
			mt: "md",
			children: [onCancel && !hideCancelButton && /* @__PURE__ */ jsx(Button, {
				variant: "default",
				onClick: onCancel,
				children: cancelText || (yesNo ? "No" : "Cancel")
			}), onConfirm && /* @__PURE__ */ jsx(Button, {
				"data-autofocus": true,
				onClick: onConfirm,
				children: okText || (yesNo ? "Yes" : "Ok")
			})]
		})]
	});
}
const dialogWidths = {
	xs: 444,
	sm: 600,
	md: 900,
	lg: 1200,
	xl: 1536
};
function DialogComponent({ maxWidth = "sm", ...props }) {
	return /* @__PURE__ */ jsx(ConfirmDialog, {
		...props,
		maxWidth: dialogWidths[maxWidth] ?? maxWidth
	});
}

// src/lib/components/Grid/GridSubscriptionDialog.js
function parseParameter(value) {
	try {
		return JSON.parse(value);
	} catch {
		return null;
	}
}
function wireForm({ schedule, ...rest }) {
	const time = schedule.time.length === 5 ? schedule.time + ":00" : schedule.time;
	return {
		...rest,
		schedule: {
			...schedule,
			time
		}
	};
}
const dateFormat = "YYYY-MM-DD";
const weekdays = [
	"Sunday",
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday"
];
function GridSubscriptionDialog({ initial, snapshot, title, email, zone, preview, save, close }) {
	const { t } = useTranslation();
	const label = (key, fallback) => t("label." + key, fallback);
	const [form, setForm] = useState(() => initial ?? {
		name: title + " " + dayjs().format(dateFormat),
		skipEmpty: false,
		rules: [],
		schedule: {
			frequency: "daily",
			time: "08:00",
			zone: zone || Intl.DateTimeFormat().resolvedOptions().timeZone,
			days: [1],
			monthDay: 1,
			start: dayjs().format(dateFormat),
			end: null
		}
	});
	const [result, setResult] = useState(null);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState(false);
	const schedule = form.schedule;
	const change = (patch) => setForm((current) => ({
		...current,
		...patch
	}));
	const update = (patch) => change({ schedule: {
		...schedule,
		...patch
	} });
	useEffect(() => {
		let current = true;
		const timer = setTimeout(async () => {
			try {
				const data = await preview(wireForm(form));
				if (current) setResult({
					form,
					data
				});
			} catch {
				if (current) setResult((previous) => ({
					form,
					data: { dates: previous?.data?.dates || [] }
				}));
			}
		}, 300);
		return () => {
			current = false;
			clearTimeout(timer);
		};
	}, [
		preview,
		form,
		schedule
	]);
	const columns = parseParameter(snapshot.parameters.cols);
	const caption = (field) => Array.isArray(columns) && columns.find((column) => column.ColumnName === field)?.Header || field;
	const valid = Array.isArray(columns) && columns.length > 0 && result?.form === form && result.data?.next;
	const submit = async (now) => {
		if (!valid || busy) return;
		setBusy(true);
		try {
			await save({
				...wireForm(form),
				rules: result.data.dates.map((item) => item.rule)
			}, now);
		} catch {
			setError(true);
			setBusy(false);
		}
	};
	const options = (values) => values.map((value) => ({
		value,
		label: label(value, value)
	}));
	return /* @__PURE__ */ jsx(Modal, {
		opened: true,
		onClose: close,
		size: "lg",
		title: t("action.subscribe", "Subscribe"),
		children: /* @__PURE__ */ jsxs(Stack, {
			gap: "sm",
			children: [
				/* @__PURE__ */ jsx(TextInput, {
					required: true,
					label: label("name", "Name"),
					value: form.name,
					disabled: !!initial,
					onChange: (event) => change({ name: event.target.value })
				}),
				/* @__PURE__ */ jsxs(Text, {
					size: "sm",
					children: [
						snapshot.preference || title,
						" · ",
						columns?.length ?? 0,
						" ",
						label("columns", "columns"),
						" · ",
						snapshot.parameters.sort,
						" ",
						snapshot.parameters.dir,
						" · Excel (.xlsx)"
					]
				}),
				snapshot.filters?.map((text) => /* @__PURE__ */ jsxs(Text, {
					size: "sm",
					children: [
						label("filter", "Filter"),
						" · ",
						text
					]
				}, text)),
				/* @__PURE__ */ jsx(Text, {
					size: "xs",
					c: "dimmed",
					children: label("filters-saved", "All filters on the page are saved. To change them, set them on the page and subscribe again.")
				}),
				/* @__PURE__ */ jsxs(Text, {
					size: "sm",
					children: [
						label("recipient", "Recipient"),
						" · ",
						email
					]
				}),
				/* @__PURE__ */ jsx(NativeSelect, {
					label: label("schedule", "Schedule"),
					data: options([
						"daily",
						"weekly",
						"monthly"
					]),
					value: schedule.frequency,
					onChange: (event) => update({ frequency: event.target.value })
				}),
				schedule.frequency === "weekly" && /* @__PURE__ */ jsx(Group, { children: weekdays.map((day, index) => /* @__PURE__ */ jsx(Checkbox, {
					label: label(day.toLowerCase(), day),
					checked: schedule.days.includes(index),
					onChange: (event) => update({ days: event.target.checked ? [...schedule.days, index] : schedule.days.filter((d) => d !== index) })
				}, day)) }),
				schedule.frequency === "monthly" && /* @__PURE__ */ jsx(NativeSelect, {
					label: label("day", "Day"),
					value: String(schedule.monthDay),
					data: Array.from({ length: 32 }, (_, d) => ({
						value: String(d),
						label: d ? String(d) : label("last-day", "Last day")
					})),
					onChange: (event) => update({ monthDay: Number(event.target.value) })
				}),
				/* @__PURE__ */ jsxs(Group, {
					grow: true,
					children: [
						/* @__PURE__ */ jsx(TextInput, {
							type: "time",
							label: label("time", "Time"),
							value: schedule.time.slice(0, 5),
							onChange: (event) => update({ time: event.target.value })
						}),
						/* @__PURE__ */ jsx(TextInput, {
							label: label("timezone", "Time zone"),
							value: schedule.zone,
							list: "grid-zones",
							onChange: (event) => update({ zone: event.target.value })
						}),
						/* @__PURE__ */ jsx("datalist", {
							id: "grid-zones",
							children: Intl.supportedValuesOf?.("timeZone").map((id) => /* @__PURE__ */ jsx("option", { value: id }, id))
						})
					]
				}),
				/* @__PURE__ */ jsxs(Group, {
					grow: true,
					children: [/* @__PURE__ */ jsx(TextInput, {
						type: "date",
						label: label("start-date", "Start date"),
						value: schedule.start,
						onChange: (event) => update({ start: event.target.value })
					}), /* @__PURE__ */ jsx(TextInput, {
						type: "date",
						label: label("end-date", "End date"),
						value: schedule.end || "",
						onChange: (event) => update({ end: event.target.value || null })
					})]
				}),
				/* @__PURE__ */ jsxs(Text, {
					size: "sm",
					children: [
						label("next-run", "Next run"),
						" · ",
						valid || (result?.form === form ? label("invalid-schedule", "Check dates and schedule") : "…")
					]
				}),
				result?.data?.dates.map(({ field, rule: original, range }, index, dates) => {
					const rule = form.rules[index] ?? original;
					const adjust = (patch) => change({ rules: dates.map((item, i) => i === index ? {
						...rule,
						...patch
					} : form.rules[i] ?? item.rule) });
					return /* @__PURE__ */ jsxs(Stack, {
						gap: "xs",
						children: [/* @__PURE__ */ jsxs(Text, {
							size: "sm",
							children: [
								caption(field),
								" · ",
								range
							]
						}), /* @__PURE__ */ jsxs(Group, {
							grow: true,
							children: [/* @__PURE__ */ jsx(NativeSelect, {
								"aria-label": caption(field),
								value: rule.mode,
								data: options([
									"fixed",
									"last",
									"previous",
									"current"
								]),
								onChange: (event) => adjust({ mode: event.target.value })
							}), rule.mode === "fixed" ? /* @__PURE__ */ jsx(Fragment$1, { children: ["from", "to"].map((key) => /* @__PURE__ */ jsx(TextInput, {
								type: "date",
								"aria-label": label(key, key),
								value: rule[key] ?? "",
								onChange: (event) => adjust({ [key]: event.target.value })
							}, key)) }) : /* @__PURE__ */ jsxs(Fragment$1, { children: [
								rule.mode === "last" && /* @__PURE__ */ jsx(TextInput, {
									type: "number",
									min: 1,
									"aria-label": label("count", "Count"),
									value: rule.count,
									onChange: (event) => adjust({ count: Number(event.target.value) })
								}),
								/* @__PURE__ */ jsx(NativeSelect, {
									"aria-label": label("unit", "Unit"),
									data: options([
										"day",
										"week",
										"month",
										"quarter",
										"year"
									]),
									value: rule.unit,
									onChange: (event) => adjust({ unit: event.target.value })
								}),
								/* @__PURE__ */ jsx(TextInput, {
									type: "number",
									min: 0,
									label: label("offset-days", "Offset days"),
									value: rule.offset,
									onChange: (event) => adjust({ offset: Number(event.target.value) })
								})
							] })]
						})]
					}, field + index);
				}),
				/* @__PURE__ */ jsx(Checkbox, {
					label: label("skip-empty", "Skip email when there are no rows"),
					checked: form.skipEmpty,
					onChange: (event) => change({ skipEmpty: event.target.checked })
				}),
				error && /* @__PURE__ */ jsx(Text, {
					role: "alert",
					children: label("subscription-error", "Could not save. Check your access and schedule.")
				}),
				/* @__PURE__ */ jsxs(Group, {
					justify: "end",
					children: [
						/* @__PURE__ */ jsx(Button, {
							variant: "subtle",
							onClick: close,
							children: t("action.cancel", "Cancel")
						}),
						!initial && /* @__PURE__ */ jsx(Button, {
							variant: "outline",
							disabled: !valid || busy,
							onClick: () => submit(true),
							children: t("action.save-and-send", "Save and send now")
						}),
						/* @__PURE__ */ jsx(Button, {
							disabled: !valid || busy,
							onClick: () => submit(false),
							children: t("action.save", "Save")
						})
					]
				})
			]
		})
	});
}

// src/lib/components/Grid/GridSubscriptionProvider.js
const Subscribe = createContext(null);
const useGridSubscription = () => useContext(Subscribe);
const Period = createContext(void 0);
const useSubscriptionPeriod = () => useContext(Period);
/** The rolling date rule that subscriptions made from the grids inside start with. */
function GridSubscriptionPeriod({ value, children }) {
	const text = JSON.stringify(value);
	const period = useMemo(() => text && JSON.parse(text), [text]);
	return /* @__PURE__ */ jsx(Period.Provider, {
		value: period,
		children
	});
}
function GridSubscriptionEditor({ item, request, email, zone, saved, close }) {
	const { t } = useTranslation();
	const { id = 0, snapshot, settings } = item;
	const preview = useCallback((form) => request("preview", id, form, snapshot), [
		id,
		request,
		snapshot
	]);
	const save = async (form, now) => {
		await request("save", id, form, snapshot, now);
		saved();
	};
	return /* @__PURE__ */ jsx(GridSubscriptionDialog, {
		title: snapshot.title || snapshot.grid,
		email: email || t("label.my-account-email", "My account email"),
		zone,
		initial: settings,
		snapshot,
		preview,
		save,
		close
	});
}
function GridSubscriptionProvider({ enabled = false, children, ...options }) {
	if (!enabled || !options.request) return children;
	return /* @__PURE__ */ jsx(ActiveSubscriptions, {
		...options,
		children
	});
}
function ActiveSubscriptions({ request, email, zone, manageUrl, children }) {
	const { t } = useTranslation();
	const [snapshot, setSnapshot] = useState(null);
	const [saved, setSaved] = useState(false);
	const open = useCallback((value) => {
		setSaved(false);
		setSnapshot(value);
	}, []);
	return /* @__PURE__ */ jsxs(Subscribe.Provider, {
		value: open,
		children: [
			saved && /* @__PURE__ */ jsxs(Alert, {
				withCloseButton: true,
				onClose: () => setSaved(false),
				children: [t("label.subscription-saved", "Subscription saved"), manageUrl && /* @__PURE__ */ jsxs(Fragment$1, { children: [" · ", /* @__PURE__ */ jsx("a", {
					href: manageUrl,
					children: t("label.my-subscriptions", "My Subscriptions")
				})] })]
			}),
			children,
			snapshot && /* @__PURE__ */ jsx(GridSubscriptionEditor, {
				item: { snapshot },
				request,
				email,
				zone,
				close: () => setSnapshot(null),
				saved: () => {
					setSnapshot(null);
					setSaved(true);
				}
			})
		]
	});
}

// src/lib/components/Grid/httpRequest.js
const HTTP_STATUS_CODES = {
	OK: 200,
	SESSION_EXPIRED: 401,
	FORBIDDEN: 403,
	NOT_FOUND: 404,
	INTERNAL_SERVER_ERROR: 500
};
const HTTP_ERROR_MESSAGES = {
	401: "You are unauthorized to access this resource. Please log in with appropriate credentials.",
	403: "You don't have permission to access this page.",
	404: "The requested page was not found.",
	408: "The server is taking too long to respond. Please try again later.",
	500: "Something went wrong on our server. Please try again later.",
	503: "Something went wrong on our server. Please try again later.",
	504: "The server is taking too long to respond. Please try again later."
};
const dateFormatterForForm = new Intl.DateTimeFormat("en-CA", {
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	hour: "2-digit",
	minute: "2-digit",
	second: "2-digit",
	hour12: false
});
const getFormData = (props) => {
	const formData = new FormData();
	for (const key in props) {
		let value = props[key];
		if (value === null) value = "";
		else if (value instanceof Date) value = dateFormatterForForm.format(value).replace(",", "");
		else if (dayjs.isDayjs(value)) value = dateFormatterForForm.format(value.toDate()).replace(",", "");
		else if (typeof Blob !== "undefined" && value instanceof Blob) {} else if (typeof value === "object") value = JSON.stringify(value);
		formData.append(key, value);
	}
	return formData;
};
const exportRequest = (url, query) => {
	const newURL = new URL(url);
	for (const key in query) {
		const value = typeof query[key] === "object" ? JSON.stringify(query[key]) : query[key];
		newURL.searchParams.append(key, value);
	}
	window.open(newURL, "_blank").focus();
};
const transport = async (config) => {
	const { method = "GET", url, data, headers = {}, credentials = "include", ...rest } = config;
	const fetchOptions = {
		method,
		credentials,
		headers: { ...headers },
		...rest
	};
	if (data) {
		if (headers["Content-Type"] === "multipart/form-data") {
			delete fetchOptions.headers["Content-Type"];
			fetchOptions.body = data instanceof FormData ? data : getFormData(data);
		} else {
			fetchOptions.headers["Content-Type"] = headers["Content-Type"] || "application/json";
			fetchOptions.body = typeof data === "string" ? data : JSON.stringify(data);
		}
	}
	const response = await fetch(url, fetchOptions);
	const contentType = response.headers.get("content-type") || {};
	return {
		status: response.status,
		data: contentType.includes("application/json") ? await response.json() : await response.text(),
		headers: Object.fromEntries(response.headers.entries())
	};
};
const MAX_ERROR_MESSAGE_LENGTH = 300;
const MARKUP_PATTERN = /<\s*(!doctype|\/?(?:html|head|body|div|span|p|h[1-6]|style|script|table|pre|title|meta|link))\b/i;
const toDisplayableMessage = (value) => {
	if (typeof value !== "string") return void 0;
	const text = value.trim();
	if (!text || text.length > MAX_ERROR_MESSAGE_LENGTH || MARKUP_PATTERN.test(text)) return void 0;
	return text;
};
/**
* Extract error message from response
* Utility to normalize error messages across different response formats
* Only returns short plain-text values; non-string fields (e.g. error: true) and server-rendered
* HTML error pages are ignored so callers' `|| default` fallback applies.
*/
const getErrorMessage = (response) => {
	if (typeof response === "string") return toDisplayableMessage(response);
	return [
		response?.message,
		response?.info,
		response?.error,
		response?.err
	].map(toDisplayableMessage).find(Boolean);
};
/**
* Default data parsers for different response types
* Use these to normalize API responses to a consistent type
*/
const DATA_PARSERS = Object.freeze({
	/**
	* Parse JSON string or return object as-is
	* Automatically handles string JSON responses
	*/
	json: (data) => {
		if (typeof data === "string") return JSON.parse(data);
		return data;
	},
	/**
	* Convert to string
	*/
	text: (data) => String(data),
	/**
	* Return data as-is without parsing
	*/
	raw: (data) => data
});
/**
* Enhanced HTTP request handler with automatic data parsing
* 
* Note: Loader management is the responsibility of the calling component.
* This allows components to control when and how to show loading states.
* 
* @param {Object} config - Request configuration
* @param {string} config.url - API endpoint URL
* @param {Object} config.params - Request parameters
* @param {Function} config.history - Navigation function for redirects
* @param {boolean} config.jsonPayload - Whether to send JSON payload instead of FormData
* @param {string} [config.method='POST'] - HTTP method (e.g. 'GET', 'POST', 'PUT', 'DELETE')
* @param {AbortSignal} [config.signal] - AbortSignal for cancellable requests
* @param {Object} config.additionalParams - Additional fetch parameters (rarely needed; prefer named params above)
* @param {Object} config.additionalHeaders - Additional request headers
* @param {Function} config.dataParser - Parser function to normalize response data (default: DATA_PARSERS.raw)
* @param {Function} config.onParseError - Custom error handler for parse failures
*
* @returns {Promise<any>} Parsed response data, `{ error: true, message }` on failure,
*   or `{ error: true, aborted: true, message }` when the request is cancelled via an `AbortSignal`.
* 
* @example
* // Basic usage
* const data = await request({ 
*   url: '/api/data', 
*   params: { id: 1 }
* });
* 
* @example
* // With custom error handling
* const data = await request({ 
*   url: '/api/data',
*   params: { id: 1 },
*   onParseError: (error, rawData) => {
*     console.error('Parse failed:', error);
*     return { error: true, message: 'Custom error message' };
*   }
* });
*/
const request = async ({ url, params = {}, history, jsonPayload = false, method = "POST", signal, additionalParams = {}, additionalHeaders = {}, dataParser = DATA_PARSERS.raw, onParseError }) => {
	if (params.exportData) return exportRequest(url, params);
	const reqParams = {
		method,
		credentials: "include",
		url,
		headers: jsonPayload ? { ...additionalHeaders } : {
			"Content-Type": "multipart/form-data",
			...additionalHeaders
		},
		...signal && { signal },
		...additionalParams
	};
	if (params && Object.keys(params).length > 0) reqParams.data = jsonPayload ? params : getFormData(params);
	try {
		const response = await transport(reqParams);
		let data = response.data;
		if (response.status === HTTP_STATUS_CODES.SESSION_EXPIRED && history) {
			history("/login");
			return;
		}
		if (response.status !== HTTP_STATUS_CODES.OK) {
			let parsed = data;
			if (typeof parsed === "string") try {
				parsed = JSON.parse(parsed);
			} catch {
				parsed = null;
			}
			if (!parsed || typeof parsed !== "object") parsed = null;
			const moreInfo = parsed ? parsed.moreInfo : null;
			return {
				error: true,
				status: response.status,
				message: getErrorMessage(parsed || data) || HTTP_ERROR_MESSAGES[response.status] || ERROR_MESSAGES[ERROR_CODES.AN_ERROR_OCCURRED],
				...moreInfo && typeof moreInfo === "object" && moreInfo.code && {
					code: moreInfo.code,
					limit: moreInfo.limit
				}
			};
		}
		try {
			data = dataParser(data);
		} catch (parseError) {
			if (onParseError) return onParseError(parseError, data);
			return {
				error: true,
				message: "Failed to parse response data",
				parseError: parseError.message,
				rawData: data
			};
		}
		return data;
	} catch (ex) {
		if (ex.name === "AbortError") return {
			error: true,
			aborted: true,
			message: ex.message || "Request aborted"
		};
		return {
			error: true,
			message: ex.message || "Network error"
		};
	}
};

// src/lib/components/Grid/columnMultiplier.js
const hasMultiplier = (multiplier) => typeof multiplier === "number" && Number.isFinite(multiplier) && multiplier !== 0;
const decimalGuardPlaces = 80;
const decimalGuardScale = 10n ** BigInt(decimalGuardPlaces);
const decimalParts = (value) => {
	const [coefficient, exponent = "0"] = value.toString().split("e");
	const [whole, fraction = ""] = coefficient.split(".");
	return {
		digits: BigInt(whole + fraction),
		exponent: Number(exponent) - fraction.length
	};
};
const toStoredNumber = (value, multiplier) => {
	const numeric = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : NaN;
	if (!Number.isFinite(numeric)) return value;
	const numerator = decimalParts(numeric);
	const denominator = decimalParts(multiplier);
	const quotient = numerator.digits * decimalGuardScale / denominator.digits;
	const stored = Number(`${quotient}e${numerator.exponent - denominator.exponent - decimalGuardPlaces}`);
	return Number.isFinite(stored) ? stored : value;
};
const toStoredUnit = (value, multiplier) => {
	if (!hasMultiplier(multiplier)) return value;
	return Array.isArray(value) ? value.map((entry) => toStoredNumber(entry, multiplier)) : toStoredNumber(value, multiplier);
};

// src/lib/components/Grid/crud-helper.js
const dateDataTypes = ["date", "dateTime"];
const lookupDataTypes = ["singleSelect"];
const exportDefaultLimit = 1e6;
const reversedComparisons = {
	">": "<",
	">=": "<=",
	"<": ">",
	"<=": ">="
};
function shouldApplyFilter(filter) {
	const { operator, value, type } = filter;
	return ["isEmpty", "isNotEmpty"].includes(operator) || value !== void 0 && value !== null && (value !== "" || type === "number" && value === 0 || type === "boolean" && value === false);
}
/**
* Parses supported date strings into a JavaScript Date object.
* @param {*} value - The input value to parse as a date when it is a string.
* Supported handling:
* - Compact: "YYYYMMDDHHmmssSSS" (e.g., "20260413104406000")
* - Non-compact strings are parsed through the ISO branch:
*   - `utc === true`: parsed via `new Date(value)`
*   - `utc === false`: if the input ends with `Z`, parses `new Date(value.slice(0, -1))` to treat UTC input as local wall-clock time
*   - otherwise parses via `new Date(value)` and returns the original value if parsing is invalid
* @param {boolean} [utc=false] - If true, preserves UTC-instant behavior for supported UTC inputs.
* If false, supported UTC strings are interpreted as local wall-clock date/time.
* @returns {*} - Returns the original value for non-string inputs, null for empty strings, a Date object for successfully parsed strings, the original string when parsing fails in the final non-UTC fallback branch, or an Invalid Date object in branches that directly return `new Date(...)` for an invalid date string.
* @example
* dateParser("20260413104406000", true); 
* @example
* dateParser("2026-04-13T10:44:06.000Z", false);
*/
const dateParser = (value, utc = false) => {
	if (typeof value !== "string" || value === void 0 || value === null) return value;
	if (value.length === 0) return null;
	if (value.length === 17) {
		const year = +value.slice(0, 4);
		const month = +value.slice(4, 6) - 1;
		const day = +value.slice(6, 8);
		const hour = +value.slice(8, 10);
		const min = +value.slice(10, 12);
		const sec = +value.slice(12, 14);
		const ms = +value.slice(14, 17);
		if (utc) return new Date(Date.UTC(year, month, day, hour, min, sec, ms));
		return new Date(year, month, day, hour, min, sec, ms);
	}
	if (utc) return new Date(value);
	if (value.endsWith("Z")) return new Date(value.slice(0, -1));
	const parsedValue = new Date(value);
	return Number.isNaN(parsedValue.getTime()) ? value : parsedValue;
};
/**
* Executes the createRequestPayload hook if defined on the model.
* This helper consolidates the duplicate pattern of building context and calling the hook.
*
* @param {Object} model - The UiModel instance
* @param {Object} context - The context object containing request parameters (url, where, requestData, etc.)
* @returns {Promise<Object>} The potentially modified context object
*/
async function executeRequestHook(model, context) {
	if (typeof model.createRequestPayload === "function") await model.createRequestPayload(context);
	const method = String(context.method ?? "").toUpperCase();
	const data = {
		url: context.url,
		method: context.method,
		jsonPayload: context.jsonPayload,
		dataParser: context.dataParser,
		signal: context.signal,
		responseType: context.responseType,
		columns: context.columns
	};
	if (method !== "GET" && method !== "HEAD") data.params = context.params ?? {
		...context.requestData,
		where: context.where
	};
	return data;
}
/**
* Executes the parseResponsePayload hook if defined on the model and action is supported.
* This helper consolidates the duplicate pattern of checking and calling the response hook.
*
* @param {Object} model - The UiModel instance
* @param {string} action - The action being performed (list, load, lookups, etc.)
* @param {Object} responseData - The response from the API
* @param {Object} context - Additional context to pass to the hook (dateColumns, props, etc.)
* @returns {Promise<Object>} The potentially transformed response data
*/
async function executeResponseHook({ model, action, responseData, context = {} }) {
	if (typeof model.parseResponsePayload === "function" && model.parseResponseActions?.includes(action)) return await model.parseResponsePayload({
		responseData,
		model,
		action,
		...context
	});
	return responseData;
}
/**
* Validates the response and throws an error if the response indicates failure.
* This helper consolidates the duplicate error checking pattern.
*
* @param {Object} response - The response object to validate
* @param {string} defaultMessage - The default error message if none is provided
* @throws {Error} If the response contains an error or success is false
*/
function validateResponse(response, defaultMessage) {
	if (response?.error || response?.success === false) {
		const error = new Error(getErrorMessage(response) || defaultMessage);
		if (response.code) {
			error.code = response.code;
			error.limit = response.limit;
		}
		throw error;
	}
}
const buildRequestData = ({ gridColumns, page, pageSize, sortModel, filterModel, baseFilters, action = "list", extraParams = {}, model, api }) => {
	const isElasticExport = action === "export" && model.isElasticExport === true;
	const lookups = [];
	const seenLookups = /* @__PURE__ */ new Set();
	const lookupWithDeps = [];
	const dateColumns = [];
	gridColumns.forEach(({ lookup, type, field, localize = false, dependsOn }) => {
		if (dateDataTypes.includes(type)) dateColumns.push({
			field,
			localize
		});
		if (!lookup) return;
		if (!seenLookups.has(lookup) && lookupDataTypes.includes(type)) {
			seenLookups.add(lookup);
			lookups.push(lookup);
			lookupWithDeps.push({
				lookup,
				dependsOn
			});
		}
	});
	const where = [];
	if (filterModel?.items?.length) filterModel.items.forEach((filter) => {
		if (shouldApplyFilter(filter)) {
			const { field, filterField } = filter;
			let { value, operator } = filter;
			const column = gridColumns.find((item) => item?.field === field);
			const type = column?.type;
			if (type === "boolean") value = value === "true" || value === true ? 1 : 0;
			else if (type === "number") value = Array.isArray(value) ? value.filter((e) => e !== null && e !== void 0 && e !== "") : value;
			value = filter.filterValues || value;
			if (hasMultiplier(column?.multiplier)) {
				value = toStoredUnit(value, column.multiplier);
				if (column.multiplier < 0) operator = reversedComparisons[operator] ?? operator;
			}
			where.push({
				field: filterField || field,
				operator,
				value,
				type
			});
		}
	});
	if (baseFilters && Array.isArray(baseFilters)) where.push(...baseFilters);
	const requestData = {
		start: page * pageSize,
		limit: isElasticExport ? model.exportSize || exportDefaultLimit : pageSize,
		...extraParams,
		logicalOperator: filterModel.logicOperator,
		sort: sortModel.map((sort) => (sort.filterField || sort.field) + " " + sort.sort).join(","),
		isElasticExport,
		model: model.module,
		fileName: model.overrideFileName
	};
	if (lookups.length) requestData.lookups = lookups.join(",");
	if (lookupWithDeps.length) requestData.lookupWithDeps = JSON.stringify(lookupWithDeps);
	return {
		requestData,
		url: `${api}/${action}`,
		where,
		dateColumns
	};
};
/**
* Fetches a list of records or triggers a file export depending on whether `contentType` is provided.
*
* - Without `contentType` (list path):
*   - Performs a JSON POST request via `request`.
*   - Returns the parsed response.
*   - Throws on HTTP or application-level errors.
*
* - With `contentType` (export path):
*   - Builds a POST payload and submits a hidden `<form>` to trigger a file download in a new window/tab.
*   - This is a fire-and-forget operation: the promise resolves once the form is submitted.
*   - No errors from the export request are propagated back to the caller; failures are effectively silent
*     from this function's perspective and should be handled via server-side logging or a custom UX flow
*     (e.g. returning an error file or exposing a separate export-status API).
*/
const getList = async (props = {}) => {
	const { contentType, columns, extraParams = {}, action = "list", model, signal } = props;
	const { requestData, url, where, dateColumns } = buildRequestData({
		...props,
		extraParams
	});
	if (contentType) {
		const context = await executeRequestHook(model, {
			where,
			url,
			requestData,
			dataParsers: DATA_PARSERS,
			responseType: contentType,
			columns,
			action,
			...props
		});
		const finalRequestData = {
			...context.params,
			columns: context.columns,
			responseType: context.responseType
		};
		if (props.captureExport) {
			const parameters = {};
			for (const [key, value] of Object.entries(finalRequestData)) if (key !== "__RequestVerificationToken" && value != null) parameters[key] = typeof value === "string" ? value : JSON.stringify(value);
			if (!parameters.cols) parameters.cols = JSON.stringify(Object.values(columns).map((column) => ({
				ColumnName: column.exportIndex ?? column.field,
				Header: column.headerName,
				Width: column.width,
				Multiplier: column.multiplier
			})));
			return props.captureExport(parameters);
		}
		const form = document.createElement("form");
		form.setAttribute("method", "POST");
		form.setAttribute("id", "exportForm");
		form.setAttribute("target", "_blank");
		for (const key in finalRequestData) {
			let v = finalRequestData[key];
			if (v === void 0 || v === null) continue;
			else if (typeof v !== "string") v = JSON.stringify(v);
			const hiddenTag = document.createElement("input");
			hiddenTag.type = "hidden";
			hiddenTag.name = key;
			hiddenTag.value = v;
			form.append(hiddenTag);
		}
		form.setAttribute("action", context.url);
		document.body.appendChild(form);
		form.submit();
		setTimeout(() => {
			form.remove();
		}, 0);
		return;
	}
	const context = await executeRequestHook(model, {
		where,
		url,
		requestData,
		dataParsers: DATA_PARSERS,
		dataParser: DATA_PARSERS.json,
		jsonPayload: true,
		action,
		signal,
		additionalHeaders: { "Content-Type": "application/json" },
		...props
	});
	const response = await request(context);
	if (response?.aborted) return response;
	validateResponse(response, "An error occurred while fetching data");
	await executeResponseHook({
		model,
		action,
		responseData: response,
		context: {
			dateColumns,
			model,
			action,
			...props
		}
	});
	response.records.forEach((record) => {
		dateColumns.forEach((column) => {
			const { field, localize } = column;
			if (record[field]) record[field] = dateParser(record[field], localize);
		});
		model.columns.forEach(({ field, displayIndex }) => {
			if (!displayIndex) return;
			record[field] = record[displayIndex];
		});
	});
	return response;
};
/**
* Loads a single record by id along with its lookups.
* Returns { id, title, record, lookups } or throws on error.
*/
const getRecord = async (props = {}) => {
	const { id, model, parentFilters, where = {} } = props;
	let { api } = props;
	api = api || model.api;
	const searchParams = new URLSearchParams();
	const url = `${api}/${id === void 0 || id === null ? "-" : id}`;
	const lookupsToFetch = [];
	const seenLookups = /* @__PURE__ */ new Set();
	(model.formDef || model.columns)?.forEach((field) => {
		if (field.lookup && !seenLookups.has(field.lookup) && !field.dependsOn) {
			seenLookups.add(field.lookup);
			lookupsToFetch.push(field.lookup);
		}
	});
	searchParams.set("lookups", lookupsToFetch);
	if (where && Object.keys(where)?.length) searchParams.set("where", JSON.stringify(where));
	const context = await executeRequestHook(model, {
		url: `${url}?${searchParams.toString()}`,
		method: "GET",
		lookupsToFetch,
		jsonPayload: true,
		action: "load",
		dataParsers: DATA_PARSERS,
		...props
	});
	const response = await request(context);
	validateResponse(response, "Load failed");
	await executeResponseHook({
		model,
		action: "load",
		responseData: response,
		context: props
	});
	const { data: record, lookups } = response || {};
	let title = record[model.linkColumn];
	const columnConfig = model.columns.find((a) => a.field === model.linkColumn);
	if (columnConfig && columnConfig.lookup) {
		if (lookups && lookups[columnConfig.lookup] && lookups[columnConfig.lookup]?.length) {
			const lookupValue = lookups[columnConfig.lookup].find((a) => a.value === title);
			if (lookupValue) title = lookupValue.label;
		}
	}
	const defaultValues = { ...model.defaultValues };
	return {
		id,
		title,
		record: {
			...defaultValues,
			...record,
			...parentFilters
		},
		lookups
	};
};
/**
* Deletes a record by id. Returns true on success or throws on error.
*/
const deleteRecord = async function(props = {}) {
	const { id, api, model } = props;
	if (!id) throw new Error("Delete failed. No active record.");
	const context = await executeRequestHook(model, {
		url: `${api}/${id}`,
		method: "DELETE",
		dataParsers: DATA_PARSERS,
		jsonPayload: true,
		action: "delete",
		...props
	});
	validateResponse(await request(context), "Delete failed");
	return true;
};
/**
* Creates or updates a record. Returns the response on success or throws on error.
*/
const saveRecord = async function(props = {}) {
	const { id, api, values, model } = props;
	let url, method;
	if (id !== 0) {
		url = `${api}/${id}`;
		method = "PUT";
	} else {
		url = api;
		method = "POST";
	}
	const context = await executeRequestHook(model, {
		url,
		method,
		params: values,
		action: "save",
		jsonPayload: true,
		additionalHeaders: { "Content-Type": "application/json" },
		dataParsers: DATA_PARSERS,
		...props
	});
	const response = await request(context);
	validateResponse(response, "Save failed");
	return response;
};
/**
* Fetches lookup data for a given scope. Returns the response or throws on error.
*/
const getLookups = async (props = {}) => {
	const { model, lookups, scopeId, reqData } = props;
	let { api } = props;
	api = api || model.api;
	const searchParams = new URLSearchParams();
	const url = `${api}/lookups`;
	searchParams.set("lookups", lookups);
	if (scopeId !== void 0) searchParams.set("scopeId", scopeId);
	const context = await executeRequestHook(model, {
		url: `${url}?${searchParams.toString()}`,
		method: "GET",
		lookups,
		scopeId,
		dataParsers: DATA_PARSERS,
		dataParser: DATA_PARSERS.json,
		jsonPayload: true,
		action: "lookups",
		...reqData,
		...props
	});
	const response = await request(context);
	validateResponse(response, "Could not load lookups");
	return await executeResponseHook({
		model,
		action: "lookups",
		responseData: response,
		context: props
	});
};
const crudHelper = {
	getList,
	getRecord,
	deleteRecord,
	saveRecord,
	getLookups
};

// src/lib/components/Grid/template.js
const defaultTemplate$1 = /\${((\w+)\.)?(\w+)}/g;
/**
* @description Replaces the given tags in the given source with the given values.
* @param {string} source The source to replace the tags in.
* @param {object} values The values to replace the tags with.
* @param {object} options template - Regex to use for matching tags, keepMissingTags - Whether to keep tags that are not replaced.
* @returns {string} The source with the tags replaced.
* @example
* // Replaces all tags in the given source with the given values.
* console.log(template("${firstName} ${lastName}", { firstName: "John", lastName: "Doe" }));
* // -> "John Doe"
* // Two level tags are supported.
* console.log(template("${user.firstName} ${user.lastName}", { user: { firstName: "John", lastName: "Doe" } }));
* // -> "John Doe"
**/
const replaceTags = function(source, tags, { template = defaultTemplate$1, keepMissingTags = false } = {}) {
	if (!source || !tags) return source;
	return source.replace(template, function(match, g1, g2, g3) {
		const container = g2 ? tags[g2] || {} : tags;
		return container[g3] === void 0 ? keepMissingTags ? match : "" : container[g3];
	});
};
var template_default = { replaceTags };

// src/lib/components/Typography/index.js
const bodySizes = {
	caption: "xs",
	body2: "sm",
	subtitle2: "sm",
	body1: "md",
	subtitle1: "md"
};
const textColors = {
	textSecondary: "dimmed",
	textPrimary: void 0,
	error: "red"
};
function Typography({ variant = "h2", component = "h2", text = "", name = null, style, noWrap, gutterBottom, color, sx: _sx, ...rest }) {
	const heading = /^h[1-6]$/.test(variant);
	return /* @__PURE__ */ jsx(ThemeBoundary, { children: /* @__PURE__ */ jsxs(Text, {
		component,
		fz: heading ? variant : bodySizes[variant],
		fw: heading ? 700 : void 0,
		truncate: noWrap ? "end" : void 0,
		mb: gutterBottom ? "0.35em" : void 0,
		c: color in textColors ? textColors[color] : color,
		style,
		...rest,
		children: [text, name && " " + name]
	}) });
}

// src/lib/components/useMobile.js
/**
* Detects the current device type and screen orientation via User-Agent sniffing and window dimensions.
* @returns {{ mobile: boolean, tablet: boolean, portrait: boolean, landscape: boolean }}
*/
const SSR_DEFAULT = {
	mobile: false,
	tablet: false,
	portrait: false,
	landscape: false
};
function checkDevice() {
	if (typeof window === "undefined") return SSR_DEFAULT;
	let userAgent = navigator.userAgent;
	const mobile = Boolean(userAgent.match(/Android|BlackBerry|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i));
	userAgent = userAgent.toLowerCase();
	const tablet = /(ipad|tablet|(android(?!.*mobile))|(windows(?!.*phone)(.*touch))|kindle|playbook|silk|(puffin(?!.*(IP|AP|WP))))/.test(userAgent);
	const currentOrientation = window.innerWidth <= window.innerHeight ? "portrait" : "landscape";
	return {
		mobile,
		tablet,
		portrait: currentOrientation === "portrait",
		landscape: currentOrientation === "landscape"
	};
}
function useMobile(onlyMobile = false) {
	const [view, setView] = useState(checkDevice);
	useEffect(() => {
		let resizeTimer;
		const handleWindowSizeChange = () => {
			clearTimeout(resizeTimer);
			resizeTimer = setTimeout(() => setView(checkDevice()), 10);
		};
		window.addEventListener("resize", handleWindowSizeChange);
		return () => {
			window.removeEventListener("resize", handleWindowSizeChange);
			clearTimeout(resizeTimer);
		};
	}, []);
	return onlyMobile ? view.mobile : view;
}

// src/lib/components/locale/data-grid/daDK.js
const daDKGrid = {
	Jumptopage: "Gå til side",
	Go: "Gå",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "I dette rum vil vi snart bringe dig et dashboard med hovedoversigt KPIer for nem adgang",
	Pages: "sider",
	pagination: { labelRowsPerPage: "Rækker pr. side" }
};

// src/lib/components/locale/data-grid/deDE.js
const deDEGrid = {
	Jumptopage: "Zur Seite springen",
	Go: "Gehen",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "In diesem Bereich werden wir Ihnen in Kürze ein Dashboard mit den wichtigsten Übersichts-KPIs für einen einfachen Zugriff bereitstellen",
	Pages: "Seiten",
	pagination: { labelRowsPerPage: "Zeilen pro Seite" }
};

// src/lib/components/locale/data-grid/elGR.js
const elGRGrid = {
	Jumptopage: "Μετάβαση στη σελίδα",
	Go: "Πηγαίνω",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "Σε αυτόν τον χώρο θα σας φέρουμε σύντομα έναν πίνακα ελέγχου βασικών επισκόπησης KPI για εύκολη πρόσβαση",
	Pages: "Σελίδες",
	pagination: { labelRowsPerPage: "Σειρές ανά σελίδα" }
};

// src/lib/components/locale/data-grid/esES.js
const esESGrid = {
	Jumptopage: "Saltar a la página",
	Go: "Ir",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "En este espacio pronto le ofreceremos un panel con los principales KPI generales para un fácil acceso.",
	Pages: "paginas",
	pagination: { labelRowsPerPage: "Filas por página" }
};

// src/lib/components/locale/data-grid/frFR.js
const frFRGrid = {
	Jumptopage: "Aller à la page",
	Go: "Aller",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "Dans cet espace, nous vous proposerons bientôt un tableau de bord des principaux KPI pour un accès facile.",
	Pages: "Pages",
	pagination: { labelRowsPerPage: "Lignes par page" }
};

// src/lib/components/locale/data-grid/itIT.js
const itITGrid = {
	Jumptopage: "Vai alla pagina",
	Go: "Andare",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "In questo spazio presto ti forniremo una dashboard con i principali KPI generali per un facile accesso",
	Pages: "Pagine",
	pagination: { labelRowsPerPage: "Righe per pagina" }
};

// src/lib/components/locale/data-grid/trTR.js
const trTRGrid = {
	Jumptopage: "Sayfaya atla",
	Go: "Gitmek",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "Bu alanda yakında size kolay erişim için ana genel bakış KPI larının bir kontrol panelini sunacağız",
	Pages: "Sayfalar",
	pagination: { labelRowsPerPage: "Sayfa başına satır" }
};

// src/lib/components/locale/data-grid/ptPT.js
var ptPT_default = {
	Add: "createew",
	noRowsLabel: "Sem resultados",
	noResultsOverlayLabel: "Nenhum resultado encontrado.",
	toolbarDensity: "Densidade",
	toolbarDensityLabel: "Densidade",
	toolbarDensityCompact: "Compacto",
	toolbarDensityStandard: "Padrão",
	toolbarDensityComfortable: "Confortável",
	toolbarColumns: "Colunas",
	toolbarColumnsLabel: "Selecionar colunas",
	toolbarFilters: "Filtros",
	toolbarFiltersLabel: "Mostrar filtros",
	toolbarFiltersTooltipHide: "Esconder filtros",
	toolbarFiltersTooltipShow: "Mostrar filtros",
	toolbarFiltersTooltipActive: (count) => count !== 1 ? `${count} filtros ativos` : `${count} filtro ativo`,
	toolbarQuickFilterPlaceholder: "Pesquisar...",
	toolbarQuickFilterLabel: "Pesquisar",
	toolbarQuickFilterDeleteIconLabel: "Limpar",
	toolbarExport: "Exportar",
	toolbarExportLabel: "Exportar",
	toolbarExportCSV: "Baixar como CSV",
	toolbarExportPrint: "Imprimir",
	toolbarExportExcel: "Baixar como Excel",
	columnsPanelTextFieldLabel: "Encontrar coluna",
	columnsPanelTextFieldPlaceholder: "Título da coluna",
	columnsPanelDragIconLabel: "Reorganizar coluna",
	columnsPanelShowAllButton: "Mostrar todas",
	columnsPanelHideAllButton: "Esconder todas",
	filterPanelAddFilter: "Adicionar filtro",
	filterPanelRemoveAll: "Remover todos",
	filterPanelDeleteIconLabel: "Excluir",
	filterPanelLogicOperator: "Operador lógico",
	filterPanelOperator: "Operador",
	filterPanelOperatorAnd: "E",
	filterPanelOperatorOr: "Ou",
	filterPanelColumns: "Colunas",
	filterPanelInputLabel: "Valor",
	filterPanelInputPlaceholder: "Valor do filtro",
	filterOperatorContains: "contém",
	filterOperatorEquals: "é igual a",
	filterOperatorStartsWith: "começa com",
	filterOperatorEndsWith: "termina com",
	filterOperatorIs: "é",
	filterOperatorNot: "não é",
	filterOperatorAfter: "é posterior a",
	filterOperatorOnOrAfter: "é em ou depois de",
	filterOperatorBefore: "é anterior a",
	filterOperatorOnOrBefore: "é em ou antes de",
	filterOperatorIsEmpty: "está vazio",
	filterOperatorIsNotEmpty: "não está vazio",
	filterOperatorIsAnyOf: "é algum de",
	"filterOperator=": "=",
	"filterOperator!=": "!=",
	"filterOperator>": ">",
	"filterOperator>=": ">=",
	"filterOperator<": "<",
	"filterOperator<=": "<=",
	headerFilterOperatorContains: "Contém",
	headerFilterOperatorEquals: "É igual a",
	headerFilterOperatorStartsWith: "Começa com",
	headerFilterOperatorEndsWith: "Termina com",
	headerFilterOperatorIs: "É",
	headerFilterOperatorNot: "Não é",
	headerFilterOperatorAfter: "É depois de",
	headerFilterOperatorOnOrAfter: "É em ou depois de",
	headerFilterOperatorBefore: "É antes de",
	headerFilterOperatorOnOrBefore: "É em ou antes de",
	headerFilterOperatorIsEmpty: "Está vazio",
	headerFilterOperatorIsNotEmpty: "Não está vazio",
	headerFilterOperatorIsAnyOf: "É algum de",
	"headerFilterOperator=": "É igual a",
	"headerFilterOperator!=": "Não é igual a",
	"headerFilterOperator>": "Maior que",
	"headerFilterOperator>=": "Maior ou igual a",
	"headerFilterOperator<": "Menor que",
	"headerFilterOperator<=": "Menor ou igual a",
	filterValueAny: "qualquer",
	filterValueTrue: "verdadeiro",
	filterValueFalse: "falso",
	columnMenuLabel: "Menu",
	columnMenuShowColumns: "Mostrar colunas",
	columnMenuManageColumns: "Gerenciar colunas",
	columnMenuFilter: "Filtro",
	columnMenuHideColumn: "Esconder coluna",
	columnMenuUnsort: "Desfazer ordenação",
	columnMenuSortAsc: "Ordenar por ASC",
	columnMenuSortDesc: "Ordenar por DESC",
	columnHeaderFiltersTooltipActive: (count) => count !== 1 ? `${count} filtros ativos` : `${count} filtro ativo`,
	columnHeaderFiltersLabel: "Mostrar filtros",
	columnHeaderSortIconLabel: "Ordenar",
	footerRowSelected: (count) => count !== 1 ? `${count.toLocaleString()} linhas selecionadas` : `${count.toLocaleString()} linha selecionada`,
	footerTotalRows: "Total de linhas:",
	footerTotalVisibleRows: (visibleCount, totalCount) => `${visibleCount.toLocaleString()} de ${totalCount.toLocaleString()}`,
	checkboxSelectionHeaderName: "Seleção de caixa de seleção",
	checkboxSelectionSelectAllRows: "Selecionar todas as linhas",
	checkboxSelectionUnselectAllRows: "Desselecionar todas as linhas",
	checkboxSelectionSelectRow: "Selecionar linha",
	checkboxSelectionUnselectRow: "Desselecionar linha",
	booleanCellTrueLabel: "sim",
	booleanCellFalseLabel: "não",
	actionsCellMore: "mais",
	pinToLeft: "Fixar à esquerda",
	pinToRight: "Fixar à direita",
	unpin: "Desafixar",
	treeDataGroupingHeaderName: "Agrupar",
	treeDataExpand: "ver filhos",
	treeDataCollapse: "esconder filhos",
	groupingColumnHeaderName: "Agrupar",
	groupColumn: (name) => `Agrupar por ${name}`,
	unGroupColumn: (name) => `Parar de agrupar por ${name}`,
	detailPanelToggle: "Alternar painel de detalhes",
	expandDetailPanel: "Expandir",
	collapseDetailPanel: "Recolher",
	rowReorderingHeaderName: "Reorganização de linhas",
	aggregationMenuItemHeader: "Agregação",
	aggregationFunctionLabelSum: "soma",
	aggregationFunctionLabelAvg: "média",
	aggregationFunctionLabelMin: "mínimo",
	aggregationFunctionLabelMax: "máximo",
	aggregationFunctionLabelSize: "tamanho",
	Jumptopage: "Ir para a página",
	Go: "Ir",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "Neste espaço em breve traremos para você um dashboard com os principais KPIs de visão geral para fácil acesso",
	Pages: "Páginas",
	pagination: { labelRowsPerPage: "Linhas por página" }
};

// src/lib/components/locale/data-grid/enUS.js
const enUSGrid = {
	Jumptopage: "Jump to page",
	Go: "Go",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "In this space we will soon bring you a dashboard of main overview KPIs for easy access",
	Pages: "Pages",
	pagination: { labelRowsPerPage: "Rows per page" }
};

// src/lib/components/locale/localization.js
const locales = {
	"en": enUSGrid,
	"tr-TR": trTRGrid,
	"es-ES": esESGrid,
	"da-DK": daDKGrid,
	"de-DE": deDEGrid,
	"el-GR": elGRGrid,
	"fr-FR": frFRGrid,
	"pt-PT": ptPT_default,
	"it-IT": itITGrid
};

// src/lib/components/useRouter/StateProvider.js
dayjs.extend(utc);
dayjs.extend(timezone);
const StateContext = createContext();
const RouterContext = createContext(null);
const snackbarWarning = () => console.warn("SnackbarProvider not found. Wrap StateProvider with SnackbarProvider.");
const EMPTY_API_ENDPOINTS = Object.freeze({});
const StateProvider = ({ children, apiEndpoints: initialApiEndpoints = EMPTY_API_ENDPOINTS }) => {
	const [locale, setLocaleState] = useState("en");
	const [dateTime, setDateTimeState] = useState("MM/DD/YYYY hh:mm:ss A");
	const [pageTitle, setPageTitleState] = useState(null);
	const [modal, setModalState] = useState(null);
	const [pageBackButton, setPageBackButtonState] = useState(null);
	const [userData, setUserDataState] = useState(null);
	const [timeZone, setTimeZoneState] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const { t, i18n } = useTranslation();
	const snackbar = useSnackbar();
	const apiEndpoints = useRef({ ...initialApiEndpoints });
	const setApiEndpoint = useCallback((key, endpoint) => {
		apiEndpoints.current[key] = endpoint;
	}, []);
	const getApiEndpoint = useCallback((key) => {
		return apiEndpoints.current[key || "default"] || "";
	}, []);
	const buildUrl = useCallback((url, endpoint) => {
		return `${apiEndpoints.current[endpoint || "default"] || ""}${url}`;
	}, []);
	/**
	* Show loader - simple boolean toggle
	* Calling methods should wrap all async operations in try/finally blocks
	*/
	const showLoader = useCallback((flag = true) => {
		setIsLoading(flag);
	}, []);
	/**
	* Returns the system date and/or time format string based on user preferences and options.
	*
	* @param {boolean} isDateFormatOnly - If true, returns only the date format; otherwise, returns date and time format.
	* @param {boolean} showOnlyDate - If true and isDateFormatOnly is false, returns only the date part in uppercase.
	* @param {string|null|undefined} state - The user-defined date/time format string (e.g., "dd-mm-yyyy hh:mm A").
	* @returns {string} The formatted date/time format string.
	*/
	const systemDateTimeFormat = useCallback((isDateFormatOnly, showOnlyDate, state) => {
		if (state !== void 0 && state !== null) {
			const userData = state;
			let userDateFormat = isDateFormatOnly ? "DD-MM-YYYY" : "DD-MM-YYYY hh:mm:ss A";
			if (userData) {
				userDateFormat = userData.split(" ");
				userDateFormat[0] = userDateFormat[0].toUpperCase();
				if (!isDateFormatOnly) {
					if (showOnlyDate) userDateFormat = userDateFormat[0].toUpperCase();
					else {
						userDateFormat[1] += !userDateFormat[1].includes(":ss") ? ":ss" : "";
						userDateFormat = userDateFormat.join(" ");
					}
				} else userDateFormat = userDateFormat[0];
			}
			return userDateFormat;
		}
		return isDateFormatOnly?.split(" ")[0] || "DD-MM-YYYY";
	}, []);
	/**
	* Formats a date or date-string into a localized or system-defined string format.
	* * @param {Object} params - The formatting configuration.
	* @param {string|Date|dayjs.Dayjs} params.value - The date value to format. 
	* - Strings without offsets are treated as local time.
	* - Strings with offsets/Z are parsed as specific points in time.
	* @param {boolean} params.useSystemFormat - If true, ignores `state` and uses the 
	* globally configured system date/time format.
	* @param {boolean} [params.showOnlyDate=false] - If true, excludes the time portion 
	* from the resulting string.
	* @param {string|null|undefined} params.state - A custom format string (e.g., "DD/MM/YYYY") 
	* used if `useSystemFormat` is false.
	* * @returns {string|null} The formatted date string, or `null` if the input value is falsy.
	* * @example
	* formatDate({ value: '2023-10-01', useSystemFormat: true });
	* // Returns "Oct 1, 2023" (depending on system settings)
	*/
	const formatDate = useCallback(({ value, useSystemFormat, showOnlyDate = false, state }) => {
		if (!value) return null;
		const format = systemDateTimeFormat(useSystemFormat, showOnlyDate, state);
		return dayjs(value).format(format);
	}, [systemDateTimeFormat]);
	/**
	* Provides localization utilities for the current locale.
	*
	* @returns {Object} An object with a getLocalizedString function.
	*/
	const useLocalization = useCallback(() => {
		const localeData = locales[locale === "ptPT" ? "pt-PT" : locale];
		function getLocalizedString(key) {
			return localeData?.[key] || key;
		}
		return { getLocalizedString };
	}, [locale]);
	/**
	* Set the application locale
	*/
	const setLocale = useCallback((newLocale) => {
		setLocaleState(newLocale);
	}, []);
	/**
	* Set page title details
	*/
	const setPageTitle = useCallback((title) => {
		setPageTitleState(title);
	}, []);
	/**
	* Set page back button configuration
	*/
	const setPageBackButton = useCallback((backButton) => {
		setPageBackButtonState(backButton);
	}, []);
	/**
	* Set user data
	*/
	const setUserData = useCallback((newUserData) => {
		setUserDataState(newUserData);
	}, []);
	/**
	* Set timezone
	*/
	const setTimeZone = useCallback((newTimeZone) => {
		setTimeZoneState(newTimeZone);
	}, []);
	/**
	* Set date/time format
	*/
	const setDateTimeFormat = useCallback((format) => {
		setDateTimeState(format);
	}, []);
	/**
	* Open/close modal
	*/
	const setModal = useCallback((newModal) => {
		setModalState(newModal);
	}, []);
	const stateData = useMemo(() => ({
		locale,
		dateTime,
		pageTitle,
		modal,
		pageBackButton,
		userData,
		timeZone
	}), [
		locale,
		dateTime,
		pageTitle,
		modal,
		pageBackButton,
		userData,
		timeZone
	]);
	const contextValue = useMemo(() => ({
		stateData,
		isLoading,
		showLoader,
		showMessage: snackbar?.showMessage || snackbarWarning,
		showError: snackbar?.showError || snackbarWarning,
		dayjs,
		t,
		i18n,
		systemDateTimeFormat,
		formatDate,
		useLocalization,
		getApiEndpoint,
		setApiEndpoint,
		buildUrl,
		setLocale,
		setPageTitle,
		setPageBackButton,
		setUserData,
		setTimeZone,
		setDateTimeFormat,
		setModal
	}), [
		stateData,
		isLoading,
		showLoader,
		t,
		i18n,
		snackbar,
		getApiEndpoint,
		setApiEndpoint,
		systemDateTimeFormat,
		formatDate,
		useLocalization,
		setLocale,
		setPageTitle,
		setPageBackButton,
		setUserData,
		setTimeZone,
		setDateTimeFormat,
		setModal,
		buildUrl
	]);
	return /* @__PURE__ */ jsx(StateContext.Provider, {
		value: contextValue,
		children
	});
};
const RouterProvider = RouterContext.Provider;
const useRouter = () => {
	return use(RouterContext);
};
const useStateContext = () => {
	const context = use(StateContext);
	if (context === void 0) throw new Error("useStateContext must be used within a StateProvider");
	return context;
};

// src/lib/components/HelpModal/index.js
const RATIO = 16 / 9;
const HelpModal = ({ iframeId = "tutorial-iframe" }) => {
	const [height, setHeight] = useState();
	const [loading, setLoading] = useState(false);
	const { stateData, setModal } = useStateContext();
	const openModal = stateData.modal;
	const updateHeight = useCallback(() => {
		let widthPercentage = document.getElementById(iframeId);
		if (widthPercentage) {
			widthPercentage = widthPercentage.offsetWidth;
			widthPercentage = widthPercentage / window.innerWidth;
		} else widthPercentage = .9;
		const calculatedHeight = window.innerWidth * widthPercentage * (1 / RATIO);
		const maxHeight = window.innerHeight - 180;
		setHeight(Math.min(calculatedHeight, maxHeight));
	}, [iframeId]);
	useEffect(() => {
		if (openModal?.status) {
			setLoading(true);
			updateHeight();
		}
	}, [openModal, updateHeight]);
	useEffect(() => {
		window.addEventListener("resize", updateHeight);
		return () => {
			window.removeEventListener("resize", updateHeight);
		};
	}, [updateHeight]);
	function resetIframe() {
		const iframe = document.getElementById(iframeId);
		iframe.src = openModal?.data?.url;
	}
	return /* @__PURE__ */ jsx("div", { children: openModal?.status && /* @__PURE__ */ jsxs(AppModal, {
		size: "xl",
		open: openModal.status,
		zIndex: layers.popover,
		onClose: () => setModal({
			status: false,
			data: {}
		}),
		title: /* @__PURE__ */ jsxs(Group, { children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Text, { children: openModal.data?.title }), /* @__PURE__ */ jsx(Text, {
			size: "xs",
			children: openModal.data?.subTitle
		})] }), /* @__PURE__ */ jsx(ActionIcon, {
			"aria-label": "Reload",
			onClick: resetIframe,
			children: "↻"
		})] }),
		children: [loading && /* @__PURE__ */ jsx("div", { children: "Loading..." }), openModal?.data?.url && /* @__PURE__ */ jsx("iframe", {
			id: iframeId,
			style: {
				width: "100%",
				height: `${height}px`
			},
			title: openModal?.data?.title || "",
			src: openModal?.data?.url,
			allowFullScreen: true,
			frameBorder: "0",
			loading: "lazy",
			sandbox: "allow-scripts allow-popups allow-forms allow-presentation",
			onLoad: () => setLoading(false)
		})]
	}) });
};

// src/lib/components/PageTitle/index.js
const EMPTY_BREADCRUMBS = [];
function PageTitle({ titleHeading, navigate, name = null, RightComponent = null, mobileRightComponent, title = "", titleClass = "text-theme-blue text-max-width", showBreadcrumbs, breadcrumbs = EMPTY_BREADCRUMBS, enableBackButton = false, breadcrumbColor, showHelpButton = false, model }) {
	const isMobile = useMobile(true);
	const breadcrumbsLasIndex = breadcrumbs.length - 1;
	const needToShowBreadcrumbs = showBreadcrumbs && breadcrumbs.length;
	const { t: translate, i18n } = useTranslation();
	const tOpts = useMemo(() => ({
		t: translate,
		i18n
	}), [translate, i18n]);
	const tTranslate = model?.tTranslate ?? ((key) => key);
	const handleBack = () => {
		navigate(-1);
	};
	useEffect(() => {
		if (title) document.title = title;
	}, [title]);
	return /* @__PURE__ */ jsxs(ThemeBoundary, { children: [/* @__PURE__ */ jsx(Typography, {
		className: "print-only",
		text: tTranslate(titleHeading, tOpts)
	}), needToShowBreadcrumbs && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Paper, {
		mb: 24,
		shadow: "xs",
		children: /* @__PURE__ */ jsxs(Box, {
			p: 16,
			style: { backgroundColor: breadcrumbColor || "#fff" },
			children: [
				/* @__PURE__ */ jsxs(Flex, {
					gap: "sm",
					children: [
						/* @__PURE__ */ jsx(Flex, {
							style: {
								display: "flex",
								alignItems: "center",
								flex: 1
							},
							children: /* @__PURE__ */ jsx(Breadcrumbs, {
								"aria-label": "breadcrumb",
								separator: ">",
								className: `${titleClass} breadcrumbs-text-title text-max-width`,
								children: breadcrumbs.map((breadcrumb, index) => index < breadcrumbsLasIndex ? /* @__PURE__ */ jsx(Anchor, {
									component: "button",
									type: "button",
									onClick: handleBack,
									className: `${titleClass} breadcrumbs-text-title text-max-width`,
									style: {
										textDecoration: "none",
										color: "var(--mantine-primary-color-filled)"
									},
									children: breadcrumb.text
								}, breadcrumbs.slice(0, index + 1).map((item) => item.text).join("/")) : /* @__PURE__ */ jsx(Text, {
									className: `${titleClass} breadcrumbs-text-title text-max-width`,
									children: breadcrumb.text
								}, breadcrumbs.slice(0, index + 1).map((item) => item.text).join("/")))
							})
						}),
						enableBackButton && /* @__PURE__ */ jsx(Flex, {
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "flex-end"
							},
							children: /* @__PURE__ */ jsx(Button, {
								variant: "filled",
								onClick: handleBack,
								children: tTranslate("Back", tOpts)
							})
						}),
						showHelpButton && /* @__PURE__ */ jsx(Flex, {
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "flex-end"
							},
							children: /* @__PURE__ */ jsx(ActionIcon, {
								variant: "subtle",
								title: tTranslate("Help", tOpts),
								size: "lg",
								children: "?"
							})
						})
					]
				}),
				/* @__PURE__ */ jsx(Box, {
					className: "app-page-title--first",
					children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("div", {
						style: {
							display: isMobile ? "block" : "flex",
							alignItems: "center"
						},
						children: /* @__PURE__ */ jsx("div", {
							style: { flex: "1 0 auto" },
							children: /* @__PURE__ */ jsx(Typography, {
								className: `${titleClass} page-text-title`,
								variant: "p",
								text: tTranslate(titleHeading, tOpts),
								name
							})
						})
					}) })
				}),
				!isMobile && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs(Box, { children: [
					" ",
					RightComponent && /* @__PURE__ */ jsx(RightComponent, {}),
					" "
				] }), /* @__PURE__ */ jsxs(Box, { children: [
					" ",
					mobileRightComponent,
					" "
				] })] })
			]
		})
	}), /* @__PURE__ */ jsx(HelpModal, {})] })] });
}
var PageTitle_default = withTranslation()(PageTitle);

// src/lib/components/utils.js
/**
* Matches placeholders like ${key} and ${group.key} in template strings.
*/
const defaultTemplate = /\$\{((\w+)\.)?(\w+)\}/gm;
const utils = {
	filterFieldDataTypes: {
		Number: "number",
		String: "string",
		Boolean: "boolean"
	},
	fixedFilterFormat: {
		date: "YYYY-MM-DD",
		dateTime: "YYYY-MM-DD HH:mm:ss",
		OverrideDateFormat: "DD-MMM-YYYY"
	},
	errorMapping: { 413: "Upload failed: The file exceeds the 30 MB size limit. Please select a smaller file." },
	permissionsMapper: {
		add: "Permission2",
		edit: "Permission3",
		delete: "Permission4"
	},
	emptyIdValues: [
		null,
		void 0,
		"",
		"0",
		0
	],
	normalizeFilterValue: ({ value, operator, isMultiple }) => {
		const isEmpty = [
			"",
			null,
			void 0
		].includes(value);
		if (operator === "isAnyOf" || isMultiple) {
			if (Array.isArray(value)) return value;
			return isEmpty ? [] : [value];
		}
		if (Array.isArray(value)) return value[0] ?? "";
		return value ?? "";
	},
	/**
	* Replaces placeholders in a template string with values from a tag object.
	*
	* Supports single-level keys (${name}) and two-level keys (${user.name}).
	*
	* @param {string} source Template string containing placeholders.
	* @param {Object} tags Value map used for placeholder replacement.
	* @param {Object} [options] Optional replacement behavior.
	* @param {RegExp} [options.template] Regex used to match placeholders.
	* @param {boolean} [options.keepMissingTags=false] Keep unmatched placeholders as-is.
	* @returns {string} Resolved string after replacement.
	*/
	replaceTags: function(source, tags, { template = defaultTemplate, keepMissingTags = false } = {}) {
		if (!source || !tags) return source;
		return source.replace(template, function(match, _fullMatch, groupPrefix, key) {
			const container = groupPrefix ? tags[groupPrefix] || {} : tags;
			if (container[key] === void 0) return keepMissingTags ? match : "";
			return container[key];
		});
	}
};
const getPermissions = ({ userData = {}, model, userDefinedPermissions }) => {
	const { permissions = [] } = userData;
	userDefinedPermissions = userDefinedPermissions || {
		add: true,
		edit: true,
		delete: true
	};
	const userPermissions = permissions.find((item) => item.Module === model.module);
	if (!userPermissions) return {
		canAdd: userDefinedPermissions.add,
		canEdit: userDefinedPermissions.edit,
		canDelete: userDefinedPermissions.delete
	};
	return {
		canAdd: userDefinedPermissions.add && Boolean(userPermissions[utils.permissionsMapper.add]),
		canEdit: userDefinedPermissions.edit && Boolean(userPermissions[utils.permissionsMapper.edit]),
		canDelete: userDefinedPermissions.delete && Boolean(userPermissions[[utils.permissionsMapper.delete]])
	};
};

// src/lib/components/Grid/LocalizedDatePicker.js
dayjs.extend(utc);
const componentMap = {
	date: DatePicker,
	dateTime: DateTimePicker
};
const isValidDate = (date) => {
	const parsedDate = dayjs(date);
	return parsedDate.isValid() && parsedDate.year() > 1900;
};
const LocalizedDatePicker = (props) => {
	const { fixedFilterFormat } = utils;
	const { item, applyValue, convert, colDef: colDefProp, columnType: explicitColumnType, apiRef } = props;
	const { systemDateTimeFormat, stateData } = useStateContext();
	const colDef = colDefProp ?? (item?.field ? apiRef?.current?.getColumn?.(item.field) : null);
	const columnType = explicitColumnType || colDef?.type || "date";
	const ComponentToRender = componentMap[columnType];
	const filterFormat = fixedFilterFormat[columnType];
	const localize = colDef?.localize ?? props.localize ?? false;
	const format = systemDateTimeFormat(columnType !== "dateTime", false, stateData.dateTime);
	const pendingValue = item?.value;
	const commitValue = (newValue) => {
		if (columnType !== "date" && columnType !== "dateTime") return;
		const isPartialDate = (value) => {
			if (typeof value !== "string") return false;
			return !dayjs(value, format, true).isValid();
		};
		if (isPartialDate(newValue)) return;
		if (convert) {
			if (!newValue) {
				applyValue({
					...item,
					value: null
				});
				return;
			}
			newValue = dayjs(newValue).utc();
			applyValue({
				...item,
				value: newValue
			});
			return;
		}
		if (!isValidDate(newValue)) {
			applyValue({
				...item,
				value: null
			});
			return;
		}
		if (localize && columnType === "dateTime") {
			applyValue({
				...item,
				value: dayjs(newValue).utc().format(filterFormat)
			});
			return;
		}
		applyValue({
			...item,
			value: newValue.format(filterFormat)
		});
	};
	const readsBackAsUtc = localize && columnType === "dateTime" && typeof pendingValue === "string";
	let Dateformatvalue = null;
	if (pendingValue) Dateformatvalue = readsBackAsUtc ? dayjs.utc(pendingValue).local() : dayjs(pendingValue);
	return /* @__PURE__ */ jsx(ComponentToRender, {
		"aria-label": colDef?.headerName ?? item.field ?? "date-input",
		commitOnAccept: columnType === "dateTime",
		format,
		value: Dateformatvalue,
		onChange: commitValue
	});
};
const localizedDateFormat = (colProps) => getGridDateOperators(colProps?.columnType === "dateTime").map((operator) => ({
	...operator,
	InputComponent: operator.requiresFilterValue !== false ? (props) => /* @__PURE__ */ jsx(LocalizedDatePicker, {
		...props,
		...colProps
	}) : void 0
}));

// src/lib/components/Grid/integerFilterValue.js
const toIntegerFilterValue = (value) => {
	if (Array.isArray(value)) return value.map(toIntegerFilterValue).filter((entry) => entry !== void 0);
	if (typeof value !== "number" && (typeof value !== "string" || value.trim() === "")) return void 0;
	const integer = Math.trunc(Number(value));
	return Number.isFinite(integer) ? integer : void 0;
};
const NumberInput = ({ item, applyValue, colDef }) => /* @__PURE__ */ jsx(ClearableNumber, {
	"aria-label": colDef.headerName ?? item.field,
	style: { width: "100%" },
	value: item.value ?? "",
	onChange: (event) => applyValue({
		...item,
		value: event.target.value
	}),
	onClear: () => applyValue({
		...item,
		value: ""
	})
});
function NumberList({ item, applyValue, colDef }) {
	const [draft, setDraft] = useState("");
	const values = Array.isArray(item.value) ? item.value : [];
	const add = (value) => {
		const entries = toIntegerFilterValue(splitFilterValues(value, true));
		if (entries.length) applyValue({
			...item,
			value: [.../* @__PURE__ */ new Set([...values, ...entries])]
		});
		setDraft("");
	};
	return /* @__PURE__ */ jsxs("div", { children: [values.map((value) => /* @__PURE__ */ jsx("button", {
		type: "button",
		onClick: () => applyValue({
			...item,
			value: values.filter((entry) => entry !== value)
		}),
		children: value
	}, value)), /* @__PURE__ */ jsx("input", {
		"aria-label": colDef.headerName ?? item.field,
		type: "number",
		style: { width: "100%" },
		value: draft,
		onChange: (event) => setDraft(event.target.value),
		onBlur: () => add(draft),
		onPaste: (event) => {
			event.preventDefault();
			add(event.clipboardData.getData("text"));
		},
		onKeyDown: (event) => {
			if (event.key === "Enter" || event.key === ",") {
				event.preventDefault();
				add(draft);
			}
		}
	})] });
}
const integerFilterInputs = /* @__PURE__ */ new WeakMap();
const asIntegerFilterInput = (InputComponent) => {
	if (!integerFilterInputs.has(InputComponent)) {
		const IntegerFilterInput = ({ applyValue, ...props }) => /* @__PURE__ */ jsx(InputComponent, {
			...props,
			applyValue: (item) => applyValue({
				...item,
				value: toIntegerFilterValue(item.value)
			})
		});
		IntegerFilterInput.displayName = "IntegerFilterInput";
		integerFilterInputs.set(InputComponent, IntegerFilterInput);
	}
	return integerFilterInputs.get(InputComponent);
};
const withIntegerFilterValues = (operators) => operators.map((op) => op.requiresFilterValue === false ? op : {
	...op,
	InputComponent: asIntegerFilterInput(op.InputComponent ?? (op.value === "isAnyOf" ? NumberList : NumberInput))
});

// src/lib/components/ActionMenu.js
function ActionMenu({ trigger, options, onSelect, position = "bottom-end", withinPortal = true }) {
	const visible = options.filter((item) => item && !item.hidden);
	if (!visible.length) return trigger;
	return /* @__PURE__ */ jsx(ThemeBoundary, { children: /* @__PURE__ */ jsxs(Menu, {
		position,
		withinPortal,
		zIndex: layers.popover,
		returnFocus: true,
		children: [/* @__PURE__ */ jsx(Menu.Target, { children: trigger }), /* @__PURE__ */ jsx(Menu.Dropdown, {
			style: {
				maxHeight: "min(22rem, 70vh)",
				overflowY: "auto"
			},
			children: visible.map((item) => /* @__PURE__ */ jsx(Menu.Item, {
				disabled: item.disabled,
				leftSection: item.icon,
				color: item.color,
				onClick: (event) => {
					if (item.disabled) return;
					if (item.onClick) item.onClick(event);
					else onSelect?.(item.value, event);
				},
				children: item.label
			}, optionKey(item)))
		})]
	}) });
}

// src/lib/hooks/useModelForm.js
function useModelForm({ initialValues, validationSchema, validateOnBlur, onSubmit }) {
	const [errors, setErrors] = useState({});
	const [touched, setTouched] = useState({});
	const [isValidating, setValidating] = useState(false);
	const [busy, setSubmitting] = useState(false);
	const revision = useRef(0);
	const [defaults, setDefaults] = useState(initialValues);
	const api = useForm({
		defaultValues: defaults,
		onSubmit: ({ value }) => onSubmit({ ...value }, { resetForm })
	});
	const values = useStore(api.store, (state) => state.values);
	const dirty = !evaluate(values, defaults);
	const submitting = useStore(api.store, (state) => state.isSubmitting);
	function resetForm(next) {
		revision.current++;
		if (next?.values) setDefaults(next.values);
		api.reset(next?.values);
		setErrors({});
		setTouched({});
		setValidating(false);
	}
	async function validateForm() {
		const request = ++revision.current;
		setValidating(true);
		try {
			var _ref;
			const result = await validationSchema?.safeParseAsync(api.state.values);
			const next = {};
			for (const issue of result?.error?.issues ?? []) next[_ref = issue.path[0] ?? "_form"] ?? (next[_ref] = issue.message);
			if (request === revision.current) setErrors(next);
			return next;
		} finally {
			if (request === revision.current) setValidating(false);
		}
	}
	function write(name, value) {
		api.setFieldValue([name], () => value);
	}
	const seeded = useRef(initialValues);
	useEffect(() => {
		const previous = seeded.current;
		if (evaluate(previous, initialValues)) return;
		seeded.current = initialValues;
		if (evaluate(initialValues, defaults)) return;
		const current = api.state.values;
		if (evaluate(current, defaults)) {
			resetForm({ values: initialValues });
			return;
		}
		for (const key of Object.keys(initialValues)) if (!evaluate(initialValues[key], previous?.[key]) && evaluate(current[key], defaults?.[key])) write(key, initialValues[key]);
		setDefaults(initialValues);
	}, [initialValues]);
	function setFieldValue(name, value, validate = true) {
		write(name, value);
		if (validate) return validateForm();
	}
	function setFieldTouched(name, value = true) {
		setTouched((previous) => ({
			...previous,
			[name]: value
		}));
		if (validateOnBlur) return validateForm();
	}
	return {
		api,
		values,
		errors,
		touched,
		dirty,
		setFieldValue,
		setFieldTouched,
		setTouched,
		isValidating,
		validateForm,
		resetForm,
		isSubmitting: busy || submitting,
		setSubmitting,
		setValues(next) {
			const record = typeof next === "function" ? next(api.state.values) : next;
			for (const [key, value] of Object.entries(record)) write(key, value);
		},
		handleChange({ target }) {
			return setFieldValue(target.name, target.type === "checkbox" ? target.checked : target.value);
		},
		handleBlur: (event) => setFieldTouched(event.target.name),
		submitForm: () => api.handleSubmit(),
		async handleSubmit(event) {
			event.preventDefault();
			event.stopPropagation?.();
			const issues = await validateForm();
			if (!Object.keys(issues).length) await api.handleSubmit();
		}
	};
}

// src/lib/components/Grid/useGridPreferences.js
function parsePreferenceState(value) {
	const state = typeof value === "string" ? JSON.parse(value) : value;
	if (!state || typeof state !== "object" || Array.isArray(state)) throw new Error("Invalid grid state");
	return state;
}
function useGridPreferences({ url, preferenceKey, onInitialize, onError }) {
	const [result, setResult] = useState(null);
	const controllerRef = useRef(null);
	const initialize = useEffectEvent((loaded) => {
		setResult({
			url,
			preferenceKey,
			preferences: loaded ?? []
		});
		if (!loaded) onError();
		onInitialize(loaded);
	});
	const fetchPreferences = useCallback(async (signal) => {
		const response = await request({
			url,
			params: {
				action: "list",
				id: preferenceKey
			},
			dataParser: DATA_PARSERS.json,
			signal
		});
		if (!Array.isArray(response?.preferences)) throw new Error("Failed to load preferences.");
		return response.preferences.filter((pref) => typeof pref?.prefName === "string" && pref.prefName.trim() && pref.prefId !== 0);
	}, [url, preferenceKey]);
	useEffect(() => {
		if (!preferenceKey) return;
		const controller = new AbortController();
		controllerRef.current = controller;
		fetchPreferences(controller.signal).then((loaded) => {
			if (!controller.signal.aborted) initialize(loaded);
		}, () => {
			if (!controller.signal.aborted) initialize(null);
		});
		return () => controller.abort();
	}, [preferenceKey, fetchPreferences]);
	const reloadPreferences = async () => {
		const controller = controllerRef.current;
		if (!controller || controller.signal.aborted) return;
		try {
			const loaded = await fetchPreferences(controller.signal);
			if (!controller.signal.aborted) setResult({
				url,
				preferenceKey,
				preferences: loaded
			});
		} catch {
			if (!controller.signal.aborted) onError();
		}
	};
	return {
		preferences: result?.url === url && result.preferenceKey === preferenceKey ? result.preferences : null,
		reloadPreferences
	};
}

// src/lib/components/Grid/GridPreference.js
const actionTypes$1 = {
	Edit: "Edit",
	Delete: "Delete"
};
const DIALOG_TYPES = {
	ADD: "Add",
	EDIT: "Edit",
	MANAGE: "Manage",
	NONE: null
};
const initialValues = {
	prefName: "",
	prefDesc: "",
	isDefault: false
};
const paginationModel = {
	pageSize: 50,
	page: 0
};
const pageSizeOptions = [
	5,
	10,
	20,
	50,
	100
];
const GridPreferences = ({ renderer: Renderer = StandaloneGrid, gridRef, preferenceKey, preferences, reloadPreferences, onPreferenceChange, onResetToDefault, currentPreference, hasRestoredListState, t, tOpts }) => {
	const { getApiEndpoint } = useStateContext();
	const preferenceApi = getApiEndpoint("GridPreferenceManager");
	const apiRef = useRef(null);
	const snackbar = useSnackbar();
	const [dialogState, setDialogState] = useState(DIALOG_TYPES.NONE);
	const [openPreferenceExistsModal, setOpenPreferenceExistsModal] = useState(false);
	const [openConfirmDeleteDialog, setOpenConfirmDeleteDialog] = useState({});
	const gridColumns = useMemo(() => [
		{
			field: "prefName",
			type: "string",
			width: 300,
			headerName: t("Preference Name", tOpts),
			sortable: false,
			filterable: false
		},
		{
			field: "prefDesc",
			type: "string",
			width: 300,
			headerName: t("Preference Description", tOpts),
			sortable: false,
			filterable: false
		},
		{
			field: "isDefault",
			type: "boolean",
			width: 100,
			headerName: t("Default", tOpts),
			sortable: false,
			filterable: false
		},
		{
			field: "editAction",
			type: "actions",
			headerName: "",
			width: 20,
			getActions: () => [{
				key: 1,
				color: "primary",
				icon: /* @__PURE__ */ jsx(IconPencil, { size: 16 }),
				"data-action": actionTypes$1.Edit,
				label: t("Edit", tOpts)
			}]
		},
		{
			field: "deleteAction",
			type: "actions",
			headerName: "",
			width: 20,
			getActions: () => [{
				key: 2,
				color: "error",
				icon: /* @__PURE__ */ jsx(IconTrash, { size: 16 }),
				"data-action": actionTypes$1.Delete,
				label: t("Delete", tOpts)
			}]
		}
	], [t, tOpts]);
	const validationSchema = useMemo(() => z.object({
		prefName: z.string().trim().min(1, t("Preference Name is Required", tOpts)).max(20, t("Maximum Length is ", tOpts) + "20"),
		prefDesc: z.string().max(100, t("Maximum Length is ", tOpts) + "100").nullish()
	}), [t, tOpts]);
	const handleDialogClose = () => {
		setDialogState(DIALOG_TYPES.NONE);
	};
	const resetToDefault = () => {
		onResetToDefault();
	};
	const applyPreference = (preference) => {
		if (!preference?.prefValue) {
			snackbar.showMessage(t("Failed to load preference.", tOpts));
			return false;
		}
		try {
			onPreferenceChange(preference.prefName, parsePreferenceState(preference.prefValue));
		} catch {
			snackbar.showMessage(t("Failed to parse preference data.", tOpts));
			return false;
		}
		return true;
	};
	const savePreference = async (values) => {
		const prefName = values.prefName.trim();
		const caseInsensitivePrefName = prefName.toLocaleLowerCase();
		if (preferences.find((ele) => ele.prefName.toLocaleLowerCase() === caseInsensitivePrefName && ele.prefId !== values.prefId)) {
			setOpenPreferenceExistsModal(true);
			return;
		}
		const response = await request({
			url: preferenceApi,
			params: {
				action: "save",
				id: preferenceKey,
				prefId: values.prefId,
				prefName,
				prefDesc: values.prefDesc,
				prefValue: JSON.stringify(gridRef.current.exportState()),
				isDefault: values.isDefault
			},
			dataParser: DATA_PARSERS.json
		});
		if (response === true || response?.success === true) {
			snackbar.showMessage(t(`Preference ${dialogState === DIALOG_TYPES.ADD ? "added" : "saved"} successfully.`, tOpts));
			handleDialogClose();
			if (dialogState === DIALOG_TYPES.EDIT && preferences.find((pref) => pref.prefId === values.prefId)?.prefName === currentPreference) onPreferenceChange(prefName);
			await reloadPreferences();
			return;
		}
		snackbar.showMessage(t("Error saving preference: ", tOpts) + (response?.message || t("Unknown error", tOpts)));
	};
	const deletePreference = async () => {
		const response = await request({
			url: preferenceApi,
			params: {
				action: "delete",
				id: preferenceKey,
				prefIdArray: openConfirmDeleteDialog.prefId
			},
			dataParser: DATA_PARSERS.json
		});
		if (response === true || response?.success === true) {
			snackbar.showMessage(t("Preference deleted successfully.", tOpts));
			if (openConfirmDeleteDialog.preferenceName === currentPreference) onPreferenceChange(null);
			await reloadPreferences();
			setOpenConfirmDeleteDialog({});
			return;
		}
		snackbar.showMessage(t("Error deleting preference: ", tOpts) + (response?.message || t("Unknown error", tOpts)));
	};
	const onCellClick = (cellParams) => {
		const action = cellParams.field === "editAction" ? actionTypes$1.Edit : cellParams.field === "deleteAction" ? actionTypes$1.Delete : null;
		if (cellParams.id === 0 && action) {
			snackbar.showMessage(t(`Default preference cannot be ${action === actionTypes$1.Edit ? "edited" : "deleted"}`, tOpts));
			return;
		}
		if (action === actionTypes$1.Edit) {
			setDialogState(DIALOG_TYPES.EDIT);
			form.resetForm({ values: {
				...initialValues,
				...cellParams.row
			} });
		}
		if (action === actionTypes$1.Delete) setOpenConfirmDeleteDialog({
			prefId: cellParams.row.prefId,
			preferenceName: cellParams.row.prefName
		});
	};
	const openDialog = (type) => {
		setDialogState(type);
		if (type === DIALOG_TYPES.ADD) form.resetForm({ values: initialValues });
	};
	const form = useModelForm({
		initialValues,
		validationSchema,
		onSubmit: savePreference,
		validateOnBlur: true
	});
	const localeText = useMemo(() => ({
		noRowsLabel: t("No rows", tOpts),
		noColumnsOverlayLabel: t("No columns", tOpts),
		paginationRowsPerPage: t("Rows per page", tOpts),
		paginationDisplayedRows: ({ from, to, count }) => `${from}–${to} ${t("of", tOpts)} ${count}`
	}), [t, tOpts]);
	const dialogTitle = dialogState === DIALOG_TYPES.ADD ? t("Add Preference", tOpts) : dialogState === DIALOG_TYPES.MANAGE ? t("Manage Preferences", tOpts) : dialogState === DIALOG_TYPES.EDIT ? `${t("Edit", tOpts)} ${t("Preference", tOpts)}` : "";
	const isManageDialog = dialogState === DIALOG_TYPES.MANAGE;
	const isFormDialog = dialogState === DIALOG_TYPES.ADD || dialogState === DIALOG_TYPES.EDIT;
	const canResetToDefault = !!currentPreference || hasRestoredListState;
	const options = [
		{
			key: "add",
			icon: /* @__PURE__ */ jsx(IconPlus, { size: 16 }),
			label: t("Add Preference", tOpts),
			onClick: () => openDialog(DIALOG_TYPES.ADD)
		},
		{
			key: "manage",
			icon: /* @__PURE__ */ jsx(IconSettings, { size: 16 }),
			label: t("Manage Preferences", tOpts),
			onClick: () => openDialog(DIALOG_TYPES.MANAGE)
		},
		canResetToDefault && {
			key: "reset",
			icon: /* @__PURE__ */ jsx(IconRefresh, { size: 16 }),
			label: t("Reset to Default", tOpts),
			onClick: resetToDefault
		},
		...(preferences ?? []).map((item) => ({
			key: "pref-" + item.prefId,
			label: /* @__PURE__ */ jsx("span", {
				title: t(item.prefDesc, tOpts),
				style: { fontWeight: currentPreference === item.prefName ? 700 : 400 },
				children: item.prefName
			}),
			onClick: () => applyPreference(item)
		}))
	];
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [
		/* @__PURE__ */ jsx(ActionMenu, {
			options,
			trigger: /* @__PURE__ */ jsxs(Button, {
				disabled: preferences === null,
				title: t("Preference", tOpts),
				variant: "subtle",
				size: "xs",
				leftSection: /* @__PURE__ */ jsx(IconSettings, { size: 16 }),
				children: [
					t("Preferences", tOpts),
					" ",
					currentPreference && "(" + currentPreference + ")"
				]
			})
		}),
		/* @__PURE__ */ jsxs(AppModal, {
			open: dialogState !== DIALOG_TYPES.NONE,
			onClose: handleDialogClose,
			withCloseButton: false,
			title: dialogTitle,
			size: isManageDialog ? 950 : 600,
			children: [isFormDialog && /* @__PURE__ */ jsx("form", {
				onSubmit: form.handleSubmit,
				children: /* @__PURE__ */ jsxs(Stack, { children: [
					/* @__PURE__ */ jsx(TextInput, {
						name: "prefName",
						label: t("Preference Name", tOpts),
						withAsterisk: true,
						"data-autofocus": true,
						value: form.values.prefName,
						onChange: form.handleChange,
						error: form.errors.prefName
					}),
					/* @__PURE__ */ jsx(Textarea, {
						name: "prefDesc",
						label: t("Preference Description", tOpts),
						rows: 2,
						value: form.values.prefDesc ?? "",
						onChange: form.handleChange,
						error: form.errors.prefDesc
					}),
					/* @__PURE__ */ jsx(Checkbox, {
						name: "isDefault",
						checked: form.values.isDefault,
						label: t("Default", tOpts),
						onChange: form.handleChange
					}),
					/* @__PURE__ */ jsxs(Group, {
						justify: "end",
						children: [/* @__PURE__ */ jsx(Button, {
							type: "submit",
							leftSection: /* @__PURE__ */ jsx(IconDeviceFloppy, { size: 16 }),
							children: t("Save", tOpts)
						}), /* @__PURE__ */ jsx(Button, {
							variant: "default",
							onClick: handleDialogClose,
							children: t("Cancel", tOpts)
						})]
					})
				] })
			}), isManageDialog && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Renderer, {
				onCellClick,
				columns: gridColumns,
				rows: preferences,
				getRowId: (row) => row.prefId,
				pageSizeOptions,
				pagination: true,
				apiRef,
				disableRowSelectionOnClick: true,
				initialState: { pagination: { paginationModel } },
				localeText,
				tTranslate: t,
				tOpts
			}), /* @__PURE__ */ jsx(Group, {
				justify: "end",
				mt: "md",
				children: /* @__PURE__ */ jsx(Button, {
					leftSection: /* @__PURE__ */ jsx(IconX, { size: 16 }),
					onClick: handleDialogClose,
					children: t("Close", tOpts)
				})
			})] })]
		}),
		/* @__PURE__ */ jsxs(DialogComponent, {
			open: openPreferenceExistsModal,
			onConfirm: () => setOpenPreferenceExistsModal(false),
			title: "",
			okText: t("Ok", tOpts),
			cancelText: "",
			children: [
				"\"",
				form.values.prefName.trim(),
				"\": ",
				t("name already in use, please use another name.", tOpts)
			]
		}),
		/* @__PURE__ */ jsxs(DialogComponent, {
			open: !!openConfirmDeleteDialog.preferenceName,
			onConfirm: deletePreference,
			onCancel: () => setOpenConfirmDeleteDialog({}),
			title: t("Confirm delete", tOpts),
			yesNo: true,
			children: [
				t("Are you sure you wish to delete", tOpts),
				" \"",
				openConfirmDeleteDialog.preferenceName,
				"\"?"
			]
		})
	] });
};

// src/lib/components/Grid/ToolbarFilter.js
dayjs.extend(utc);
const ToolbarFilter = ({ column, filterModel, setFilterModel, lookupData, tTranslate, tOpts }) => {
	const { systemDateTimeFormat, stateData } = useStateContext();
	const { fixedFilterFormat } = utils;
	const existingFilter = useMemo(() => {
		return filterModel?.items?.find((item) => item.field === column.field);
	}, [filterModel, column.field]);
	const operator = existingFilter?.operator || column.toolbarFilter?.defaultOperator || getDefaultOperator(column.type);
	const isMultiple = operator === "isAnyOf";
	const filterValue = useMemo(() => {
		if (["isEmpty", "isNotEmpty"].includes(operator)) return "";
		if (!existingFilter) return isMultiple ? [] : "";
		const value = existingFilter.value;
		if (value === void 0 || value === null) return isMultiple ? [] : "";
		return value;
	}, [
		existingFilter,
		isMultiple,
		operator
	]);
	const handleFilterChange = useCallback((newValue) => {
		setFilterModel((prevFilterModel) => {
			const currentItems = prevFilterModel?.items || [];
			if (newValue === "" || newValue === null || Array.isArray(newValue) && newValue.length === 0) {
				const newItems = currentItems.filter((item) => item.field !== column.field);
				return {
					...prevFilterModel,
					items: newItems
				};
			}
			const newFilter = {
				field: column.field,
				operator,
				value: newValue,
				type: column.type
			};
			const otherFilters = currentItems.filter((item) => item.field !== column.field);
			return {
				...prevFilterModel,
				items: [...otherFilters, newFilter]
			};
		});
	}, [
		column,
		setFilterModel,
		operator
	]);
	const getOperatorLabel = useCallback((operator, type) => {
		if (type === "number") return {
			"=": "=",
			"!=": "≠",
			">": ">",
			">=": "≥",
			"<": "<",
			"<=": "≤"
		}[operator] || operator;
		if (type === "string") return {
			"contains": "contains",
			"equals": "exact match",
			"startsWith": "starts with",
			"endsWith": "ends with",
			"isEmpty": "is empty",
			"isNotEmpty": "is not empty"
		}[operator] || operator;
		return {
			"is": "is",
			"not": "is not",
			"isAnyOf": "any of",
			"after": "after",
			"onOrAfter": "on or after",
			"before": "before",
			"onOrBefore": "on or before"
		}[operator] || operator;
	}, []);
	const renderFilterInput = () => {
		const baseLabel = column.toolbarFilter?.label || column.headerName || column.label || column.field;
		const operatorLabel = getOperatorLabel(operator, column.type);
		const fieldLabel = tTranslate(column.type === "number" || column.type === "string" && operator !== "startsWith" ? column.type === "number" ? `${operatorLabel} ${baseLabel}` : `${baseLabel} (${operatorLabel})` : baseLabel, tOpts);
		const common = {
			label: fieldLabel,
			size: "xs",
			miw: 150,
			maw: 240
		};
		switch (column.type) {
			case "boolean": return /* @__PURE__ */ jsx(NativeSelect, {
				...common,
				value: String(filterValue ?? ""),
				data: [
					"All",
					"True",
					"False"
				].map((key, idx) => ({
					label: tTranslate(key, tOpts),
					value: idx ? key.toLowerCase() : ""
				})),
				onChange: ({ currentTarget: { value } }) => handleFilterChange(value === "" ? "" : value === "true")
			});
			case "select":
			case "singleSelect":
			case "lookup": {
				const options = column.customLookup || lookupData?.[column.lookup] || [];
				return /* @__PURE__ */ jsx(LookupSelect, {
					...common,
					styles: {
						input: { fontSize: "var(--df-grid-font-size, var(--mantine-font-size-sm))" },
						option: { fontSize: "var(--df-grid-font-size, var(--mantine-font-size-sm))" }
					},
					multiple: isMultiple,
					onChange: handleFilterChange,
					value: utils.normalizeFilterValue({
						value: filterValue,
						operator,
						isMultiple
					}),
					options: options.map((option) => ({
						...option,
						label: tTranslate(option.label ?? "", tOpts)
					}))
				});
			}
			case "date":
			case "dateTime": {
				const Picker = column.type === "dateTime" ? DateTimePicker : DatePicker;
				const format = systemDateTimeFormat(column.type === "date", false, stateData.dateTime);
				return /* @__PURE__ */ jsx(Picker, {
					label: fieldLabel,
					format,
					value: filterValue || null,
					slotProps: { textField: {
						size: "small",
						style: { minWidth: 150 }
					} },
					onChange: (value) => handleFilterChange(value?.isValid() ? value.format(fixedFilterFormat[column.type]) : null)
				});
			}
			default: return /* @__PURE__ */ jsx(TextInput, {
				...common,
				value: filterValue,
				inputMode: column.type === "number" ? "numeric" : void 0,
				onChange: (event) => handleFilterChange(event.currentTarget.value)
			});
		}
	};
	return renderFilterInput();
};

// src/lib/components/Grid/CustomToolbar.js
const CustomToolbar = function(props) {
	const { model, data, currentPreference, hasRestoredListState, preferences, reloadPreferences, isReadOnly, canAdd, canDelete, forAssignment, showAddIcon, onAdd, selectionApi, rowSelectionModel, selectAll, available, onAssign, assigned, onUnassign, preferenceKey, apiRef, tTranslate, tOpts, filterModel, setFilterModel, onPreferenceChange, onResetToDefault, toolbarItems, gridColumns } = props;
	const addText = model.customAddText || (model.title ? `Add ${model.title}` : "Add");
	const toolbarFilterColumns = gridColumns?.filter((col) => col.toolbarFilter) || [];
	const lookupData = data?.lookups || {};
	const records = data?.records || [];
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("div", {
		"data-grid-actions": "",
		style: {
			display: "flex",
			justifyContent: "space-between",
			padding: "5px 10px"
		},
		children: [/* @__PURE__ */ jsxs("div", { children: [
			model.gridSubTitle && /* @__PURE__ */ jsxs(Text, {
				fw: 500,
				component: "h3",
				ta: "center",
				ml: 8,
				children: [" ", tTranslate(model.gridSubTitle, tOpts)]
			}),
			currentPreference && model.showPreferenceInHeader && /* @__PURE__ */ jsxs(Text, {
				className: "preference-name-text",
				fw: 500,
				component: "h6",
				ta: "center",
				ml: 8,
				children: [
					tTranslate("Applied Preference", tOpts),
					": ",
					currentPreference
				]
			}),
			(isReadOnly || !canAdd && !forAssignment) && /* @__PURE__ */ jsxs(Text, {
				fw: 500,
				component: "h3",
				ta: "center",
				ml: 8,
				children: [" ", !canAdd || isReadOnly ? "" : model.title]
			}),
			!forAssignment && canAdd && !isReadOnly && /* @__PURE__ */ jsx(Button, {
				m: 6,
				leftSection: !showAddIcon ? null : /* @__PURE__ */ jsx(IconPlus, { size: 16 }),
				onClick: onAdd,
				size: "sm",
				variant: "filled",
				children: tTranslate(addText, tOpts)
			}),
			Boolean(props.headerActions) && props.headerActions,
			selectionApi.length && records.length ? /* @__PURE__ */ jsx(Button, {
				m: 6,
				onClick: selectAll,
				size: "sm",
				variant: "filled",
				children: rowSelectionModel.ids.size === records.length ? tTranslate("Deselect All", tOpts) : tTranslate("Select All", tOpts)
			}) : /* @__PURE__ */ jsx(Fragment$1, {}),
			available && /* @__PURE__ */ jsx(Button, {
				m: 6,
				disabled: !canAdd || isReadOnly,
				leftSection: !showAddIcon ? null : /* @__PURE__ */ jsx(IconPlus, { size: 16 }),
				onClick: onAssign,
				size: "sm",
				variant: "filled",
				children: tTranslate("Assign", tOpts)
			}),
			assigned && /* @__PURE__ */ jsx(Button, {
				m: 6,
				disabled: !canDelete || isReadOnly,
				leftSection: !showAddIcon ? null : /* @__PURE__ */ jsx(IconMinus, { size: 16 }),
				onClick: onUnassign,
				size: "sm",
				variant: "filled",
				children: tTranslate("Remove", tOpts)
			})
		] }), /* @__PURE__ */ jsxs("div", {
			"data-grid-toolbar": "",
			style: {
				display: "flex",
				flexWrap: "wrap",
				alignItems: "center",
				gap: 8
			},
			children: [
				props.renderGridControls(),
				toolbarItems,
				preferenceKey && /* @__PURE__ */ jsx(GridPreferences, {
					renderer: props.preferenceRenderer,
					gridRef: apiRef,
					preferenceKey,
					onPreferenceChange,
					onResetToDefault,
					currentPreference,
					hasRestoredListState,
					preferences,
					reloadPreferences,
					t: tTranslate,
					tOpts
				}, preferenceKey)
			]
		})]
	}), /* @__PURE__ */ jsx("div", {
		"data-grid-toolbar": "",
		style: {
			display: "flex",
			justifyContent: "flex-start",
			padding: toolbarFilterColumns.length > 0 ? "0 10px 0 10px" : 0
		},
		children: toolbarFilterColumns.length > 0 && /* @__PURE__ */ jsx("div", {
			style: {
				display: "flex",
				gap: "1rem",
				alignItems: "center",
				flexWrap: "wrap"
			},
			children: toolbarFilterColumns.map((column) => /* @__PURE__ */ jsx(ToolbarFilter, {
				column,
				filterModel,
				setFilterModel,
				lookupData,
				tTranslate,
				tOpts
			}, column.field))
		})
	})] });
};

// src/lib/components/Grid/SplitResizer.js
const RESIZER_BAR_HEIGHT = 10;
const RESIZER_MARGIN = 4;
const SplitResizer = React$1.memo(({ onResizeStart, onResize, onResizeEnd, keyboardStep = 24, label = "Resize child grids" }) => {
	const startYRef = useRef(0);
	const draggingRef = useRef(false);
	const setDragging = useCallback((isDragging) => {
		draggingRef.current = isDragging;
		document.body.style.userSelect = isDragging ? "none" : "";
		document.body.style.cursor = isDragging ? "ns-resize" : "";
	}, []);
	useEffect(() => () => setDragging(false), [setDragging]);
	const handlePointerDown = useCallback((event) => {
		if (event.pointerType === "mouse" && event.button !== 0) return;
		event.preventDefault();
		startYRef.current = event.clientY;
		event.currentTarget.setPointerCapture?.(event.pointerId);
		setDragging(true);
		onResizeStart();
	}, [onResizeStart, setDragging]);
	const handlePointerMove = useCallback((event) => {
		if (!draggingRef.current) return;
		onResize(event.clientY - startYRef.current);
	}, [onResize]);
	const handlePointerUp = useCallback((event) => {
		if (!draggingRef.current) return;
		if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
		setDragging(false);
		onResizeEnd?.();
	}, [onResizeEnd, setDragging]);
	const handleKeyDown = useCallback((event) => {
		const step = event.key === "ArrowUp" ? -keyboardStep : event.key === "ArrowDown" ? keyboardStep : null;
		if (step === null) return;
		event.preventDefault();
		onResizeStart();
		onResize(step);
		onResizeEnd?.();
	}, [
		keyboardStep,
		onResize,
		onResizeEnd,
		onResizeStart
	]);
	return /* @__PURE__ */ jsx("div", {
		className: "df-grid-resizer",
		role: "separator",
		"aria-orientation": "horizontal",
		"aria-label": label,
		tabIndex: 0,
		onPointerDown: handlePointerDown,
		onPointerMove: handlePointerMove,
		onPointerUp: handlePointerUp,
		onPointerCancel: handlePointerUp,
		onKeyDown: handleKeyDown,
		style: {
			flex: "0 0 auto",
			height: `${RESIZER_BAR_HEIGHT}px`,
			marginTop: `${RESIZER_MARGIN}px`,
			marginBottom: `${RESIZER_MARGIN}px`,
			display: "flex",
			alignItems: "center",
			justifyContent: "center",
			cursor: "ns-resize",
			touchAction: "none",
			userSelect: "none",
			borderRadius: 4
		},
		children: /* @__PURE__ */ jsx("div", { className: "split-resizer-grip" })
	});
});

// src/lib/components/permissions.js
const DEFAULT_PERMISSIONS$1 = {
	add: true,
	edit: true,
	delete: true
};
/** Resolve the same model, caller and user permissions for grids and forms. */
function getModelPermissions({ userData, model, permissions, readOnly = false }) {
	const configured = {
		...DEFAULT_PERMISSIONS$1,
		...model.permissions,
		...permissions
	};
	const userPermissions = getPermissions({
		userData,
		model,
		userDefinedPermissions: configured
	});
	const canAdd = !readOnly && Boolean(userPermissions.canAdd);
	return {
		canAdd,
		canEdit: !readOnly && Boolean(userPermissions.canEdit),
		canDelete: !readOnly && Boolean(userPermissions.canDelete),
		canCopy: canAdd && Boolean(configured.copy)
	};
}
/** Opening a record and mutating it are separate decisions; copying creates a new record. */
function getRecordAccess({ permissions, record = {}, isNew = false, mode, readOnly = false }) {
	const recordEditable = isNew || !("canEdit" in record) || Boolean(record.canEdit);
	const canSave = !readOnly && recordEditable && (isNew ? permissions.canAdd && (mode !== "copy" || permissions.canCopy) : permissions.canEdit);
	return {
		canSave: Boolean(canSave),
		canCopy: !readOnly && !isNew && permissions.canCopy,
		canDelete: !readOnly && !isNew && permissions.canDelete,
		canOpen: !readOnly && (permissions.canEdit || permissions.canDelete || permissions.canCopy),
		fieldsReadOnly: !canSave,
		relationsReadOnly: !canSave || Boolean(record.readOnlyRelations)
	};
}

// src/lib/hooks/useModelTranslation.js
function useTranslationOptions(t, i18n) {
	const language = i18n?.language;
	return React$1.useMemo(() => ({
		t,
		i18n
	}), [
		t,
		i18n,
		language
	]);
}
/**
* Custom hook for handling translations in components that work with UiModel.
* Consolidates the translation initialization pattern used across Form, Grid, and field components.
*
* @param {Object} model - The UiModel instance that may contain a custom tTranslate function
* @returns {Object} Translation utilities { translate, i18n, tOpts, tTranslate }
*/
function useModelTranslation(model) {
	const { t: translate, i18n } = useTranslation();
	return {
		translate,
		i18n,
		tOpts: useTranslationOptions(translate, i18n),
		tTranslate: model?.tTranslate ?? ((key) => key)
	};
}

// src/lib/components/Grid/xlsx.js
const crcTable = (() => {
	const table = /* @__PURE__ */ new Uint32Array(256);
	for (let i = 0; i < 256; i++) {
		let value = i;
		for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ value >>> 1 : value >>> 1;
		table[i] = value >>> 0;
	}
	return table;
})();
const crc32 = (bytes) => {
	let crc = 0xffffffff;
	for (const byte of bytes) crc = crcTable[(crc ^ byte) & 255] ^ crc >>> 8;
	return (crc ^ 0xffffffff) >>> 0;
};
const encoder = new TextEncoder();
const zip = (entries) => {
	const files = entries.map(([name, text]) => {
		const nameBytes = encoder.encode(name);
		const data = encoder.encode(text);
		return {
			nameBytes,
			data,
			crc: crc32(data)
		};
	});
	let size = 0;
	for (const file of files) size += 30 + file.nameBytes.length + file.data.length + 46 + file.nameBytes.length;
	const out = new Uint8Array(size + 22);
	const view = new DataView(out.buffer);
	let at = 0;
	for (const file of files) {
		file.offset = at;
		view.setUint32(at, 67324752, true);
		view.setUint16(at + 4, 20, true);
		view.setUint16(at + 6, 2048, true);
		view.setUint32(at + 14, file.crc, true);
		view.setUint32(at + 18, file.data.length, true);
		view.setUint32(at + 22, file.data.length, true);
		view.setUint16(at + 26, file.nameBytes.length, true);
		at += 30;
		out.set(file.nameBytes, at);
		at += file.nameBytes.length;
		out.set(file.data, at);
		at += file.data.length;
	}
	const directoryAt = at;
	for (const file of files) {
		view.setUint32(at, 33639248, true);
		view.setUint16(at + 4, 20, true);
		view.setUint16(at + 6, 20, true);
		view.setUint16(at + 8, 2048, true);
		view.setUint32(at + 16, file.crc, true);
		view.setUint32(at + 20, file.data.length, true);
		view.setUint32(at + 24, file.data.length, true);
		view.setUint16(at + 28, file.nameBytes.length, true);
		view.setUint32(at + 42, file.offset, true);
		at += 46;
		out.set(file.nameBytes, at);
		at += file.nameBytes.length;
	}
	view.setUint32(at, 0x6054b50, true);
	view.setUint16(at + 8, files.length, true);
	view.setUint16(at + 10, files.length, true);
	view.setUint32(at + 12, at - directoryAt, true);
	view.setUint32(at + 16, directoryAt, true);
	return out;
};
const xmlText = (value) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replace(/[^\t\n\r\u{20}-\u{10FFFF}]/gu, "");
const columnName = (index) => {
	let name = "", left = index;
	do {
		name = String.fromCharCode(65 + left % 26) + name;
		left = Math.floor(left / 26) - 1;
	} while (left >= 0);
	return name;
};
const cellXml = (reference, value, numeric, header) => {
	const style = header ? " s=\"1\"" : "";
	if (numeric) return `<c r="${reference}"${style}><v>${value}</v></c>`;
	return `<c r="${reference}"${style} t="inlineStr"><is><t xml:space="preserve">${xmlText(value)}</t></is></c>`;
};
const parts = (sheet) => [
	["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
	["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
	["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`],
	["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
	["xl/styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>`],
	["xl/worksheets/sheet1.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheet}</sheetData></worksheet>`]
];
const grouped = new Intl.NumberFormat(void 0, { maximumFractionDigits: 20 });
const buildXlsx = ({ columns, rows, apiRef }) => {
	const lines = [`<row r="1">${columns.map((column, index) => cellXml(`${columnName(index)}1`, column.headerName ?? column.field, false, true)).join("")}</row>`];
	rows.forEach((row, rowIndex) => {
		const reference = rowIndex + 2;
		lines.push(`<row r="${reference}">${columns.map((column, index) => {
			const value = cellValue(column, row, apiRef);
			const shown = displayValue(column, value, row, apiRef);
			const numeric = typeof value === "number" && Number.isFinite(value) && [String(value), grouped.format(value)].includes(String(shown).trim());
			return cellXml(`${columnName(index)}${reference}`, numeric ? value : shown, numeric);
		}).join("")}</row>`);
	});
	return zip(parts(lines.join("")));
};
const downloadBytes = (fileName, bytes, type) => {
	const url = URL.createObjectURL(new Blob([bytes], { type }));
	const link = document.createElement("a");
	link.href = url;
	link.download = fileName;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 100);
};

// src/lib/hooks/useCascadingLookup.js
const emptyValues = [
	null,
	void 0,
	""
];
function useCascadingLookup({ column, form, lookups, dependsOn = [], isAutoComplete = false, userSelected, model, lazy = false }) {
	const [options, setOptions] = useState([]);
	const [labelMap, setLabelMap] = useState({});
	const [isLoading, setIsLoading] = useState(false);
	const { buildUrl } = useStateContext();
	const snackbar = useSnackbar();
	const api = buildUrl(model?.api);
	const dependsOnKey = dependsOn.join(",");
	const dependencyValues = useMemo(() => {
		const toReturn = {};
		if (!dependsOn.length) return toReturn;
		for (const dependency of dependsOn) toReturn[dependency] = form?.values?.[dependency];
		return toReturn;
	}, [dependsOnKey, ...dependsOn.map((dep) => form?.values?.[dep])]);
	const initialOptions = useMemo(() => {
		if (dependsOn.length) return [];
		return column.customLookup || (typeof column.lookup === "string" ? lookups[column.lookup] : column.lookup);
	}, [
		column.customLookup,
		column.lookup,
		lookups,
		dependsOn
	]);
	const fetchOptions = useCallback(async ({ search = "", start = 0, limit, lookupId, append = false, isStale, signal } = {}) => {
		if (!column.lookup || !model || !api) return;
		if (!Object.values(dependencyValues).every((value) => !emptyValues.includes(value))) {
			setIsLoading(false);
			setOptions([]);
			return;
		}
		setIsLoading(true);
		try {
			const where = {
				...dependencyValues,
				query: search,
				start,
				limit,
				lookupId
			};
			const data = await getLookups({
				api,
				model,
				signal,
				lookups: column.lookup,
				lookupId,
				query: search,
				start,
				limit,
				reqData: { params: { lookups: [{
					lookup: column.lookup,
					where
				}] } }
			});
			if (signal?.aborted || isStale?.()) return;
			const incoming = Array.isArray(data) ? data : data?.options ?? [];
			const recordCount = Array.isArray(data) ? null : data?.recordCount ?? null;
			if (append) setOptions((prev) => {
				const incomingValues = new Set(incoming.map((o) => String(o.value)));
				return [...prev.filter((o) => !incomingValues.has(String(o.value))), ...incoming];
			});
			else if (lookupId === void 0) setOptions(incoming);
			setLabelMap((prev) => {
				const next = { ...prev };
				incoming.forEach((o) => {
					next[String(o.value)] = o.label;
				});
				return next;
			});
			return {
				options: incoming,
				recordCount
			};
		} catch (error) {
			if (!signal?.aborted && !isStale?.()) snackbar.showError("Could not load lookups", error.message);
		} finally {
			if (!signal?.aborted && !isStale?.()) setIsLoading(false);
		}
	}, [
		column.lookup,
		dependencyValues,
		api,
		model,
		snackbar
	]);
	useEffect(() => {
		if (lazy) return;
		if (dependsOn.length) {
			const controller = new AbortController();
			fetchOptions({ signal: controller.signal });
			return () => controller.abort();
		}
		if (isAutoComplete || !userSelected.current) setOptions(initialOptions || []);
	}, [
		lazy,
		dependsOn.length,
		fetchOptions,
		isAutoComplete,
		initialOptions,
		userSelected
	]);
	return {
		options,
		fetchOptions,
		isLoading,
		labelMap
	};
}

// src/lib/hooks/useDebounce.js
function useDebounce(value, delay) {
	const [debouncedValue, setDebouncedValue] = useState(value);
	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedValue(value);
		}, delay);
		return () => {
			clearTimeout(timer);
		};
	}, [value, delay]);
	return debouncedValue;
}

// src/lib/components/Form/fields/remoteSelectField.js
const DEFAULT_PAGE_SIZE = 50;
const SEARCH_DEBOUNCE_MS = 300;
const SCROLL_LOAD_MORE_THRESHOLD_PX = 48;
const EMPTY_ARRAY = [];
const EMPTY_OBJECT = {};
const RemoteSelectField = React$1.memo(function RemoteSelectField({ column, field, form, model, lookups = EMPTY_OBJECT, dependsOn = EMPTY_ARRAY, tTranslate = (k) => k, tOpts = EMPTY_OBJECT, filterMode = false, filterValue, onFilterChange, multiSelect: multiSelectProp }) {
	const chunkSize = column.pageSize || DEFAULT_PAGE_SIZE;
	const isMultiSelect = Boolean(multiSelectProp) || Boolean(column.multiSelect) && !filterMode;
	const isReadOnly = Boolean(column.readOnly);
	const { options, fetchOptions, labelMap } = useCascadingLookup({
		column,
		form,
		lookups,
		dependsOn,
		model,
		lazy: true
	});
	const rawValue = filterMode ? filterValue : form?.values[field];
	const currentValue = useMemo(() => {
		if (isMultiSelect) {
			if (!rawValue || rawValue.length === 0) return EMPTY_ARRAY;
			if (!Array.isArray(rawValue)) return String(rawValue).split(",").map((v) => v.trim()).map((v) => isNaN(v) ? v : Number(v));
			return rawValue;
		}
		if (rawValue == null || (filterMode || column.treatZeroAsEmpty !== false) && (rawValue === 0 || rawValue === "0")) return "";
		return rawValue;
	}, [
		rawValue,
		isMultiSelect,
		filterMode,
		column.treatZeroAsEmpty
	]);
	const [open, setOpen] = useState(false);
	const [hasMore, setHasMore] = useState(true);
	const [searchInput, setSearchInput] = useState("");
	const searchTerm = useDebounce(searchInput, SEARCH_DEBOUNCE_MS);
	const [isChunkLoading, setIsChunkLoading] = useState(false);
	const chunkRequest = useRef(null);
	const [listboxNode, setListboxNode] = useState(null);
	const loadChunk = useCallback(async ({ start, append }) => {
		chunkRequest.current?.abort();
		const controller = new AbortController();
		chunkRequest.current = controller;
		const isStale = () => controller.signal.aborted;
		setIsChunkLoading(true);
		try {
			const result = await fetchOptions({
				search: searchTerm,
				start,
				limit: chunkSize,
				append,
				isStale,
				signal: controller.signal
			});
			if (isStale() || !result) return;
			const incomingLength = result.options?.length ?? 0;
			setHasMore(result.recordCount != null ? start + incomingLength < result.recordCount : incomingLength >= chunkSize);
		} finally {
			if (!isStale()) setIsChunkLoading(false);
		}
	}, [
		fetchOptions,
		searchTerm,
		chunkSize
	]);
	useEffect(() => {
		if (!open) return;
		loadChunk({
			start: 0,
			append: false
		});
		return () => chunkRequest.current?.abort();
	}, [open, loadChunk]);
	const handleScroll = useCallback((e) => {
		if (isChunkLoading || !hasMore) return;
		const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
		if (scrollHeight - scrollTop - clientHeight > SCROLL_LOAD_MORE_THRESHOLD_PX) return;
		loadChunk({
			start: options.length,
			append: true
		});
	}, [
		isChunkLoading,
		hasMore,
		loadChunk,
		options.length
	]);
	const selectedIds = isMultiSelect ? currentValue : currentValue !== "" ? [currentValue] : [];
	const missingKey = JSON.stringify(selectedIds.filter((id) => id && Number(id) !== 0 && !Object.hasOwn(labelMap, String(id))));
	useEffect(() => {
		const missingIds = JSON.parse(missingKey);
		if (!missingIds.length) return;
		const controller = new AbortController();
		fetchOptions({
			signal: controller.signal,
			lookupId: missingIds.length === 1 ? missingIds[0] : missingIds
		});
		return () => controller.abort();
	}, [missingKey, fetchOptions]);
	const getLabel = useCallback((key) => labelMap[String(key)] ?? String(key), [labelMap]);
	const selectedLabelsKey = JSON.stringify(selectedIds.map((id) => {
		const idKey = String(id);
		return Object.prototype.hasOwnProperty.call(labelMap, idKey) ? [idKey, labelMap[idKey]] : [idKey];
	}));
	const selectedValue = useMemo(() => {
		if (isMultiSelect) return currentValue.length === 0 ? EMPTY_ARRAY : currentValue.map((v) => ({
			value: v,
			label: getLabel(v)
		}));
		return currentValue === "" ? null : {
			value: currentValue,
			label: getLabel(currentValue)
		};
	}, [
		currentValue,
		isMultiSelect,
		selectedLabelsKey
	]);
	const handleOpen = useCallback(() => setOpen(true), []);
	const handleClose = useCallback(() => {
		setOpen(false);
		setIsChunkLoading(false);
	}, []);
	const selectionSignature = isMultiSelect ? currentValue.map(String).join(",") : String(currentValue);
	useEffect(() => {
		setSearchInput("");
	}, [selectionSignature]);
	const applyValue = useCallback((val) => {
		if (filterMode) onFilterChange?.(val);
		else if (form) {
			form.setFieldValue(field, val);
			if (typeof column.onChange === "function") column.onChange({
				form,
				value: val,
				options,
				t: tTranslate,
				tOpts
			});
		}
	}, [
		filterMode,
		onFilterChange,
		form,
		field,
		column,
		options,
		tTranslate,
		tOpts
	]);
	const isOptionDisabled = useCallback((option) => {
		if (option?.isDisabled) return true;
		if (filterMode || typeof column.getOptionDisabled !== "function") return false;
		return Boolean(column.getOptionDisabled(option));
	}, [filterMode, column]);
	const getOptionStyle = useCallback((option) => {
		if (typeof column.getOptionStyle !== "function") return void 0;
		return column.getOptionStyle(option);
	}, [column]);
	return /* @__PURE__ */ jsx(LookupSelect, {
		multiple: isMultiSelect,
		options,
		value: currentValue,
		selected: isMultiSelect ? selectedValue : selectedValue ? [selectedValue] : EMPTY_ARRAY,
		onChange: applyValue,
		onSearch: setSearchInput,
		loading: isChunkLoading,
		disabled: isReadOnly,
		"aria-label": column.accessibleLabel ?? column.headerName ?? column.label ?? field,
		optionDisabled: isOptionDisabled,
		optionStyle: getOptionStyle,
		onDropdownOpen: handleOpen,
		onDropdownClose: handleClose,
		scrollAreaProps: {
			viewportRef: setListboxNode,
			onScrollPositionChange: () => {
				if (listboxNode) handleScroll({ currentTarget: listboxNode });
			}
		},
		nothingFoundMessage: isChunkLoading ? tTranslate("Loading", tOpts) : tTranslate("No options available", tOpts),
		error: form?.touched[field] && form?.errors[field]
	});
});

// src/lib/hooks/useChangedDeps.js
/**
* Logs which named dependencies changed between renders.
*
* Set `enabled` (or model.debug) to true to activate. Shows the previous and
* next value for every dep whose reference changed, making it straightforward
* to spot unstable objects from parent components (e.g. parentFilters being
* recreated on every parent render even though its content is identical).
*
* This is intentionally a no-op when disabled so it can be left in place
* without affecting production behaviour.
*
* @param {string} label       - Human-readable identifier shown in the log
* @param {object} namedDeps   - { depName: currentValue } map
* @param {boolean} [enabled]  - Default false; set model.debug=true to activate
*/
function useChangedDeps(label, namedDeps, enabled = false) {
	const prevRef = useRef({});
	useEffect(() => {
		const deps = namedDeps ?? {};
		if (!enabled) {
			prevRef.current = deps;
			return;
		}
		const prev = prevRef.current ?? {};
		const changed = {};
		for (const key of Object.keys(deps)) if (!Object.is(deps[key], prev[key])) changed[key] = {
			from: prev[key],
			to: deps[key]
		};
		if (Object.keys(changed).length > 0) console.warn(`[Grid/${label}] deps changed:`, changed);
		prevRef.current = deps;
	});
}

// src/lib/components/Grid/useExtraParams.js
function equalExtraParams(left, right) {
	if (Object.is(left, right)) return true;
	const pending = [[left, right]];
	const seenLeft = /* @__PURE__ */ new WeakSet();
	const seenRight = /* @__PURE__ */ new WeakSet();
	let remaining = 1e3;
	while (pending.length) {
		if (--remaining < 0) return false;
		const [a, b] = pending.pop();
		if (Object.is(a, b)) continue;
		if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
		const array = Array.isArray(a);
		if (array !== Array.isArray(b)) return false;
		if (!array && (Object.getPrototypeOf(a) !== Object.prototype || Object.getPrototypeOf(b) !== Object.prototype)) return false;
		if (array && (a.length !== b.length || a.length > remaining)) return false;
		if (seenLeft.has(a) || seenRight.has(b)) return false;
		seenLeft.add(a);
		seenRight.add(b);
		const keys = Object.keys(a);
		if (keys.length > remaining || keys.length !== Object.keys(b).length) return false;
		for (const key of keys) {
			const aProp = Object.getOwnPropertyDescriptor(a, key);
			const bProp = Object.getOwnPropertyDescriptor(b, key);
			if (!aProp || !bProp || !("value" in aProp) || !("value" in bProp)) return false;
			pending.push([aProp.value, bProp.value]);
		}
	}
	return true;
}
function useExtraParams(value, comparison) {
	const [previous, setPrevious] = useState(() => value);
	if (comparison !== "value") return value;
	if (!equalExtraParams(previous, value)) {
		setPrevious(() => value);
		return value;
	}
	return previous;
}

// src/lib/components/Grid/index.js
const TREE_DATA_GROUPING_FIELD = "__tree_data_group__";
const defaultPageSize = 50;
const sortRegex = /(\w+)( ASC| DESC)?/i;
const recordCounts = 6e4;
const exportPage = 0;
const exportPageSize = 1e6;
const actionTypes = {
	Copy: "Copy",
	Edit: "Edit",
	Delete: "Delete",
	History: "History",
	Download: "Download"
};
const iconMapper = {
	"article": /* @__PURE__ */ jsx(IconArticle, { size: 18 }),
	"edit": /* @__PURE__ */ jsx(IconPencil, { size: 18 }),
	"copy": /* @__PURE__ */ jsx(IconCopy, { size: 18 }),
	"delete": /* @__PURE__ */ jsx(IconTrash, { size: 18 }),
	"history": /* @__PURE__ */ jsx(IconHistory, { size: 18 }),
	"download": /* @__PURE__ */ jsx(IconDownload, { size: 18 })
};
const constants = {
	gridFilterModel: {
		items: [],
		logicOperator: "and",
		quickFilterValues: Array(0),
		quickFilterLogicOperator: "and"
	},
	permissions: {
		edit: true,
		add: true,
		export: true,
		delete: true,
		showColumnsOrder: true,
		filter: true
	},
	client: "client",
	server: "server",
	object: "object",
	startDate: "startDate",
	endDate: "endDate",
	oneToMany: "oneToMany",
	lookup: "lookup",
	Number: "number",
	string: "string",
	boolean: "boolean",
	right: "right",
	left: "left",
	none: "none",
	dateTime: "dateTime",
	actions: "actions",
	function: "function",
	pageSizeOptions: [
		5,
		10,
		20,
		50,
		100
	],
	defaultActionWidth: 50,
	minActionWidth: 120
};
const NO_VALUE_OPERATORS = ["isEmpty", "isNotEmpty"];
const EMPTY_IS_ANY_OF_OPERATOR_FILTERS = Object.freeze([
	"isEmpty",
	"isNotEmpty",
	"isAnyOf"
]);
const NUMERIC_COLUMN_TYPES = [
	"number",
	"decimal",
	"currency",
	"percentage"
];
const CHILD_GRIDS_FILL_STYLE = Object.freeze({
	height: "100%",
	overflowY: "auto"
});
const CHILD_GRIDS_CONTAINER_HEIGHT = "calc(100vh - 88px)";
const CHILD_GRIDS_MIN_HEIGHT = 48;
const PARENT_GRID_MIN_HEIGHT = 120;
const CHILD_GRIDS_RESERVED_HEIGHT = PARENT_GRID_MIN_HEIGHT + 18;
const CHILD_GRIDS_DEFAULT_HEIGHT = "40%";
const EMPTY_SORT_MODEL = Object.freeze([]);
const EMPTY_FILTER_MODEL = Object.freeze({
	items: [],
	logicOperator: "and",
	quickFilterValues: [],
	quickFilterLogicOperator: "and"
});
const LOCAL_MODE_PAGINATION_MODEL = Object.freeze({
	page: 0,
	pageSize: exportPageSize
});
const EMPTY_ACTIONS = Object.freeze([]);
const resolveColumnFilterOperators = (column) => resolveFilterOperators({
	column,
	overrides: column
});
const PLAIN_NUMBER = /^-?\d+(\.\d+)?$/;
const groupingFormats = /* @__PURE__ */ new Map();
const groupingFormat = (digits) => {
	if (!groupingFormats.has(digits)) groupingFormats.set(digits, new Intl.NumberFormat(void 0, {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits
	}));
	return groupingFormats.get(digits);
};
const groupThousands = (value) => {
	if (value === null || value === void 0 || value === "") return "";
	const text = String(value).trim();
	if (!PLAIN_NUMBER.test(text)) return text;
	const point = text.indexOf(".");
	return groupingFormat(point < 0 ? 0 : text.length - point - 1).format(Number(text));
};
const normalizeStaticData = (staticData) => {
	const records = Array.isArray(staticData) ? staticData : Array.isArray(staticData?.records) ? staticData.records : [];
	return {
		records,
		recordCount: Number.isFinite(staticData?.recordCount) ? staticData.recordCount : records.length,
		lookups: staticData && typeof staticData.lookups === "object" && staticData.lookups !== null && !Array.isArray(staticData.lookups) ? staticData.lookups : {}
	};
};
const filterValidItems = (items) => {
	return (items || []).filter((item) => {
		if (NO_VALUE_OPERATORS.includes(item.operator)) return true;
		return item.value !== null && item.value !== void 0 && item.value !== "";
	});
};
const resolveRequestField = (field, column = {}, isElasticScreen) => {
	if (column.dataIndex) return column.dataIndex;
	return isElasticScreen && column.isKeywordField ? `${field}.keyword` : field;
};
const auditColumnMappings = [
	{
		key: "addCreatedOnColumn",
		field: "CreatedOn",
		type: "dateTime",
		header: "Created On"
	},
	{
		key: "addCreatedByColumn",
		field: "CreatedByUser",
		type: "string",
		header: "Created By"
	},
	{
		key: "addModifiedOnColumn",
		field: "ModifiedOn",
		type: "dateTime",
		header: "Modified On"
	},
	{
		key: "addModifiedByColumn",
		field: "ModifiedByUser",
		type: "string",
		header: "Modified By"
	}
];
const booleanIconRenderer = (params) => {
	if (params.value) return /* @__PURE__ */ jsx(IconCheck, {
		size: 18,
		style: { color: "var(--df-success)" }
	});
	else return /* @__PURE__ */ jsx(IconX, {
		size: 18,
		style: { color: "var(--mantine-color-dimmed)" }
	});
};
const gridGroupByColumnName = [
	"__row_group_by_columns_group__",
	"__detail_panel_toggle__",
	TREE_DATA_GROUPING_FIELD
];
const DeleteContentText = ({ children }) => /* @__PURE__ */ jsx("span", {
	style: {
		width: "100%",
		whiteSpace: "nowrap",
		overflow: "hidden",
		textOverflow: "ellipsis"
	},
	children
});
const GridRendererContext = createContext(null);
const GridBase = memo(({ model, columns, api, defaultSort, setActiveRecord, parentFilters, parent, relationName, where, title, showPageTitle, permissions, selected, assigned, available, disableCellRedirect = false, onAssignChange, customStyle, onCellClick, showRowsSelected, customFilters, onRowDoubleClick, onRowClick = () => {}, gridStyle, additionalFilters, onCellDoubleClickOverride, onAddOverride, dynamicColumns, toolbarItems, readOnly = false, onListParamsChange, gridRenderer, apiRef: propsApiRef, baseFilters, customExportOptions, className, childGridClassName, style, gridProps, childGridsContainerHeight: propsChildGridsContainerHeight, preserveListState: preserveListStateProp, extraParamsComparison = "reference", refreshKey, ...props }) => {
	const inheritedRenderer = useContext(GridRendererContext);
	const Renderer = gridRenderer ?? inheritedRenderer ?? TanStackGrid;
	const requestExtraParams = useExtraParams(props.extraParams, extraParamsComparison);
	const childGridsContainerHeight = propsChildGridsContainerHeight ?? model.childGridsContainerHeight ?? CHILD_GRIDS_CONTAINER_HEIGHT;
	const { onDataLoaded, processRowUpdate: processRowUpdateProp, onRowSelectionModelChange: onRowSelectionModelChangeProp } = props;
	const staticDataSource = props.staticData ?? model.staticData;
	const hasStaticData = Array.isArray(staticDataSource) || Array.isArray(staticDataSource?.records);
	const normalizedStaticData = useMemo(() => hasStaticData ? normalizeStaticData(staticDataSource) : null, [hasStaticData, staticDataSource]);
	const preserveListState = !!preserveListStateProp && !setActiveRecord;
	const incomingListStateId = preserveListState ? currentSearchParams().get("ls") : null;
	const [listStateSnapshot] = useState(() => readListState(incomingListStateId));
	const listStateIdRef = useRef(incomingListStateId);
	const hasRestoredListState = !!listStateSnapshot?.gridState;
	const [paginationModel, setPaginationModel] = useState(() => listStateSnapshot?.gridState?.pagination?.paginationModel ?? {
		pageSize: defaultPageSize,
		page: 0
	});
	const [data, setData] = useState(() => normalizedStaticData || {
		recordCount: 0,
		records: null,
		lookups: {}
	});
	const forAssignment = !!onAssignChange;
	const rowsSelected = showRowsSelected;
	const [rowSelectionModel, setRowSelectionModel] = useState(() => listStateSnapshot?.rowSelectionModel ? {
		type: listStateSnapshot.rowSelectionModel.type,
		ids: new Set(listStateSnapshot.rowSelectionModel.ids)
	} : {
		type: "include",
		ids: /* @__PURE__ */ new Set()
	});
	const [isDeleting, setIsDeleting] = useState(false);
	const [record, setRecord] = useState(null);
	const visibilityModel = useMemo(() => ({ ...model.columnVisibilityModel }), [model.columnVisibilityModel]);
	const [showAddConfirmation, setShowAddConfirmation] = useState(false);
	const snackbar = useSnackbar();
	const snackbarRef = useRef(snackbar);
	useLayoutEffect(() => {
		snackbarRef.current = snackbar;
	}, [snackbar]);
	const onListParamsChangeRef = useRef(onListParamsChange);
	useLayoutEffect(() => {
		onListParamsChangeRef.current = onListParamsChange;
	}, [onListParamsChange]);
	const paginationMode = hasStaticData || model.localSortAndFilter ? constants.client : model.paginationMode === constants.client ? constants.client : constants.server;
	const { translate, tOpts, tTranslate } = useModelTranslation(model);
	const [errorMessage, setErrorMessage] = useState("");
	const [sortModel, setSortModel] = useState(() => listStateSnapshot?.gridState?.sorting?.sortModel ?? convertDefaultSort(defaultSort || model.defaultSort, constants, sortRegex));
	const resolvedDefaultFilters = typeof model.defaultFilters === "function" ? model.defaultFilters() : model.defaultFilters;
	const initialFilterModel = {
		items: [],
		logicOperator: "and",
		quickFilterValues: Array(0),
		quickFilterLogicOperator: "and"
	};
	if (resolvedDefaultFilters) {
		initialFilterModel.items = [];
		resolvedDefaultFilters.forEach((ele) => {
			initialFilterModel.items.push(ele);
		});
	}
	const initialFilterModelRef = useRef(initialFilterModel);
	useLayoutEffect(() => {
		initialFilterModelRef.current = initialFilterModel;
	});
	const [filterModel, setFilterModel] = useState(() => listStateSnapshot?.gridState?.filter?.filterModel ?? { ...initialFilterModel });
	const [prevCustomFilters, setPrevCustomFilters] = useState(() => hasRestoredListState ? customFilters : {});
	const [prevHasStaticData, setPrevHasStaticData] = useState(hasStaticData);
	const [prevNormalizedStaticData, setPrevNormalizedStaticData] = useState(normalizedStaticData);
	const { navigate, getParams, useParams, pathname } = useRouter();
	const { id: idWithOptions } = useParams() || getParams;
	const id = idWithOptions?.split("-")[0];
	const internalRef = useRef(null);
	const apiRef = propsApiRef ?? internalRef;
	const subscribe = useGridSubscription();
	const subscriptionPeriod = useSubscriptionPeriod();
	const backendApi = api || model.api;
	const isStaticDataWithoutBackendApi = hasStaticData && !backendApi;
	const { idProperty = "id", showHeaderFilters = true, disableRowSelectionOnClick = true, updatePageTitle = true, isElasticScreen = false, navigateBack = false, selectionApi = {}, debounceTimeOut = 300, showFooter = true, disableRowGrouping = true, localSortAndFilter = false, isServerGrouping = false, groupAggregations, actions: actionsMode = "grid" } = model;
	const hasChildGrids = !!model.relationItems?.length;
	const [selectedChildRow, setSelectedChildRow] = useState(null);
	const splitContainerRef = useRef(null);
	const childPanelRef = useRef(null);
	const dragStartHeightRef = useRef(0);
	const [childPanelHeight, setChildPanelHeight] = useState(null);
	const [isResizingSplit, setIsResizingSplit] = useState(false);
	const handleSplitResizeStart = useCallback(() => {
		dragStartHeightRef.current = childPanelRef.current?.getBoundingClientRect().height ?? 0;
		setIsResizingSplit(true);
	}, []);
	const handleSplitResize = useCallback((delta) => {
		setChildPanelHeight(clampSplitHeight({
			startHeight: dragStartHeightRef.current,
			delta,
			containerHeight: splitContainerRef.current?.getBoundingClientRect().height ?? 0,
			minPanelHeight: CHILD_GRIDS_MIN_HEIGHT,
			minSiblingHeight: CHILD_GRIDS_RESERVED_HEIGHT
		}));
	}, []);
	const handleSplitResizeEnd = useCallback(() => setIsResizingSplit(false), []);
	const expandChildGrids = useCallback(() => setChildPanelHeight(null), []);
	const childGridsCollapsed = childPanelHeight !== null && childPanelHeight <= CHILD_GRIDS_MIN_HEIGHT;
	const childRelationFilters = useMemo(() => {
		if (!hasChildGrids || !selectedChildRow) return {};
		const parentValue = selectedChildRow[idProperty];
		return Object.fromEntries(model.relationItems.map((childModel) => [childModel.name, [{
			field: childModel.joinColumn || idProperty,
			operator: "=",
			type: "number",
			value: Number(parentValue)
		}]]));
	}, [
		hasChildGrids,
		selectedChildRow,
		model.relationItems,
		idProperty
	]);
	const handleChildRowClick = useCallback((params, event, details) => {
		if (hasChildGrids) {
			setSelectedChildRow(params.row ?? null);
			props.onChildRowSelected?.(params.row ?? null);
		}
		onRowClick(params, event, details);
	}, [
		hasChildGrids,
		onRowClick,
		props.onChildRowSelected
	]);
	const getRowClassNameWithChildSelection = useCallback((params) => {
		const consumerClassName = props.getRowClassName ? props.getRowClassName(params) : "";
		if (hasChildGrids && selectedChildRow && params.row[idProperty] === selectedChildRow[idProperty]) return `${consumerClassName} child-grid-selected-row`.trim();
		return consumerClassName;
	}, [
		props.getRowClassName,
		hasChildGrids,
		selectedChildRow,
		idProperty
	]);
	const sortAndFilterMode = hasStaticData || localSortAndFilter ? constants.client : paginationMode;
	const filterModelFetchKey = useMemo(() => JSON.stringify(filterValidItems(filterModel.items)), [filterModel.items]);
	const filterModelForFetch = useMemo(() => localSortAndFilter ? EMPTY_FILTER_MODEL : filterModel, [
		localSortAndFilter,
		filterModelFetchKey,
		filterModel.logicOperator,
		filterModel.quickFilterValues,
		filterModel.quickFilterLogicOperator
	]);
	const paginationModelForFetch = localSortAndFilter ? LOCAL_MODE_PAGINATION_MODEL : paginationModel;
	const isReadOnly = model.readOnly === true || readOnly || isStaticDataWithoutBackendApi;
	const isDoubleClicked = model.allowDoubleClick === false;
	const dataRef = useRef(data);
	const fetchAbortControllerRef = useRef(null);
	useEffect(() => () => {
		fetchAbortControllerRef.current?.abort();
		fetchAbortControllerRef.current = null;
	}, []);
	const showAddIcon = model.showAddIcon === true;
	const { stateData, formatDate, getApiEndpoint, buildUrl, setPageTitle, systemDateTimeFormat } = useStateContext();
	const [isLoading, setIsLoading] = useState(false);
	const effectivePermissions = useMemo(() => ({
		...constants.permissions,
		...model.permissions,
		...permissions
	}), [model.permissions, permissions]);
	const emptyIsAnyOfOperatorFilters = EMPTY_IS_ANY_OF_OPERATOR_FILTERS;
	const userData = stateData.userData || {};
	const documentField = model.columns.find((ele) => ele.type === "fileUpload")?.field || "";
	const modelPermissions = getModelPermissions({
		userData,
		model,
		permissions,
		readOnly: isReadOnly
	});
	const { canAdd, canEdit, canDelete, canCopy } = modelPermissions;
	const { canOpen: canOpenRecord } = getRecordAccess({ permissions: modelPermissions });
	const { addUrlParamKey, searchParamKey, hideBreadcrumb = false, tableName, showHistory = true, hideBreadcrumbInGrid = false, breadcrumbColor, columnHeaderHeight = 70, disablePagination = false, showToolbar = true } = model;
	const gridTitle = model.gridTitle || model.title;
	const preferenceApi = getApiEndpoint("GridPreferenceManager");
	const preferenceKey = preferenceApi ? model.preferenceId || model.module?.preferenceId : null;
	const searchParams = new URLSearchParams(window.location.search);
	const [currentPreference, setCurrentPreference] = useState(() => hasRestoredListState ? listStateSnapshot.currentPreference ?? null : null);
	const [rowPanelId, setRowPanelId] = useState(null);
	const detailPanelExpandedRowIds = useMemo(() => new Set(rowPanelId !== null ? [rowPanelId] : []), [rowPanelId]);
	const enableRowDetailPanel = typeof model.getDetailPanelContent === "function";
	const canOpenFromCell = !isReadOnly && !disableCellRedirect && (enableRowDetailPanel || canOpenRecord);
	const [groupingModel, setGroupingModel] = useState(() => listStateSnapshot?.gridState?.rowGrouping?.model ?? (Array.isArray(props.rowGroupingField) ? props.rowGroupingField : []));
	const [prevRowGroupingField, setPrevRowGroupingField] = useState(props.rowGroupingField);
	if (prevRowGroupingField !== props.rowGroupingField) {
		setPrevRowGroupingField(props.rowGroupingField);
		setGroupingModel(Array.isArray(props.rowGroupingField) ? props.rowGroupingField : []);
	}
	const serverGroupField = isServerGrouping ? groupingModel[0] : void 0;
	const clientRowGroupingEnabled = !isServerGrouping && !disableRowGrouping;
	const gridRows = useMemo(() => {
		const records = data.records || [];
		if (!isServerGrouping) return records;
		if (!serverGroupField) return records.filter((row) => row.childrenCount === void 0);
		return records.filter((row) => row.childrenCount === void 0 || row[serverGroupField] != null).map((row) => row.childrenCount === void 0 ? row : {
			...row,
			[idProperty]: `__group__${row[serverGroupField]}`,
			__isGroupRow: true
		});
	}, [
		data.records,
		isServerGrouping,
		serverGroupField,
		idProperty
	]);
	const rowCount = data.recordCount;
	const defaultGridStateRef = useRef(null);
	useEffect(() => {
		if (defaultGridStateRef.current) return;
		const { columns, sorting: _sorting, filter: _filter, pagination: _pagination, rowGrouping: _rowGrouping, ...uncontrolledState } = apiRef.current.exportState();
		const dimensions = Object.fromEntries(apiRef.current.getAllColumns().map(({ field, width, minWidth, maxWidth, flex }) => [field, {
			width,
			minWidth,
			maxWidth,
			flex: flex ?? 0
		}]));
		defaultGridStateRef.current = {
			...uncontrolledState,
			aggregation: uncontrolledState.aggregation ?? { model: {} },
			columns: {
				...columns,
				dimensions
			},
			sorting: { sortModel: convertDefaultSort(defaultSort || model.defaultSort, constants, sortRegex) },
			filter: { filterModel: { ...initialFilterModel } },
			pagination: { paginationModel: {
				pageSize: defaultPageSize,
				page: 0
			} },
			rowGrouping: { model: Array.isArray(props.rowGroupingField) ? props.rowGroupingField : [] }
		};
		if (listStateSnapshot?.gridState) {
			const { sorting: _sorting, filter: _filter, pagination: _pagination, rowGrouping: _rowGrouping, ...layout } = listStateSnapshot.gridState;
			apiRef.current.restoreState(layout);
		}
	}, [apiRef, listStateSnapshot]);
	const onPreferenceChange = useCallback((preferenceName, gridState) => {
		if (gridState) {
			const defaults = defaultGridStateRef.current;
			const restoredState = {
				...defaults,
				...gridState,
				columns: {
					...defaults.columns,
					...gridState.columns,
					dimensions: {
						...defaults.columns.dimensions,
						...gridState.columns?.dimensions
					}
				}
			};
			setGroupingModel((previous) => areEqual(previous, restoredState.rowGrouping.model) ? previous : restoredState.rowGrouping.model);
			apiRef.current.restoreState(restoredState);
		}
		setCurrentPreference(preferenceName);
	}, [apiRef]);
	const { preferences, reloadPreferences } = useGridPreferences({
		url: preferenceApi,
		preferenceKey,
		onError: () => snackbar.showMessage(tTranslate("Failed to load preferences.", tOpts)),
		onInitialize: (loaded) => {
			if (hasRestoredListState || !loaded) {
				if (loaded) setCurrentPreference(loaded.find((pref) => pref.prefName === currentPreference)?.prefName ?? null);
				return;
			}
			const preference = loaded.find((pref) => pref.isDefault);
			if (!preference) return;
			try {
				if (!preference.prefValue) throw new Error("Missing grid state");
				onPreferenceChange(preference.prefName, parsePreferenceState(preference.prefValue));
			} catch {
				snackbar.showMessage(tTranslate(preference.prefValue ? "Failed to parse preference data." : "Failed to load preference.", tOpts));
			}
		}
	});
	const preferencesReady = !preferenceKey || preferences !== null;
	const onResetToDefault = useCallback(() => {
		listStateArmedRef.current = false;
		clearTimeout(listStateCommitTimerRef.current);
		apiRef.current.restoreState(defaultGridStateRef.current);
		setCurrentPreference(null);
		setPaginationModel({
			pageSize: defaultPageSize,
			page: 0
		});
		setSortModel(convertDefaultSort(defaultSort || model.defaultSort, constants, sortRegex));
		setFilterModel({ ...initialFilterModelRef.current });
		setGroupingModel(Array.isArray(props.rowGroupingField) ? props.rowGroupingField : []);
		const clearedSelection = {
			type: "include",
			ids: /* @__PURE__ */ new Set()
		};
		setRowSelectionModel(clearedSelection);
		onRowSelectionModelChangeProp?.(clearedSelection);
		if (!preserveListState) return;
		if (listStateIdRef.current) {
			clearListState(listStateIdRef.current);
			listStateIdRef.current = null;
		}
		stripListStateFromUrl();
		setTimeout(() => {
			listStateArmedRef.current = true;
		}, 0);
	}, [
		apiRef,
		preserveListState,
		defaultSort,
		model.defaultSort,
		props.rowGroupingField,
		onRowSelectionModelChangeProp
	]);
	const columnGroupingModel = useMemo(() => {
		if (!model.columnGroupingModel) return [];
		return model.columnGroupingModel.map((group) => ({
			...group,
			headerName: group.headerName ? tTranslate(group.headerName, tOpts) : group.headerName
		}));
	}, [
		model.columnGroupingModel,
		tOpts,
		translate,
		tTranslate
	]);
	const baseDataFromParams = searchParams.has("baseData") && searchParams.get("baseData");
	const baseSaveData = useMemo(() => {
		if (baseDataFromParams) try {
			const parsedData = JSON.parse(baseDataFromParams);
			if (typeof parsedData === constants.object && parsedData !== null) return parsedData;
		} catch (error) {
			console.error("Failed to parse baseData from URL:", error);
		}
		return {};
	}, [baseDataFromParams]);
	const baseColumnList = useMemo(() => {
		const list = columns || model.gridColumns || model.columns || [];
		return dynamicColumns ? [...dynamicColumns, ...list] : list;
	}, [
		columns,
		model.gridColumns,
		model.columns,
		dynamicColumns
	]);
	const remoteLookupFilterOperators = useMemo(() => getGridSingleSelectOperators().map((op) => ({
		...op,
		InputComponent: ({ item, applyValue }) => {
			const column = baseColumnList.find((c) => c.field === item.field) ?? {};
			const isAnyOf = item.operator === "isAnyOf";
			return /* @__PURE__ */ jsx(RemoteSelectField, {
				column,
				model,
				lookups: {},
				filterMode: true,
				multiSelect: isAnyOf,
				filterValue: item.value ?? (isAnyOf ? [] : ""),
				onFilterChange: (val) => applyValue({
					...item,
					value: val
				})
			});
		}
	})), [baseColumnList, model]);
	const currencySymbol = userData?.userData?.CurrencySymbol;
	const gridColumnTypes = useMemo(() => ({
		"radio": {
			"type": "singleSelect",
			"valueOptions": "lookup"
		},
		"date": {
			"valueFormatter": (value) => formatDate({
				value,
				useSystemFormat: true,
				showOnlyDate: false,
				state: stateData.dateTime
			}),
			"filterOperators": localizedDateFormat({ columnType: "date" })
		},
		"dateTime": {
			"valueFormatter": (value) => formatDate({
				value,
				useSystemFormat: false,
				showOnlyDate: false,
				state: stateData.dateTime
			}),
			"filterOperators": localizedDateFormat({ columnType: "dateTime" })
		},
		"number": {
			align: "right",
			valueFormatter: groupThousands
		},
		"decimal": {
			type: "number",
			align: "right",
			valueFormatter: groupThousands
		},
		"boolean": {
			align: "center",
			headerAlign: "center",
			renderCell: booleanIconRenderer
		},
		"select": {
			"type": "singleSelect",
			"valueOptions": "lookup"
		},
		"lookup": {
			"type": "singleSelect",
			"valueOptions": "lookup"
		},
		"selection": { type: "selection" },
		"percentage": {
			type: "number",
			align: "right",
			filterOperators: [...getGridNumericOperators()].filter((op) => !["!="].includes(op.value)),
			"valueFormatter": (value) => {
				if (value == null) return "";
				const numericValue = Number(value);
				return !isNaN(numericValue) ? `${numericValue.toFixed(1)}%` : "";
			}
		},
		"currency": {
			type: "number",
			align: "right",
			filterOperators: [...getGridNumericOperators()].filter((op) => !["!="].includes(op.value)),
			"valueFormatter": (value) => {
				if (value == null) return "";
				const symbol = currencySymbol || "";
				const amount = groupThousands(value);
				return symbol ? `${symbol}${amount}` : amount;
			}
		},
		"remoteSelect": {
			"type": "singleSelect",
			filterOperators: remoteLookupFilterOperators
		}
	}), [
		stateData.dateTime,
		currencySymbol,
		remoteLookupFilterOperators,
		formatDate
	]);
	dataRef.current = data;
	useEffect(() => {
		if (typeof onDataLoaded === "function") onDataLoaded(data);
	}, [data, onDataLoaded]);
	if (hasStaticData !== prevHasStaticData || normalizedStaticData !== prevNormalizedStaticData) {
		setPrevHasStaticData(hasStaticData);
		setPrevNormalizedStaticData(normalizedStaticData);
		if (hasStaticData) setData(normalizedStaticData);
		else setData((prevData) => ({
			...prevData,
			records: [],
			recordCount: 0,
			lookups: {}
		}));
	}
	if (prevCustomFilters !== customFilters) {
		setPrevCustomFilters(customFilters);
		if (customFilters && Object.keys(customFilters).length) {
			if (customFilters.clear) setFilterModel({
				items: [],
				logicOperator: "and",
				quickFilterValues: [],
				quickFilterLogicOperator: "and"
			});
			else setFilterModel({
				items: Object.entries(customFilters).reduce((acc, [key, value]) => {
					if (key === constants.startDate || key === constants.endDate) acc.push(value);
					else if (key in customFilters) acc.push({
						field: key,
						value,
						operator: "equals",
						type: "string"
					});
					return acc;
				}, []),
				logicOperator: "and",
				quickFilterValues: [],
				quickFilterLogicOperator: "and"
			});
		}
	}
	const lookupOptions = useCallback(({ field, lookupMap: lookupMapParam }) => {
		const lookupData = dataRef.current.lookups || {};
		const map = lookupMapParam || {};
		return map[field]?.customLookup || lookupData[map[field]?.lookup] || [];
	}, []);
	const createAction = useCallback(({ key, title, icon, color = "primary", disabled, otherProps }) => ({
		key,
		icon: /* @__PURE__ */ jsx(Tooltip, {
			label: tTranslate(title, tOpts),
			children: /* @__PURE__ */ jsx("span", { children: iconMapper[icon] || icon || tTranslate(title, tOpts) })
		}),
		"data-action": key,
		label: tTranslate(title, tOpts),
		color,
		disabled,
		...otherProps
	}), [
		translate,
		tOpts,
		tTranslate
	]);
	const { customActions = EMPTY_ACTIONS } = model;
	const actionConfig = useMemo(() => {
		const actions = [];
		if (!forAssignment && !isReadOnly) actions.push({
			key: actionTypes.Edit,
			title: "Edit",
			icon: "edit",
			show: !!canEdit,
			disabled: (row) => row.canEdit === false
		}, {
			key: actionTypes.Copy,
			title: "Copy",
			icon: "copy",
			show: canCopy
		}, {
			key: actionTypes.Delete,
			title: "Delete",
			icon: "delete",
			color: "error",
			show: !!canDelete
		}, {
			key: actionTypes.History,
			title: "History",
			icon: "history",
			show: !!showHistory
		}, ...customActions);
		actions.push({
			key: actionTypes.Download,
			title: "Download document",
			icon: "download",
			show: documentField.length > 0
		});
		return actions.filter(({ show }) => show !== false);
	}, [
		forAssignment,
		isReadOnly,
		canEdit,
		canDelete,
		showHistory,
		canCopy,
		documentField.length,
		customActions
	]);
	const gridActionConfig = useMemo(() => actionsMode === "form" ? actionConfig.filter(({ key }) => key !== actionTypes.Copy && key !== actionTypes.Delete && key !== actionTypes.Edit) : actionConfig, [actionConfig, actionsMode]);
	const getActions = useCallback(({ row }) => gridActionConfig.map(({ key, title, icon, color, disabled, action, ...otherProps }) => createAction({
		key,
		title: title || action,
		icon,
		color,
		disabled: disabled?.(row),
		otherProps
	})), [gridActionConfig, createAction]);
	const lookupKeys = useMemo(() => {
		const lookups = data?.lookups || {};
		return Object.keys(lookups).sort().join(",");
	}, [data?.lookups]);
	const { stableGridColumns, pinnedColumns, lookupMap } = useMemo(() => {
		const columnList = dynamicColumns ? [...dynamicColumns, ...columns || model.gridColumns || model.columns || []] : columns || model.gridColumns || model.columns || [];
		const pinnedColumns = {
			left: ["__check__"],
			right: []
		};
		const finalColumns = [];
		const lookupMap = {};
		const updatedColumnType = {
			...gridColumnTypes,
			...model.gridColumnTypes
		};
		const groupingSet = new Set(groupingModel);
		for (const column of columnList) {
			if (column.gridLabel === null || parent && column.lookup === parent || column.type === constants.oneToMany && column.countInList === false) continue;
			const overrides = {};
			if (column.type === constants.oneToMany) {
				overrides.type = "number";
				overrides.field = column.field.replace(/s$/, "Count");
			}
			if (updatedColumnType[overrides.type ?? column.type]) Object.assign(overrides, updatedColumnType[overrides.type ?? column.type]);
			if (column.valueFormatter) overrides.valueFormatter = column.valueFormatter;
			if (column.filterOperators) overrides.filterOperators = column.filterOperators;
			else if (!overrides.filterOperators && (overrides.type ?? column.type ?? "string") === "string") overrides.filterOperators = resolveFilterOperators({
				overrides,
				column
			});
			if (column.allowEmpty === false) overrides.filterOperators = resolveFilterOperators({
				overrides,
				column
			}).filter((op) => !NO_VALUE_OPERATORS.includes(op.value));
			if (column.precision === 0 && NUMERIC_COLUMN_TYPES.includes(overrides.type ?? column.type)) overrides.filterOperators = withIntegerFilterValues(resolveFilterOperators({
				overrides,
				column
			}));
			if (overrides.valueOptions === constants.lookup) overrides.valueOptions = (params) => lookupOptions({
				...params,
				lookupMap
			});
			if (column.renderCell) overrides.renderCell = column.renderCell;
			const opensRecordForm = column.field === model.linkColumn && !column.linkTo;
			if (column.linkTo || column.link && (!opensRecordForm || canOpenFromCell)) overrides.cellClassName = "df-grid-link";
			if (column.hyperlinkURL && !column.renderCell) {
				const { hyperlinkURL, hyperlinkIndex } = column;
				overrides.renderCell = (params) => {
					const { value, formattedValue, row } = params;
					if (value === null || value === void 0 || value === "") return value;
					const urlValue = hyperlinkIndex ? row[hyperlinkIndex] : value;
					const hyperlink = hyperlinkURL.replace("{0}", encodeURIComponent(String(urlValue)));
					return /* @__PURE__ */ jsx("a", {
						href: hyperlink,
						rel: "noopener noreferrer",
						target: "_blank",
						children: formattedValue ?? value
					});
				};
			}
			if (clientRowGroupingEnabled) overrides.groupable = column.groupable ?? false;
			const finalField = overrides.field ?? column.field;
			overrides.filterable = column.filterable === false ? false : !groupingSet.has(finalField);
			const headerName = tTranslate((typeof column.gridLabel === "function" ? column.gridLabel({
				column,
				t: tTranslate,
				tOpts
			}) : column.gridLabel) || column.label, tOpts);
			finalColumns.push({
				...column,
				...overrides,
				headerName,
				description: headerName
			});
			if (column.pinned) pinnedColumns[column.pinned === constants.right ? constants.right : constants.left].push(column.field);
			lookupMap[column.field] = column;
		}
		let auditColumns = model.standard;
		if (auditColumns === true) auditColumns = {
			addCreatedOnColumn: true,
			addCreatedByColumn: true,
			addModifiedOnColumn: true,
			addModifiedByColumn: true
		};
		if (auditColumns && typeof auditColumns === constants.object) auditColumnMappings.forEach(({ key, field, type, header }) => {
			if (auditColumns[key] === true) {
				const column = {
					field,
					type,
					headerName: tTranslate(header, tOpts),
					width: 200
				};
				if (updatedColumnType && updatedColumnType[column.type]) Object.assign(column, updatedColumnType[column.type]);
				if (type === constants.dateTime) {
					column.filterOperators = localizedDateFormat({ columnType: "dateTime" });
					column.valueFormatter = gridColumnTypes.dateTime.valueFormatter;
					column.localize = model.isAuditColumnLocalized ?? true;
				}
				finalColumns.push(column);
			}
		});
		if (gridActionConfig.length) {
			finalColumns.push({
				field: "actions",
				type: "actions",
				width: Math.max(constants.minActionWidth, (model.actionWidth ?? constants.defaultActionWidth) * gridActionConfig.length),
				minWidth: constants.minActionWidth,
				hidable: false,
				alwaysPinned: true,
				align: "center",
				headerAlign: "center",
				getActions,
				headerName: tTranslate("Actions", tOpts)
			});
			pinnedColumns.right.push("actions");
		}
		if (enableRowDetailPanel && model.detailPanelTogglePosition === constants.right) pinnedColumns.right.push("__detail_panel_toggle__");
		return {
			stableGridColumns: finalColumns,
			pinnedColumns,
			lookupMap
		};
	}, [
		columns,
		model,
		parent,
		dynamicColumns,
		translate,
		groupingModel,
		enableRowDetailPanel,
		gridActionConfig.length,
		clientRowGroupingEnabled,
		canOpenFromCell,
		getActions,
		gridColumnTypes,
		lookupOptions,
		tOpts,
		tTranslate
	]);
	const gridColumns = useMemo(() => stableGridColumns.map((col) => ({ ...col })), [stableGridColumns, lookupKeys]);
	const groupingColDef = useMemo(() => {
		if (!serverGroupField) return void 0;
		return { headerName: gridColumns.find((col) => col.field === serverGroupField)?.headerName || serverGroupField };
	}, [serverGroupField, gridColumns]);
	const [fetchColumns, setFetchColumns] = useState([]);
	const nextFetchColumns = useMemo(() => stableGridColumns.map(({ field, type, lookup, localize, dependsOn, dataIndex, isKeywordField, groupable, multiplier }) => ({
		field,
		type,
		lookup,
		localize,
		dependsOn,
		dataIndex,
		isKeywordField,
		groupable,
		multiplier
	})), [stableGridColumns]);
	if (fetchColumns.length !== nextFetchColumns.length || !nextFetchColumns.every((col, i) => areEqual(fetchColumns[i], col))) setFetchColumns(nextFetchColumns);
	const activeGroupingFields = useMemo(() => clientRowGroupingEnabled || serverGroupField ? groupingModel.filter((field) => fetchColumns.some((col) => col.field === field)) : [], [
		clientRowGroupingEnabled,
		serverGroupField,
		groupingModel,
		fetchColumns
	]);
	const effectiveSortModel = useMemo(() => {
		if (!activeGroupingFields.length) return sortModel;
		const groupSorts = activeGroupingFields.map((field) => {
			const existing = sortModel.find((sort) => sort.field === field);
			if (existing) return existing;
			const column = fetchColumns.find((col) => col.field === field) || {};
			return {
				field,
				sort: "desc",
				filterField: resolveRequestField(field, column, isElasticScreen)
			};
		});
		const groupingFields = new Set(activeGroupingFields);
		const remainingSorts = sortModel.filter((sort) => !groupingFields.has(sort.field));
		return [...groupSorts, ...remainingSorts];
	}, [
		activeGroupingFields,
		sortModel,
		fetchColumns,
		isElasticScreen
	]);
	const sortModelForFetch = localSortAndFilter ? EMPTY_SORT_MODEL : effectiveSortModel;
	const hasInitializedRef = useRef(false);
	useEffect(() => {
		if (hasInitializedRef.current || hasRestoredListState) return;
		const toolbarFilterColumns = gridColumns?.filter((col) => col.toolbarFilter?.defaultFilterValue !== void 0) || [];
		if (toolbarFilterColumns.length === 0) return;
		if (filterModel.items.some((item) => toolbarFilterColumns.some((col) => col.field === item.field))) {
			hasInitializedRef.current = true;
			return;
		}
		const toolbarFilters = toolbarFilterColumns.flatMap((col) => {
			const operator = getDefaultOperator(col.type, col.toolbarFilter?.defaultOperator);
			const normalizedValue = utils.normalizeFilterValue({
				operator,
				value: col.toolbarFilter.defaultFilterValue
			});
			if (Array.isArray(normalizedValue) && normalizedValue.length === 0) return [];
			return [{
				field: col.field,
				operator,
				value: normalizedValue,
				type: col.type
			}];
		});
		if (toolbarFilters.length > 0) setFilterModel((prev) => ({
			...prev,
			items: [...prev.items, ...toolbarFilters]
		}));
		hasInitializedRef.current = true;
	}, [
		gridColumns,
		filterModel.items,
		hasRestoredListState
	]);
	useChangedDeps("fetchData", {
		hasStaticData,
		preferencesReady,
		paginationModelForFetch,
		buildUrl,
		model,
		backendApi,
		filterModelForFetch,
		baseFilters,
		id,
		assigned,
		available,
		selected,
		extraParams: requestExtraParams,
		sortModelForFetch,
		fetchColumns,
		parentFilters,
		additionalFilters,
		refreshKey
	}, model.debug);
	const fetchData = useCallback(async ({ action = "list", extraParams = {}, isPivotExport = false, contentType, columns, exportKey, captureExport } = {}) => {
		if (hasStaticData || !backendApi || !preferencesReady) return;
		const { pageSize, page } = paginationModelForFetch;
		const isExportRequest = Boolean(contentType);
		const baseUrl = buildUrl(isPivotExport && model.pivotApi ? model.pivotApi : backendApi);
		const filters = {
			...filterModelForFetch,
			items: filterValidItems(filterModelForFetch.items)
		};
		const joinFilterItems = [];
		if (model.joinColumn && id) joinFilterItems.push({
			field: model.joinColumn,
			operator: "is",
			type: "number",
			value: Number(id)
		});
		if (Array.isArray(parentFilters)) joinFilterItems.push(...parentFilters);
		const mergedBaseFilters = Array.isArray(baseFilters) ? [...baseFilters] : [];
		const joinParams = {};
		if (model.joinColumnAsParam) joinFilterItems.forEach(({ field, value }) => {
			joinParams[field] = value;
		});
		else mergedBaseFilters.push(...joinFilterItems);
		if (additionalFilters) filters.items = [...filters.items || [], ...additionalFilters];
		const mergedExtraParams = {
			...model.relationsParam,
			...extraParams,
			...requestExtraParams,
			...joinParams
		};
		if (assigned || available) {
			const selectedValue = Array.isArray(selected) ? selected.join(",") : selected || "";
			mergedExtraParams[assigned ? "include" : "exclude"] = selectedValue || "0";
		}
		if (isPivotExport) {
			if (model.exportTemplate) mergedExtraParams.template = model.exportTemplate;
			if (model.configFileName) mergedExtraParams.configFileName = model.configFileName;
		}
		if (serverGroupField) {
			mergedExtraParams.rowGroupField = serverGroupField;
			if (groupAggregations && Object.keys(groupAggregations).length) mergedExtraParams.rowGroupAggregations = groupAggregations;
		}
		if (!(!filters.items.length || filters.items.every((item) => "value" in item && item.value !== void 0))) return;
		let signal = null;
		let controller = null;
		if (!isExportRequest) {
			if (fetchAbortControllerRef.current) fetchAbortControllerRef.current.abort();
			controller = new AbortController();
			fetchAbortControllerRef.current = controller;
			signal = controller.signal;
		}
		const listParams = {
			action,
			page: isExportRequest ? exportPage : page,
			pageSize: isExportRequest ? exportPageSize : pageSize,
			sortModel: sortModelForFetch,
			filterModel: filters,
			gridColumns: fetchColumns,
			model,
			baseFilters: mergedBaseFilters,
			api: baseUrl,
			extraParams: mergedExtraParams
		};
		if (typeof onListParamsChangeRef.current === "function") onListParamsChangeRef.current(listParams);
		apiRef.current.listParams = listParams;
		if (!isExportRequest) setIsLoading(true);
		try {
			let listParameters = {
				...listParams,
				contentType,
				columns,
				signal
			};
			if (typeof model.beforeList === "function") listParameters = await model.beforeList({
				...listParameters,
				t: tTranslate,
				tOpts,
				exportKey
			}) || listParameters;
			const result = await getList({
				...listParameters,
				captureExport
			});
			if (!isExportRequest && result !== void 0 && fetchAbortControllerRef.current === controller) {
				if (result?.aborted) return;
				setData(result);
			}
		} catch (error) {
			if (error?.aborted || error?.name === "AbortError" || controller?.signal?.aborted) return;
			const limitCode = SERVER_LIMIT_CODES[error?.code];
			if (limitCode) {
				snackbarRef.current.showMessage(resolveLimitMessage(limitCode, error.limit, translate), null, "warning");
				return;
			}
			snackbarRef.current.showErrorCode(ERROR_CODES.DATA_LOAD_FAILED, tTranslate(error?.message, tOpts));
			if (!isExportRequest) setData((prevData) => ({
				...prevData,
				records: [],
				recordCount: 0
			}));
		} finally {
			if (!isExportRequest && fetchAbortControllerRef.current === controller) setIsLoading(false);
		}
	}, [
		hasStaticData,
		preferencesReady,
		paginationModelForFetch,
		buildUrl,
		model,
		backendApi,
		filterModelForFetch,
		baseFilters,
		id,
		assigned,
		available,
		selected,
		requestExtraParams,
		sortModelForFetch,
		fetchColumns,
		parentFilters,
		additionalFilters,
		tTranslate,
		tOpts,
		translate,
		apiRef,
		serverGroupField,
		groupAggregations
	]);
	const openForm = useCallback(async ({ id, record = {}, mode }) => {
		if (setActiveRecord) {
			if (isStaticDataWithoutBackendApi) {
				snackbar.showErrorCode(ERROR_CODES.API_UNDEFINED);
				return;
			}
			try {
				const baseUrl = buildUrl(backendApi);
				setActiveRecord(await getRecord({
					id,
					api: baseUrl,
					model,
					parentFilters,
					where
				}));
			} catch (error) {
				snackbar.showErrorCode(ERROR_CODES.LOAD_FAILED, tTranslate(error?.message, tOpts));
			}
			return;
		}
		let path = pathname;
		if (!path.endsWith("/")) path += "/";
		if (relationName) path += `${encodeURIComponent(String(relationName))}/`;
		if (mode === "copy") path += "0-" + id;
		else path += id;
		if (addUrlParamKey || preserveListState) {
			const currentParams = currentSearchParams();
			if (addUrlParamKey) currentParams.set(addUrlParamKey, record[addUrlParamKey]);
			if (preserveListState && listStateIdRef.current) currentParams.set("ls", listStateIdRef.current);
			else if (preserveListState) currentParams.delete("ls");
			if (addUrlParamKey || currentParams.has("ls")) path += `?${currentParams.toString()}`;
		}
		navigate(path);
	}, [
		setActiveRecord,
		isStaticDataWithoutBackendApi,
		backendApi,
		model,
		parentFilters,
		where,
		pathname,
		relationName,
		addUrlParamKey,
		preserveListState,
		navigate,
		getRecord,
		buildUrl,
		snackbar,
		tTranslate,
		tOpts
	]);
	const handleDownload = useCallback(({ documentLink }) => {
		if (!documentLink) return;
		window.open(documentLink, "_blank", "noopener,noreferrer");
	}, []);
	const onCellClickHandler = useCallback(async (cellParams, event, details) => {
		let action = !disableCellRedirect && cellParams.field === model.linkColumn ? actionTypes.Edit : null;
		if (!action && cellParams.field === constants.actions) {
			action = details?.action;
			if (!action) {
				const el = event.target.closest("button");
				if (el) action = el.dataset.action;
			}
		}
		const { row: record } = cellParams;
		if (!isReadOnly) {
			if (onCellClick) {
				if (typeof await onCellClick({
					cellParams,
					event,
					details
				}) !== constants.boolean) return;
			}
			const columnConfig = lookupMap[cellParams.field] || {};
			if (columnConfig.linkTo) {
				navigate({ pathname: template_default.replaceTags(columnConfig.linkTo, record) });
				return;
			}
			switch (action) {
				case actionTypes.Edit:
					if (model.getDetailPanelContent) {
						const rowId = record[idProperty];
						setRowPanelId((prevId) => prevId === rowId ? null : rowId);
						return;
					}
					if (!canOpenRecord) return;
					return openForm({
						id: record[idProperty],
						record
					});
				case actionTypes.Copy:
					if (!canCopy) return;
					return openForm({
						id: record[idProperty],
						mode: "copy"
					});
				case actionTypes.Delete:
					if (!canDelete) return;
					setIsDeleting(true);
					setRecord({
						name: record[model.linkColumn],
						id: record[idProperty]
					});
					break;
				case actionTypes.History: return navigate(`${getApiEndpoint("history")}?tableName=${tableName}&id=${record[idProperty]}&breadCrumb=${searchParamKey ? new URLSearchParams(window.location.search).get(searchParamKey) : gridTitle}`);
				default: {
					const foundCustomAction = customActions.find((ca) => ca.action === action && typeof ca.onClick === constants.function);
					if (foundCustomAction) {
						foundCustomAction.onClick({
							row: record,
							navigate
						});
						return;
					}
					break;
				}
			}
		}
		if (action === actionTypes.Download) handleDownload({ documentLink: record[documentField] });
		const { row } = cellParams;
		const columnConfig = lookupMap[cellParams.field] || {};
		if (!columnConfig.linkTo) return;
		const historyObject = { pathname: template_default.replaceTags(columnConfig.linkTo, row) };
		if (model.addRecordToState) historyObject.state = row;
		navigate(historyObject);
	}, [
		disableCellRedirect,
		isReadOnly,
		canOpenRecord,
		canCopy,
		canDelete,
		onCellClick,
		lookupMap,
		model,
		idProperty,
		documentField,
		navigate,
		customActions,
		tableName,
		searchParamKey,
		gridTitle,
		getApiEndpoint,
		handleDownload,
		openForm
	]);
	const handleDelete = useCallback(async () => {
		if (!canDelete) return;
		if (isStaticDataWithoutBackendApi) {
			snackbar.showErrorCode(ERROR_CODES.API_UNDEFINED);
			return;
		}
		const baseUrl = buildUrl(backendApi);
		try {
			await deleteRecord({
				id: record.id,
				api: baseUrl,
				model
			});
			snackbar.showMessage(tTranslate("Record Deleted Successfully.", tOpts));
			fetchData();
		} catch (error) {
			snackbar.showErrorCode(ERROR_CODES.DELETE_FAILED, tTranslate(error?.message, tOpts));
		} finally {
			setIsDeleting(false);
		}
	}, [
		canDelete,
		isStaticDataWithoutBackendApi,
		backendApi,
		record?.id,
		snackbar,
		model,
		fetchData,
		tTranslate,
		tOpts,
		buildUrl
	]);
	const clearError = useCallback(() => {
		setErrorMessage(null);
		setIsDeleting(false);
	}, []);
	const processRowUpdate = useCallback((updatedRow) => {
		if (typeof processRowUpdateProp === "function") {
			const pending = processRowUpdateProp(updatedRow, data);
			if (pending?.then) return pending.then(() => updatedRow);
		}
		return updatedRow;
	}, [processRowUpdateProp, data]);
	const onCellDoubleClick = useCallback((event) => {
		const { row: record } = event;
		if (typeof onCellDoubleClickOverride === constants.function) {
			onCellDoubleClickOverride(event);
			return;
		}
		if (!isReadOnly && !isDoubleClicked && !disableCellRedirect && canOpenRecord) openForm({
			id: record[idProperty],
			record
		});
		if (isReadOnly && model.rowRedirectLink) {
			const historyObject = { pathname: template_default.replaceTags(model.rowRedirectLink, record) };
			if (model.addRecordToState) historyObject.state = record;
			navigate(historyObject);
		}
		if (typeof onRowDoubleClick === constants.function) onRowDoubleClick(event);
	}, [
		onCellDoubleClickOverride,
		isReadOnly,
		isDoubleClicked,
		disableCellRedirect,
		canOpenRecord,
		openForm,
		idProperty,
		model.rowRedirectLink,
		model.addRecordToState,
		navigate,
		onRowDoubleClick
	]);
	const handleAddRecords = useCallback(async () => {
		if (!canAdd) return;
		if (rowSelectionModel.ids.size < 1) {
			snackbar.showErrorCode(ERROR_CODES.SELECT_AT_LEAST_ONE);
			return;
		}
		const selectedIds = Array.from(rowSelectionModel.ids);
		const recordMap = new Map((data.records || []).map((record) => [record[idProperty], record]));
		let selectedRecords = selectedIds.map((id) => ({
			...baseSaveData,
			...recordMap.get(id)
		}));
		if (Array.isArray(model.selectionUpdateKeys) && model.selectionUpdateKeys.length) selectedRecords = selectedRecords.map((item) => Object.fromEntries(model.selectionUpdateKeys.map((key) => [key, item[key]])));
		const apiEndpoint = selectionApi || backendApi;
		if (!apiEndpoint) {
			snackbar.showErrorCode(ERROR_CODES.API_UNDEFINED);
			return;
		}
		const baseUrl = buildUrl(apiEndpoint);
		setIsLoading(true);
		try {
			const result = await saveRecord({
				id: 0,
				api: `${baseUrl}/updateMany`,
				values: { items: selectedRecords },
				model
			});
			if (result) {
				fetchData();
				const message = result.info ? result.info : tTranslate("Record Added Successfully.", tOpts);
				snackbar.showMessage(message);
			}
		} catch (err) {
			snackbar.showErrorCode(ERROR_CODES.SAVE_FAILED, err?.message);
		} finally {
			setIsLoading(false);
			setRowSelectionModel({
				type: "include",
				ids: /* @__PURE__ */ new Set()
			});
			setShowAddConfirmation(false);
		}
	}, [
		canAdd,
		rowSelectionModel.ids,
		snackbar,
		data.records,
		idProperty,
		baseSaveData,
		selectionApi,
		backendApi,
		model,
		fetchData,
		tTranslate,
		tOpts,
		buildUrl
	]);
	const onAdd = useCallback(() => {
		if (!canAdd) return;
		if (selectionApi.length > 0) {
			if (rowSelectionModel.ids.size > 0) {
				setShowAddConfirmation(true);
				return;
			}
			snackbar.showErrorCode(ERROR_CODES.SELECT_AT_LEAST_ONE);
			return;
		}
		if (typeof onAddOverride === constants.function) onAddOverride();
		else openForm({ id: 0 });
	}, [
		canAdd,
		selectionApi,
		snackbar,
		onAddOverride,
		openForm,
		rowSelectionModel.ids.size
	]);
	const clearFilters = useCallback(() => {
		if (!filterModel?.items?.length) return;
		setFilterModel({ ...constants.gridFilterModel });
	}, [filterModel]);
	const handleRowSelectionModelChange = useCallback((selectionModel) => {
		setRowSelectionModel(selectionModel);
		onRowSelectionModelChangeProp?.(selectionModel);
	}, [onRowSelectionModelChangeProp]);
	const updateAssignment = useCallback(({ unassign, assign }) => {
		const assignedValues = Array.isArray(selected) ? selected : selected ? selected.split(",") : [];
		const ids = new Set(assignedValues.map(String));
		(unassign || []).forEach((id) => ids.delete(String(id)));
		(assign || []).forEach((id) => ids.add(String(id)));
		const finalValues = [...ids];
		if (finalValues.join(",") === assignedValues.map(String).join(",")) return;
		onAssignChange(typeof selected === constants.string ? finalValues.join(",") : finalValues);
	}, [selected, onAssignChange]);
	const onAssign = useCallback(() => {
		updateAssignment({ assign: Array.from(rowSelectionModel.ids) });
	}, [updateAssignment, rowSelectionModel.ids]);
	const onUnassign = useCallback(() => {
		updateAssignment({ unassign: Array.from(rowSelectionModel.ids) });
	}, [updateAssignment, rowSelectionModel.ids]);
	const selectAll = useCallback(() => {
		const records = data.records || [];
		if (rowSelectionModel.ids.size === records.length) setRowSelectionModel({
			type: "include",
			ids: /* @__PURE__ */ new Set()
		});
		else {
			const allIds = records.map((record) => record[idProperty]);
			setRowSelectionModel({
				type: "include",
				ids: new Set(allIds)
			});
		}
	}, [
		rowSelectionModel,
		data.records,
		idProperty
	]);
	const getGridRowId = useCallback((row) => row[idProperty], [idProperty]);
	const handlePaginationModelChange = useCallback((nextModel) => {
		const listLimit = data?.listSizeLimit;
		const start = nextModel.page * nextModel.pageSize;
		if (listLimit && start > 0 && start + nextModel.pageSize > listLimit) {
			snackbar.showMessage(resolveLimitMessage(ERROR_CODES.LIST_LIMIT_EXCEEDED, listLimit, translate), null, "warning");
			return;
		}
		setPaginationModel(nextModel);
	}, [
		data?.listSizeLimit,
		snackbar,
		translate
	]);
	const handleExport = useCallback((e, captureExport) => {
		const contentType = e.currentTarget?.dataset?.contentType || e.target?.dataset?.contentType;
		const isPivotExport = (e.currentTarget?.dataset?.isPivotExport || e.target?.dataset?.isPivotExport) === "true";
		const exportLimit = data?.maxRecordsLengthForExport ?? model.maxExportRecords ?? recordCounts;
		if (!captureExport && data?.recordCount > exportLimit) {
			snackbar.showMessage(resolveLimitMessage(ERROR_CODES.EXPORT_LIMIT_EXCEEDED, exportLimit, translate), null, "warning");
			return;
		}
		const { orderedFields, columnVisibilityModel, lookup } = apiRef.current.state.columns;
		const hiddenColumns = Object.keys(columnVisibilityModel).filter((key) => columnVisibilityModel[key] === false);
		const nonExportColumns = new Set(gridColumns.flatMap((col) => col.exportable === false ? [col.field] : []));
		const hiddenColumnSet = new Set(hiddenColumns);
		const visibleColumns = orderedFields.filter((field) => !nonExportColumns.has(field) && !hiddenColumnSet.has(field) && field !== "__check__" && field !== "actions" && !gridGroupByColumnName.includes(field));
		if (visibleColumns.length === 0) {
			snackbar.showMessage(tTranslate("You cannot export while all columns are hidden... please show at least 1 column before exporting", tOpts));
			return;
		}
		const columns = {};
		const gridColsLookup = Object.fromEntries(gridColumns.map((c) => [c.field, c]));
		visibleColumns.forEach((field) => {
			const col = lookup[field];
			const gridCol = gridColsLookup[field];
			columns[field] = {
				field,
				width: col.width,
				headerName: gridCol?.headerName || col.headerName || col.field,
				type: col.type,
				isParsable: col.isParsable,
				lookup: col.lookup,
				hyperlinkURL: gridCol?.hyperlinkURL ?? col.hyperlinkURL,
				hyperlinkIndex: gridCol?.hyperlinkIndex ?? col.hyperlinkIndex,
				localize: col.localize,
				exportIndex: col.exportIndex,
				multiplier: gridCol?.multiplier ?? col.multiplier
			};
		});
		fetchData({
			action: "export",
			captureExport,
			isPivotExport,
			exportKey: e.currentTarget?.dataset?.exportKey || e.target?.dataset?.exportKey,
			contentType,
			columns
		});
	}, [
		data?.recordCount,
		data?.maxRecordsLengthForExport,
		model.maxExportRecords,
		translate,
		apiRef,
		gridColumns,
		snackbar,
		fetchData,
		tTranslate,
		tOpts
	]);
	const handleLocalExport = useCallback((event) => {
		const api = apiRef.current;
		const columns = api.getVisibleColumns().filter((col) => col.exportable !== false && col.type !== constants.actions && col.type !== "selection" && !gridGroupByColumnName.includes(col.field));
		if (columns.length === 0) {
			snackbar.showMessage(tTranslate("You cannot export while all columns are hidden... please show at least 1 column before exporting", tOpts));
			return;
		}
		const rows = api.getSortedRowIds().map((rowId) => api.getRow(rowId));
		const name = String(tTranslate(title || gridTitle || "export", tOpts)).replace(/[\\/:*?"<>|]/g, "_");
		if (event?.currentTarget?.dataset?.exportKey === "excelExport") {
			downloadBytes(`${name}.xlsx`, buildXlsx({
				columns,
				rows,
				apiRef
			}), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
			return;
		}
		downloadText(`${name}.csv`, buildCsv({
			columns,
			rows,
			apiRef
		}));
	}, [
		apiRef,
		snackbar,
		tTranslate,
		tOpts,
		title,
		gridTitle
	]);
	const hasLocalRows = hasStaticData || localSortAndFilter;
	const dateFormats = useMemo(() => ({
		date: systemDateTimeFormat?.(true, false, stateData.dateTime),
		dateTime: systemDateTimeFormat?.(false, false, stateData.dateTime)
	}), [systemDateTimeFormat, stateData.dateTime]);
	useEffect(() => {
		fetchData();
	}, [fetchData, refreshKey]);
	const listStateArmedRef = useRef(false);
	const listStateCommitTimerRef = useRef(null);
	useEffect(() => {
		if (!preserveListState || !preferencesReady) return void 0;
		const timer = setTimeout(() => {
			listStateArmedRef.current = true;
		}, 0);
		return () => clearTimeout(timer);
	}, [preserveListState, preferencesReady]);
	const commitListState = useCallback(() => {
		if (!preserveListState || !listStateArmedRef.current || !apiRef.current) return;
		const id = listStateIdRef.current ?? (listStateIdRef.current = generateId());
		writeListState(id, {
			gridState: apiRef.current.exportState(),
			currentPreference,
			rowSelectionModel: {
				type: rowSelectionModel.type,
				ids: Array.from(rowSelectionModel.ids)
			}
		});
		const nextParams = currentSearchParams();
		nextParams.set("ls", id);
		navigate(`${pathname}?${nextParams.toString()}`, { replace: true });
	}, [
		preserveListState,
		apiRef,
		currentPreference,
		rowSelectionModel,
		navigate,
		pathname
	]);
	const commitListStateRef = useRef(commitListState);
	useLayoutEffect(() => {
		commitListStateRef.current = commitListState;
	}, [commitListState]);
	useEffect(() => {
		commitListState();
	}, [
		preserveListState,
		paginationModel,
		sortModel,
		filterModel,
		groupingModel,
		rowSelectionModel,
		currentPreference
	]);
	useEffect(() => {
		if (!apiRef.current || !preserveListState) return void 0;
		const scheduleCommit = () => {
			clearTimeout(listStateCommitTimerRef.current);
			if (!listStateArmedRef.current) return;
			listStateCommitTimerRef.current = setTimeout(() => commitListStateRef.current(), 50);
		};
		const unsubscribers = [
			"columnVisibilityModelChange",
			"columnOrderChange",
			"columnWidthChange",
			"pinnedColumnsChange"
		].map((eventName) => apiRef.current.subscribeEvent(eventName, scheduleCommit));
		return () => {
			unsubscribers.forEach((unsubscribe) => unsubscribe());
			clearTimeout(listStateCommitTimerRef.current);
		};
	}, [apiRef, preserveListState]);
	useEffect(() => {
		if (props.isChildGrid || forAssignment || !updatePageTitle) return;
		setPageTitle({
			icon: "",
			titleHeading: model.pageTitle || model.title,
			title: model.title
		});
		return () => {
			setPageTitle(null);
		};
	}, [
		setPageTitle,
		model.pageTitle,
		model.title,
		props.isChildGrid,
		forAssignment,
		updatePageTitle
	]);
	const updateFilters = useCallback((e) => {
		const { items } = e;
		const filteredItems = items.map((item) => {
			const { field, operator, value } = item;
			const isNumber = (gridColumns.find((col) => col.field === field) || {}).type === constants.Number;
			if (NO_VALUE_OPERATORS.includes(operator)) return {
				...item,
				value: null
			};
			if (emptyIsAnyOfOperatorFilters.includes(operator) || isNumber && !isNaN(value) || !isNumber) {
				if (isElasticScreen && gridColumns.filter((element) => element.field === field)[0]?.isKeywordField) item.filterField = `${item.field}.keyword`;
				return { ...item };
			}
			return {
				...item,
				value: isNumber ? void 0 : value
			};
		}).filter((item) => !(item.operator === "isAnyOf" && Array.isArray(item.value) && item.value.length === 0));
		setFilterModel({
			...e,
			items: filteredItems
		});
	}, [
		gridColumns,
		emptyIsAnyOfOperatorFilters,
		isElasticScreen,
		setFilterModel
	]);
	const updateSort = useCallback((e) => {
		if (e[0]) {
			if (gridGroupByColumnName.includes(e[0].field)) {
				snackbar.showMessage(tTranslate("Group By is applied on the same column, please remove it in order to apply sorting.", tOpts));
				return;
			}
		}
		const sort = e.map((ele) => {
			const column = gridColumns.find((element) => element.field === ele.field) || {};
			return {
				...ele,
				filterField: resolveRequestField(ele.field, column, isElasticScreen)
			};
		});
		setSortModel(sort);
	}, [
		gridColumns,
		isElasticScreen,
		setSortModel,
		snackbar,
		tTranslate,
		tOpts
	]);
	const pageTitle = title || model.gridTitle || model.title;
	const breadCrumbs = searchParamKey ? [{ text: searchParams.get(searchParamKey) || pageTitle }] : [{ text: pageTitle }];
	const handleDetailPanelExpanded = useCallback((ids) => {
		setRowPanelId(ids.size > 0 ? [...ids].pop() : null);
	}, []);
	const getDetailPanelContent = useCallback((params) => {
		if (typeof model.getDetailPanelContent === "function") return model.getDetailPanelContent({
			...params,
			onRefresh: () => {
				setRowPanelId(null);
				fetchData();
			},
			t: tTranslate,
			tOpts
		});
		return null;
	}, [
		model,
		fetchData,
		tTranslate,
		tOpts
	]);
	const localeText = useMemo(() => ({
		filterValueTrue: tTranslate("Yes", tOpts),
		filterValueFalse: tTranslate("No", tOpts),
		noRowsLabel: tTranslate("No data", tOpts),
		noColumnsOverlayLabel: tTranslate("No columns", tOpts),
		footerTotalRows: `${tTranslate("Total rows", tOpts)}:`,
		footerRowSelected: (count) => {
			const key = count === 1 ? "item selected" : "items selected";
			return `${count.toLocaleString()} ${tTranslate(key, tOpts)}`;
		},
		paginationRowsPerPage: tTranslate("Rows per page", tOpts),
		paginationDisplayedRows: ({ from, to, count }) => `${from}–${to} ${tTranslate("of", tOpts)} ${count}`,
		toolbarExport: tTranslate("Export", tOpts),
		columnsPanelTextFieldLabel: tTranslate("Find column", tOpts),
		columnsPanelHideAllButton: tTranslate("Hide all", tOpts),
		columnsPanelShowAllButton: tTranslate("Show all", tOpts),
		filterPanelAddFilter: tTranslate("Add filter", tOpts),
		filterPanelDeleteIconLabel: tTranslate("Delete", tOpts),
		filterPanelRemoveAll: tTranslate("Remove all", tOpts),
		filterPanelColumns: tTranslate("Columns", tOpts),
		filterPanelOperator: tTranslate("Operator", tOpts),
		filterPanelOperatorAnd: tTranslate("And", tOpts),
		filterPanelOperatorOr: tTranslate("Or", tOpts),
		filterOperatorIs: tTranslate("is", tOpts),
		filterOperatorNot: tTranslate("is not", tOpts),
		filterOperatorIsAnyOf: tTranslate("is any of", tOpts),
		filterOperatorContains: tTranslate("contains", tOpts),
		filterOperatorDoesNotContain: tTranslate("does not contain", tOpts),
		filterOperatorEquals: tTranslate("equals", tOpts),
		filterOperatorDoesNotEqual: tTranslate("does not equal", tOpts),
		filterOperatorStartsWith: tTranslate("starts with", tOpts),
		filterOperatorEndsWith: tTranslate("ends with", tOpts),
		filterOperatorIsEmpty: tTranslate("is empty", tOpts),
		filterOperatorIsNotEmpty: tTranslate("is not empty", tOpts),
		filterOperatorAfter: tTranslate("is after", tOpts),
		filterOperatorOnOrAfter: tTranslate("is on or after", tOpts),
		filterOperatorBefore: tTranslate("is before", tOpts),
		filterOperatorOnOrBefore: tTranslate("is on or before", tOpts),
		detailPanelToggle: tTranslate("Detail panel toggle", tOpts),
		groupColumn: (name) => `${tTranslate("Group by", tOpts)} ${name}`,
		unGroupColumn: (name) => `${tTranslate("Ungroup", tOpts)} ${name}`,
		aggregationFunctionLabelSum: tTranslate("Sum", tOpts),
		aggregationFunctionLabelAvg: tTranslate("Avg", tOpts),
		aggregationFunctionLabelMin: tTranslate("Min", tOpts),
		aggregationFunctionLabelMax: tTranslate("Max", tOpts),
		aggregationFunctionLabelSize: tTranslate("Size", tOpts),
		aggregationMenuItemHeader: tTranslate("Aggregation", tOpts)
	}), [tTranslate, tOpts]);
	const slotProps = useMemo(() => ({ toolbar: {
		canEdit,
		serverGroupField,
		resolveFilterOperators: resolveColumnFilterOperators,
		dateFormats,
		model,
		data,
		currentPreference,
		hasRestoredListState,
		preferences,
		reloadPreferences,
		isReadOnly,
		canAdd,
		canDelete,
		forAssignment,
		showAddIcon,
		onAdd,
		selectionApi,
		rowSelectionModel,
		selectAll,
		available,
		onAssign,
		assigned,
		onUnassign,
		effectivePermissions,
		clearFilters,
		handleExport: hasLocalRows ? handleLocalExport : backendApi ? handleExport : void 0,
		onSubscribe: subscribe && !groupingModel.length && !hasLocalRows && model.subscribe !== false && ((snapshot) => subscribe({
			...snapshot,
			grid: backendApi,
			path: pathname || "/",
			idProperty,
			title: tTranslate(model.pageTitle || model.title || backendApi, tOpts),
			period: subscriptionPeriod?.rule,
			periodField: subscriptionPeriod?.field
		})),
		scopeFilters: [
			baseFilters,
			parentFilters,
			additionalFilters
		].flatMap((list) => list ?? []),
		localExport: hasLocalRows,
		preferenceKey,
		apiRef,
		gridColumns,
		tTranslate,
		tOpts,
		idProperty,
		filterModel,
		setFilterModel,
		onPreferenceChange,
		onResetToDefault,
		toolbarItems,
		headerActions: props.headerActions,
		customExportOptions
	} }), [
		subscribe,
		pathname,
		subscriptionPeriod,
		baseFilters,
		parentFilters,
		additionalFilters,
		groupingModel.length,
		canEdit,
		serverGroupField,
		model,
		data,
		currentPreference,
		hasRestoredListState,
		preferences,
		reloadPreferences,
		isReadOnly,
		canAdd,
		canDelete,
		forAssignment,
		showAddIcon,
		onAdd,
		selectionApi,
		rowSelectionModel,
		selectAll,
		available,
		onAssign,
		assigned,
		onUnassign,
		effectivePermissions,
		clearFilters,
		handleExport,
		preferenceKey,
		apiRef,
		gridColumns,
		tTranslate,
		tOpts,
		idProperty,
		filterModel,
		setFilterModel,
		onPreferenceChange,
		onResetToDefault,
		toolbarItems,
		props.headerActions,
		customExportOptions,
		hasLocalRows,
		handleLocalExport,
		backendApi,
		dateFormats
	]);
	const initialState = useMemo(() => ({
		columns: { columnVisibilityModel: visibilityModel },
		pinnedColumns
	}), [visibilityModel, pinnedColumns]);
	const slots = useMemo(() => ({ toolbar: CustomToolbar }), []);
	const mainGridElement = /* @__PURE__ */ jsxs("div", {
		style: gridStyle || (hasChildGrids ? CHILD_GRIDS_FILL_STYLE : customStyle),
		children: [
			/* @__PURE__ */ jsx("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					height: "100%",
					maxHeight: hasChildGrids ? "none" : "80vh"
				},
				children: /* @__PURE__ */ jsx(Renderer, {
					...gridProps,
					style,
					headerFilters: showHeaderFilters,
					checkboxSelection: forAssignment || !!model.checkboxSelection,
					loading: !data.records || isLoading,
					className,
					onCellClick: onCellClickHandler,
					onCellDoubleClick,
					columns: gridColumns,
					paginationModel,
					pageSizeOptions: constants.pageSizeOptions,
					onPaginationModelChange: handlePaginationModelChange,
					pagination: !disablePagination,
					rowCount,
					rows: gridRows,
					sortModel,
					paginationMode,
					sortingMode: sortAndFilterMode,
					filterMode: sortAndFilterMode,
					processRowUpdate,
					onSortModelChange: updateSort,
					onFilterModelChange: updateFilters,
					rowSelectionModel,
					onRowSelectionModelChange: handleRowSelectionModelChange,
					filterModel,
					getRowId: getGridRowId,
					onRowClick: handleChildRowClick,
					slots,
					slotProps,
					hideFooterSelectedRowCount: rowsSelected,
					apiRef,
					disableAggregation: gridProps?.disableAggregation ?? model?.disableAggregation ?? true,
					disableRowGrouping,
					disableRowSelectionOnClick,
					filterDebounceMs: debounceTimeOut,
					initialState,
					...enableRowDetailPanel && {
						getDetailPanelContent,
						hideDetailPanelToggle: model.detailPanelTogglePosition === constants.none,
						detailPanelExpandedRowIds,
						onDetailPanelExpandedRowIdsChange: handleDetailPanelExpanded,
						disableVirtualization: gridProps?.disableVirtualization || rowPanelId !== null
					},
					localeText,
					showToolbar,
					columnHeaderHeight,
					hideFooter: !showFooter,
					onRowGroupingModelChange: setGroupingModel,
					...isServerGrouping ? { groupingColDef } : { rowGroupingModel: activeGroupingFields },
					getRowClassName: getRowClassNameWithChildSelection,
					columnGroupingModel
				})
			}),
			errorMessage && /* @__PURE__ */ jsxs(DialogComponent, {
				open: !!errorMessage,
				onConfirm: clearError,
				onCancel: clearError,
				title: "Info",
				hideCancelButton: true,
				children: [" ", errorMessage]
			}),
			isDeleting && !errorMessage && /* @__PURE__ */ jsx(DialogComponent, {
				open: isDeleting,
				onConfirm: handleDelete,
				onCancel: () => setIsDeleting(false),
				title: tTranslate("Confirm Delete", tOpts),
				okText: tTranslate("Ok", tOpts),
				cancelText: tTranslate("Cancel", tOpts),
				children: /* @__PURE__ */ jsxs(DeleteContentText, { children: [
					tTranslate("Are you sure you want to delete", tOpts),
					" ",
					record.name && /* @__PURE__ */ jsx(Tooltip, {
						label: record.name,
						withArrow: true,
						children: /* @__PURE__ */ jsx("span", { children: record.name.length > 30 ? `${record.name.slice(0, 30)}...` : record.name })
					}),
					" ?"
				] })
			}),
			showAddConfirmation && /* @__PURE__ */ jsx(DialogComponent, {
				open: showAddConfirmation,
				onConfirm: handleAddRecords,
				onCancel: () => setShowAddConfirmation(false),
				title: tTranslate("Confirm Add", tOpts),
				okText: tTranslate("Ok", tOpts),
				cancelText: tTranslate("Cancel", tOpts),
				children: /* @__PURE__ */ jsxs(DeleteContentText, { children: [
					tTranslate("Are you sure you want to add", tOpts),
					" ",
					rowSelectionModel.ids.size,
					" ",
					tTranslate("records", {
						count: rowSelectionModel.ids.size,
						...tOpts
					}),
					"?"
				] })
			})
		]
	});
	return /* @__PURE__ */ jsxs(ThemeBoundary, { children: [showPageTitle !== false && /* @__PURE__ */ jsx(PageTitle_default, {
		navigate,
		showBreadcrumbs: !hideBreadcrumb && !hideBreadcrumbInGrid,
		breadcrumbs: breadCrumbs,
		enableBackButton: navigateBack,
		breadcrumbColor,
		model
	}), hasChildGrids ? /* @__PURE__ */ jsxs("div", {
		ref: splitContainerRef,
		style: {
			display: "flex",
			flexDirection: "column",
			height: childGridsContainerHeight,
			overflow: "hidden",
			...isResizingSplit && { userSelect: "none" }
		},
		children: [
			/* @__PURE__ */ jsx("div", {
				style: {
					flex: 1,
					minHeight: PARENT_GRID_MIN_HEIGHT,
					display: "flex",
					flexDirection: "column"
				},
				children: mainGridElement
			}),
			/* @__PURE__ */ jsx(SplitResizer, {
				onResizeStart: handleSplitResizeStart,
				onResize: handleSplitResize,
				onResizeEnd: handleSplitResizeEnd,
				label: tTranslate("Resize child grids", tOpts)
			}),
			/* @__PURE__ */ jsx("div", {
				ref: childPanelRef,
				style: {
					flex: "0 0 auto",
					height: childPanelHeight ?? CHILD_GRIDS_DEFAULT_HEIGHT,
					minHeight: CHILD_GRIDS_MIN_HEIGHT,
					maxHeight: `calc(100% - ${CHILD_GRIDS_RESERVED_HEIGHT}px)`,
					display: "flex",
					flexDirection: "column",
					overflow: "hidden",
					backgroundColor: "var(--mantine-color-body)"
				},
				children: /* @__PURE__ */ jsx(model.ChildGrids, {
					parent: selectedChildRow,
					relationFilters: childRelationFilters,
					childGridStyle: CHILD_GRIDS_FILL_STYLE,
					disableCellRedirect: true,
					collapsed: childGridsCollapsed,
					onExpandRequest: expandChildGrids,
					emptyMessage: tTranslate("Please select a record to see its details", tOpts),
					tTranslate,
					tOpts,
					childGridClassName: childGridClassName ?? className,
					...props.childGridProps
				})
			})
		]
	}) : mainGridElement] });
}, areEqual);
const renderersCache = /* @__PURE__ */ new Map();
const renderers = {
	number: function({ precision = 2, ifNaN = "-", prefix = "", suffix = "" } = {}) {
		const key = `number.${precision}:${ifNaN}:${prefix}:${suffix}`;
		if (!renderersCache.has(key)) {
			const numberFormat = new Intl.NumberFormat(void 0, {
				minimumFractionDigits: precision,
				maximumFractionDigits: precision
			});
			const formatter = function(value) {
				if (value === null || value === void 0 || value === "") return ifNaN;
				const numericValue = Number(value);
				if (isNaN(numericValue)) return ifNaN;
				return `${prefix}${numberFormat.format(numericValue)}${suffix}`;
			};
			renderersCache.set(key, formatter);
		}
		return renderersCache.get(key);
	},
	stringWithDefaultOnEmpty: function(defaultValue = "") {
		const key = `stringWithDefaultOnEmpty:${defaultValue}`;
		if (!renderersCache.has(key)) {
			const formatter = function(value) {
				if (value === null || value === void 0 || value === "") return defaultValue;
				return value;
			};
			renderersCache.set(key, formatter);
		}
		return renderersCache.get(key);
	}
};

// src/lib/components/Form/fields/boolean.js
const Field$9 = ({ column, field, form }) => /* @__PURE__ */ jsx(Checkbox, {
	name: field,
	"aria-label": column.accessibleLabel,
	disabled: column.readOnly || column.disabled === true,
	checked: Boolean(form.values[field] ?? column.defaultValue),
	onChange: form.handleChange,
	onBlur: form.handleBlur,
	error: form.touched[field] && form.errors[field]
});

// src/lib/components/Form/fields/string.js
const indentJson = (value) => {
	try {
		return JSON.stringify(JSON.parse(value), null, 2);
	} catch {
		return value;
	}
};
const Field$8 = ({ column, field, form }) => {
	const json = column.contentType === "json" && column.readOnly === true;
	const Input = column.type === "password" ? PasswordInput : column.multiline || json ? Textarea : TextInput;
	const value = form.values[field] ?? column.defaultValue ?? "";
	return /* @__PURE__ */ jsx(Input, {
		name: field,
		"aria-label": column.accessibleLabel,
		disabled: column.disabled,
		readOnly: column.readOnly === true,
		required: column.required,
		rows: column.rows || (column.multiline || json ? 5 : void 0),
		styles: json ? { input: { fontFamily: "var(--mantine-font-family-monospace)" } } : void 0,
		value: json ? indentJson(value) : value,
		onChange: form.handleChange,
		onBlur: form.handleBlur,
		error: form.touched[field] && form.errors[field],
		autoComplete: column.autoComplete
	});
};

// src/lib/components/Form/fields/number.js
const bound = (value, values) => {
	const key = typeof value === "string" && value.match(/^\{(.+)\}$/);
	const raw = key ? values[key[1]] : value;
	return raw == null || raw === "" || !Number.isFinite(Number(raw)) ? void 0 : Number(raw);
};
const Field$7 = ({ column, form, field, onBlur }) => /* @__PURE__ */ jsx(NumberInput$1, {
	name: field,
	"aria-label": column.accessibleLabel,
	value: form.values[field] ?? "",
	readOnly: column.readOnly,
	min: bound(column.min, form.values),
	max: bound(column.max, form.values),
	decimalScale: column.precision,
	required: column.required,
	disabled: column.disabled,
	error: form.touched[field] && form.errors[field],
	onChange: (value) => form.setFieldValue(field, value === "" ? null : value),
	onBlur: (event) => {
		form.setFieldTouched(field);
		onBlur?.(event);
	}
});

// src/lib/components/Form/fields/date.js
const EMPTY_FIELD_CONFIGS$2 = {};
const Field$6 = ({ column, field, form, otherProps, fieldConfigs = EMPTY_FIELD_CONFIGS$2, mode }) => {
	const { systemDateTimeFormat, stateData } = useStateContext();
	const fieldValue = form.values[field];
	const dateValue = useMemo(() => fieldValue ? dayjs(fieldValue) : null, [fieldValue]);
	const fieldError = form.touched[field] && form.errors[field];
	const minFieldValue = column.minField ? form.values[column.minField] : null;
	const maxFieldValue = column.maxField ? form.values[column.maxField] : null;
	const rangeDays = Number(column.maxRangeDays);
	const maxRangeDays = column.maxRangeDays != null && Number.isFinite(rangeDays) ? rangeDays : null;
	const minDate = column.min || minFieldValue;
	const maxDate = column.max || (maxRangeDays == null ? maxFieldValue : null);
	const rangeLimitDate = minFieldValue && maxRangeDays != null ? dayjs(minFieldValue).add(maxRangeDays, "day") : null;
	const handleChange = (value) => {
		const adjustedDate = value?.isValid() ? value.hour(12) : null;
		form.setFieldValue(field, adjustedDate?.toISOString() ?? null);
		if (column.maxField && maxRangeDays != null) form.setFieldValue(column.maxField, adjustedDate?.add(maxRangeDays, "day").toISOString() ?? null);
	};
	return /* @__PURE__ */ jsx(DatePicker, {
		...otherProps,
		readOnly: column.readOnly === true,
		format: systemDateTimeFormat(true, false, stateData.dateTime),
		name: field,
		"aria-label": column.accessibleLabel,
		value: dateValue,
		onChange: handleChange,
		onBlur: form.handleBlur,
		minDate: minDate ? dayjs(minDate) : null,
		maxDate: maxDate ? dayjs(maxDate) : null,
		shouldDisableDate: rangeLimitDate ? (day) => day.isAfter(rangeLimitDate, "day") : void 0,
		disabled: mode !== "copy" && fieldConfigs.disabled,
		slotProps: { textField: fieldError ? {
			error: true,
			helperText: fieldError
		} : {} }
	}, field);
};

// src/lib/components/Form/fields/dateTime.js
dayjs.extend(utc);
const EMPTY_FIELD_CONFIGS$1 = {};
const Field$5 = ({ column, field, form, otherProps, fieldConfigs = EMPTY_FIELD_CONFIGS$1 }) => {
	const isReadOnly = column?.readOnly === true || Boolean(fieldConfigs.readOnly);
	const { systemDateTimeFormat, stateData } = useStateContext();
	const fieldValue = form.values[field];
	const dateTimeValue = useMemo(() => {
		if (!fieldValue) return null;
		return dayjs(fieldValue);
	}, [fieldValue]);
	const fieldError = form.touched[field] && form.errors[field];
	return /* @__PURE__ */ jsx(DateTimePicker, {
		...otherProps,
		readOnly: isReadOnly,
		format: systemDateTimeFormat(false, false, stateData.dateTime),
		name: field,
		"aria-label": column.accessibleLabel,
		value: dateTimeValue,
		onChange: (value) => {
			if (!value?.isValid()) form.setFieldValue(field, null);
			else if (column.localize) form.setFieldValue(field, value.toISOString());
			else form.setFieldValue(field, value.utcOffset(0, true).toISOString());
		},
		onBlur: form.handleBlur,
		minDateTime: column.min ? dayjs(column.min) : null,
		maxDateTime: column.max ? dayjs(column.max) : null,
		slotProps: { textField: fieldError ? {
			error: true,
			helperText: fieldError
		} : {} }
	}, field);
};

// src/lib/components/Form/fields/time.js
dayjs.extend(utc);
const Field$4 = ({ column, field, form, otherProps }) => {
	let inputValue = form.values[field];
	if (!column.localize && inputValue) inputValue = dayjs.utc(inputValue).utcOffset(dayjs().utcOffset(), true).format();
	const fieldError = form.touched[field] && form.errors[field];
	return /* @__PURE__ */ jsx(TimePicker, {
		...otherProps,
		readOnly: column.readOnly === true,
		name: field,
		"aria-label": column.accessibleLabel,
		value: inputValue ? dayjs(inputValue) : null,
		onChange: (value) => {
			if (!column.localize) value = value && value.isValid() ? value.format("YYYY-MM-DDTHH:mm:ss") + ".000Z" : null;
			return form.setFieldValue(field, value);
		},
		onBlur: form.handleBlur,
		slotProps: { textField: fieldError ? {
			error: true,
			helperText: fieldError
		} : {} }
	}, field);
};

// src/lib/components/Form/fields/select.js
const EMPTY_FIELD_CONFIGS = {};
const SelectField = React$1.memo(({ column, field, form, lookups, dependsOn = [], model, tTranslate, tOpts, fieldConfigs = EMPTY_FIELD_CONFIGS }) => {
	const isReadOnly = column.readOnly === true || Boolean(fieldConfigs.readOnly);
	const userSelected = React$1.useRef(false);
	const [userHasSelected, setUserHasSelected] = React$1.useState(false);
	const { placeHolder } = column;
	const { options } = useCascadingLookup({
		column,
		form,
		lookups,
		dependsOn,
		userSelected,
		model
	});
	const current = form.values[field];
	const hasSelection = current || column.treatZeroAsEmpty === false && current === 0;
	const configured = !hasSelection && !userHasSelected && column.defaultValue != null && column.defaultValue !== "" ? options.find((option) => String(option.value) === String(column.defaultValue)) : void 0;
	const fallback = !hasSelection && !userHasSelected && !column.multiSelect && options.length && "IsDefault" in options[0] ? options.find((option) => option.IsDefault) : void 0;
	const defaultOption = configured ?? fallback;
	const value = defaultOption ? defaultOption.value : current;
	const { setFieldValue } = form;
	React$1.useEffect(() => {
		if (defaultOption && !Object.is(current, value)) setFieldValue(field, value);
	}, [
		current,
		defaultOption,
		field,
		setFieldValue,
		value
	]);
	const inputValue = column.multiSelect && !Array.isArray(value) ? value ? String(value).split(",").map((item) => parseInt(item, 10)) : [] : value;
	const Control = column.multiSelect ? MultiSelect : Select;
	const byId = optionsById(options);
	const data = Array.from(byId, ([id, option]) => ({
		value: id,
		label: String(option.label ?? ""),
		disabled: Boolean(option.isDisabled || fieldConfigs.disabledOptions?.some((item) => String(item) === id))
	}));
	const handleChange = (next) => {
		const original = (id) => typedValue(byId, id);
		const selected = column.multiSelect ? next.map(original) : next == null ? "" : original(next);
		userSelected.current = true;
		setUserHasSelected(true);
		form.setFieldValue(field, selected);
		if (typeof column.onChange === "function") column.onChange({
			form,
			value: selected,
			options,
			t: tTranslate,
			tOpts
		});
	};
	return /* @__PURE__ */ jsx(Control, {
		name: field,
		"aria-label": column.accessibleLabel,
		placeholder: placeHolder,
		readOnly: isReadOnly,
		searchable: !isReadOnly,
		data,
		disabled: column.disabled || fieldConfigs.disabled,
		value: column.multiSelect ? inputValue.map(String) : inputValue == null ? null : String(inputValue),
		onChange: handleChange,
		onBlur: () => form.setFieldTouched(field),
		comboboxProps: { zIndex: layers.popover },
		clearable: !isReadOnly,
		...column.multiSelect ? {} : { allowDeselect: false },
		clearButtonProps: { "aria-label": tTranslate("Clear selection", tOpts) },
		error: form.touched[field] && form.errors[field]
	});
});

// src/lib/components/Form/fields/grid-transfer.js
const TransferField = ({ component, name, form, field, column, tTranslate = (key) => key, tOpts }) => {
	const value = form.values[name || field];
	const { setFieldValue } = form;
	const Component = component || column.relation;
	const onAssignChange = useCallback((value) => {
		if (column.readOnly) return;
		setFieldValue(name || field, value);
	}, [
		column.readOnly,
		setFieldValue,
		name,
		field
	]);
	return /* @__PURE__ */ jsxs("div", { children: [
		/* @__PURE__ */ jsx(Text, {
			my: 10,
			fz: 20,
			children: `${tTranslate("Available", tOpts)} ${tTranslate(column.label, tOpts)}`
		}),
		/* @__PURE__ */ jsx(Component, {
			selected: value,
			available: true,
			onAssignChange,
			disableCellRedirect: column.disableCellRedirect,
			readOnly: column.readOnly,
			showPageTitle: false
		}),
		/* @__PURE__ */ jsx(Text, {
			my: 10,
			fz: 20,
			children: `${tTranslate("Assigned", tOpts)} ${tTranslate(column.label, tOpts)}`
		}),
		/* @__PURE__ */ jsx(Component, {
			selected: value,
			assigned: true,
			onAssignChange,
			disableCellRedirect: column.disableCellRedirect,
			readOnly: column.readOnly,
			showPageTitle: false
		})
	] });
};

// src/lib/components/Form/fields/radio.js
function Field$3({ column, field, form, orientation = "row", lookups, fieldConfigs = {}, mode, tTranslate, tOpts }) {
	const value = form.values[field];
	const disabled = column.readOnly || column.disableForValues?.includes(value) || mode !== "copy" && fieldConfigs.disabled;
	return /* @__PURE__ */ jsx(Radio.Group, {
		name: field,
		"aria-label": column.accessibleLabel,
		value: String(value ?? ""),
		error: form.touched[field] && form.errors[field],
		onChange: (next) => {
			if (!disabled) form.setFieldValue(field, next);
		},
		children: /* @__PURE__ */ jsx(Flex, {
			direction: orientation,
			gap: "sm",
			wrap: "wrap",
			children: lookups?.[column.lookup]?.map((option) => /* @__PURE__ */ jsx(Radio, {
				value: String(option.value),
				label: tTranslate(option.label, tOpts),
				disabled
			}, option.value))
		})
	});
}

// src/lib/components/Form/fields/autocomplete.js
function Field$2({ column, field, form, lookups, dependsOn = [], fieldConfigs = {}, mode, model }) {
	const { options } = useCascadingLookup({
		column,
		form,
		lookups,
		dependsOn,
		model,
		isAutoComplete: true
	});
	const byId = optionsById(options);
	const raw = form.values[field] ?? [];
	const selected = Array.isArray(raw) ? raw.map(String) : String(raw).split(/,\s*/).filter(Boolean);
	const disabled = column.readOnly || mode !== "copy" && fieldConfigs.disabled;
	return /* @__PURE__ */ jsx(MultiSelect, {
		searchable: true,
		clearable: true,
		disabled,
		"aria-label": column.accessibleLabel,
		comboboxProps: { zIndex: layers.popover },
		value: selected,
		data: Array.from(byId, ([value, item]) => ({
			value,
			label: String(item.label),
			disabled: item.isDisabled
		})),
		error: form.touched[field] && form.errors[field],
		onChange: (ids) => {
			if (disabled) return;
			const values = ids.map((id) => typedValue(byId, id));
			form.setFieldValue(field, column.dataFormat === "array" ? values : values.join(", "));
		}
	});
}

// src/lib/components/Form/fields/dayRadio.js
const days = [
	{
		label: "Sunday",
		value: 0,
		display: "S"
	},
	{
		label: "Monday",
		value: 1,
		display: "M"
	},
	{
		label: "Tuesday",
		value: 2,
		display: "T"
	},
	{
		label: "Wednesday",
		value: 3,
		display: "W"
	},
	{
		label: "Thursday",
		value: 4,
		display: "T"
	},
	{
		label: "Friday",
		value: 5,
		display: "F"
	},
	{
		label: "Saturday",
		value: 6,
		display: "S"
	}
];
const presets = {
	"1000001": "Weekends (Sat - Sun)",
	"0111110": "Weekdays (Mon - Fri)",
	Custom: "Specific days"
};
function DaySelection({ name, field, form, expired, column, tTranslate = (text) => text, tOpts }) {
	const disabled = Boolean(expired || column.readOnly);
	const key = name || field;
	const value = form.values[key];
	const [presetSelected, setPresetSelected] = useState(false);
	const empty = "0000000";
	const update = (next, preset) => {
		if (disabled) return;
		form.setFieldValue(key, next);
		setPresetSelected(preset);
	};
	return /* @__PURE__ */ jsxs(Group, {
		gap: "md",
		align: "center",
		children: [/* @__PURE__ */ jsx(Radio.Group, {
			name: key,
			value: !value ? "" : presets[value] ? value : "Custom",
			error: form.touched[field] && form.errors[field],
			onChange: (next) => update(next === "Custom" ? empty : next, next !== "Custom"),
			children: /* @__PURE__ */ jsx(Group, { children: Object.entries(presets).map(([id, label]) => /* @__PURE__ */ jsx(Radio, {
				value: id,
				label: tTranslate(label, tOpts),
				disabled
			}, id)) })
		}), /* @__PURE__ */ jsx(Group, {
			gap: 4,
			children: days.map((day) => {
				const selected = value?.[day.value] === "1";
				return /* @__PURE__ */ jsx(Button, {
					size: "compact-sm",
					radius: "xl",
					"aria-label": tTranslate(day.label, tOpts),
					disabled,
					"aria-disabled": disabled,
					"aria-pressed": selected,
					variant: selected ? "filled" : "light",
					onClick: () => {
						const mask = (presetSelected ? empty : value || empty).split("");
						mask[day.value] = mask[day.value] === "1" ? "0" : "1";
						update(mask.join(""), false);
					},
					children: day.display
				}, day.value);
			})
		})]
	});
}

// src/lib/components/Form/context.js
const ActiveStepContext = createContext({
	activeStep: 0,
	setActiveStep: () => {}
});

// src/lib/components/Form/fields/chipInput.js
function Field$1({ isAdd, column, field, form, fieldConfigs = {} }) {
	const raw = form.values[field] || [];
	const tags = Array.isArray(raw) ? raw : raw.split(",").map((item) => item.trim());
	const fixed = column.hasDefault && !isAdd ? tags[0] : void 0;
	const disabled = column.readOnly || (fieldConfigs.disabled ?? column.disabled);
	return /* @__PURE__ */ jsx(TagsInput, {
		value: tags,
		disabled,
		"aria-label": column.accessibleLabel,
		acceptValueOnBlur: true,
		maxTags: Number(column.max) || void 0,
		error: form.touched[field] && form.errors[field],
		onChange: (next) => {
			if (disabled || fixed && next[0] !== fixed) return;
			form.setFieldValue(field, column.dataFormat === "array" ? next : next.join(","));
		}
	});
}

// src/lib/components/Form/fields/treeCheckBox.js
/**
* Builds a tree structure from a flat array of data.
* 
* @param {Array<Object>} data - The array of items to build the tree from.
* @param {string|number} data[].ParentId - The ID of the parent item.
* @param {string} data[].ParentName - The label for the parent item.
* @param {string|number} data[].value - The unique value of the item.
* @param {string} data[].label - The label for the item.
* @returns {Array<Object>} The tree structure containing parent and child nodes.
*/
const buildTree = (data = []) => {
	const tree = {};
	data.forEach((item) => {
		if (item.ParentId && tree[item.ParentId]) tree[item.ParentId].children.push({
			value: item.value?.toString(),
			label: item.label
		});
		else tree[item.ParentId] = {
			label: item.ParentName,
			value: "Parent" + item.ParentId.toString(),
			children: [{
				value: item.value?.toString(),
				label: item.label
			}]
		};
	});
	return Object.values(tree);
};
/**
* Renders a tree view component with checkboxes for selection.
* 
* @param {Object} props - The properties passed to the component.
* @param {Object} props.column - The column metadata, including lookup information.
* @param {string} props.field - The name of the field in the form to bind.
* @param {Object} props.form - The form instance for managing form state.
* @param {Object} props.lookups - The lookup data for populating tree items.
* @param {Array<Object>} props.data - Additional data for the tree.
* @param {Object} props.otherProps - Other props for customization.
* @param {Object} props.model - The model configuration.
* @param {Object} props.fieldConfigs - Configuration for the field, including disabled state.
* @param {string} props.mode - The mode of the form, such as 'edit' or 'copy'.
* @returns {JSX.Element} The rendered tree view component.
*/
function treeCheckBox({ column, field, form, lookups, fieldConfigs, mode }) {
	const options = lookups ? lookups[column.lookup] : [];
	const tree = buildTree(options);
	const inputValue = form.values[field]?.length ? form.values[field].split(", ") : [];
	const isDisabled = column.readOnly || mode !== "copy" && fieldConfigs?.disabled;
	const choice = (node) => /* @__PURE__ */ jsx(Checkbox, {
		label: node.label,
		checked: inputValue.includes(node.value),
		disabled: isDisabled,
		onChange: (event) => {
			if (isDisabled) return;
			const ids = event.currentTarget.checked ? [...inputValue, node.value] : inputValue.filter((id) => id !== node.value);
			form.setFieldValue(field, ids.join(", "));
		}
	});
	return /* @__PURE__ */ jsx(Stack, {
		gap: "xs",
		mih: 350,
		children: tree.map((node) => /* @__PURE__ */ jsxs("details", { children: [/* @__PURE__ */ jsx("summary", {
			style: { cursor: "pointer" },
			children: /* @__PURE__ */ jsx("span", {
				style: { display: "inline-block" },
				children: choice(node)
			})
		}), /* @__PURE__ */ jsx(Stack, {
			pl: "lg",
			gap: "xs",
			children: node.children.map((child) => /* @__PURE__ */ jsx("div", { children: choice(child) }, child.value))
		})] }, node.value))
	});
}

// src/lib/components/Form/fields/fileUpload.js
const consts$1 = { maxLength: 500 };
const { errorMapping } = utils;
const MB = 1048576;
function FileUpload({ column, field, form, tTranslate = (key) => key, tOpts }) {
	const inputValue = form.values[field] || "";
	const { getApiEndpoint } = useStateContext();
	const { maxSize, formats, readOnly, uploadEndpoint = "upload", mediaEndpoint = "media", groupField = "DocumentGroupId", associationField = "AssociationId", associationParam = "associationId" } = column;
	const translated = (text, tags) => utils.replaceTags(tTranslate(text, tOpts), tags);
	const uploadApi = getApiEndpoint(uploadEndpoint);
	const mediaApi = getApiEndpoint(mediaEndpoint);
	const url = getApiEndpoint();
	const [formState, setFormState] = useState({
		isExternal: "no",
		selectedFile: null
	});
	const [loading, setLoading] = useState(false);
	const snackbar = useSnackbar();
	const { getParams, useParams } = useRouter();
	const id = (useParams() || getParams)[associationParam]?.split("-")[0] || 1;
	const handleRadioChange = (isExternal) => {
		if (readOnly) return;
		setFormState({
			...formState,
			isExternal,
			selectedFile: null
		});
		form.setFieldValue(field, form.values[field]);
	};
	const handleInputChange = (e) => {
		if (readOnly) return;
		form.setFieldValue(field, e.target.value);
	};
	const handleFileChange = (event) => {
		if (readOnly) return;
		const selectedFile = event.target.files[0];
		if (!selectedFile) return;
		if (maxSize && selectedFile.size > maxSize * MB) {
			snackbar.showError(translated("File size exceeds the maximum limit of ${maxSize} MB.", { maxSize }));
			return;
		}
		if (Array.isArray(formats) && !formats.includes(selectedFile.type)) {
			snackbar.showError(translated("Invalid file format. Allowed formats: ${formats}.", { formats: formats.join(", ") }));
			return;
		}
		setFormState((prev) => ({
			...prev,
			selectedFile
		}));
	};
	const handleFileUpload = async () => {
		if (readOnly || !formState.selectedFile) return;
		setLoading(true);
		try {
			const formData = new FormData();
			formData.append("file", formState.selectedFile);
			formData.append(groupField, form.values[groupField]);
			formData.append(associationField, id);
			const data = (await transport({
				method: "POST",
				url: uploadApi,
				data: formData,
				headers: { "Content-Type": "multipart/form-data" },
				credentials: "include"
			})).data || {};
			if (!data.success) {
				snackbar.showError(data.message || translated("Upload failed"));
				return;
			}
			const fileUrl = mediaApi + "/" + data.filePath;
			form.setFieldValue(field, fileUrl);
		} catch (error) {
			const statusCode = (error.message.match(/status code (\d{3})/) || [])[1];
			snackbar.showError(errorMapping[statusCode]);
		} finally {
			setLoading(false);
		}
	};
	const host = new URL(url, window.location.origin).hostname.toLowerCase();
	const [prevSyncKey, setPrevSyncKey] = useState(() => ({}));
	if (prevSyncKey.inputValue !== inputValue || prevSyncKey.host !== host) {
		setPrevSyncKey({
			inputValue,
			host
		});
		setFormState((prev) => ({
			...prev,
			isExternal: !inputValue.toLowerCase().includes(host) ? "yes" : "no"
		}));
	}
	const isLengthExceeded = form.values[field]?.length > (column.max || consts$1.maxLength);
	const colorScheme = isLengthExceeded ? "red" : "";
	return /* @__PURE__ */ jsxs(Box, { children: [
		/* @__PURE__ */ jsxs(Box, {
			style: {
				display: "flex",
				alignItems: "center",
				marginBottom: 16
			},
			children: [/* @__PURE__ */ jsx(Text, {
				style: {
					width: "150px",
					marginRight: 16
				},
				children: translated("External Link?")
			}), /* @__PURE__ */ jsx(Radio.Group, {
				value: formState.isExternal,
				onChange: handleRadioChange,
				children: /* @__PURE__ */ jsxs(Group, { children: [/* @__PURE__ */ jsx(Radio, {
					value: "yes",
					label: translated("Yes"),
					disabled: readOnly
				}), /* @__PURE__ */ jsx(Radio, {
					value: "no",
					label: translated("No"),
					disabled: readOnly
				})] })
			})]
		}),
		/* @__PURE__ */ jsxs(Box, {
			style: {
				display: "flex",
				alignItems: "center",
				marginBottom: 16
			},
			children: [/* @__PURE__ */ jsx(Text, {
				style: {
					width: "150px",
					marginRight: 16
				},
				children: translated("Document Link")
			}), /* @__PURE__ */ jsxs(Box, {
				style: {
					flex: 1,
					display: "flex",
					flexDirection: "column"
				},
				children: [formState.isExternal === "yes" ? /* @__PURE__ */ jsx(TextInput, {
					w: "100%",
					value: inputValue,
					styles: { input: { borderColor: colorScheme } },
					onChange: handleInputChange,
					readOnly,
					placeholder: translated("Enter external link")
				}) : /* @__PURE__ */ jsx(TextInput, {
					w: "100%",
					value: inputValue,
					placeholder: translated("Link autopopulated once uploaded"),
					readOnly: true
				}), isLengthExceeded && /* @__PURE__ */ jsx(Text, {
					style: { color: "red" },
					children: translated("Maximum allowed length for the document link is ${max} characters.", { max: column.max || consts$1.maxLength })
				})]
			})]
		}),
		formState.isExternal === "no" && /* @__PURE__ */ jsxs(Box, {
			style: {
				display: "flex",
				alignItems: "center",
				gap: 16
			},
			children: [
				/* @__PURE__ */ jsxs(Button, {
					variant: "outline",
					component: "label",
					disabled: readOnly || loading,
					children: [translated("Choose File"), /* @__PURE__ */ jsx("input", {
						type: "file",
						hidden: true,
						"aria-label": translated("Choose file"),
						disabled: readOnly,
						onChange: handleFileChange
					})]
				}),
				formState.selectedFile && /* @__PURE__ */ jsx(Tooltip, {
					label: formState.selectedFile.name,
					withArrow: true,
					children: /* @__PURE__ */ jsx(Text, {
						size: "sm",
						children: formState.selectedFile.name.length > 20 ? `${formState.selectedFile.name.substring(0, 20)}...` : formState.selectedFile.name
					})
				}),
				/* @__PURE__ */ jsx(Button, {
					variant: "filled",
					onClick: handleFileUpload,
					disabled: readOnly || !formState.selectedFile || loading,
					children: loading ? /* @__PURE__ */ jsx(Loader, {
						size: 24,
						color: "inherit"
					}) : translated("Upload File")
				})
			]
		})
	] });
}

// src/lib/components/Form/fields/filePicker.js
const CANVAS_PREVIEW_MAX_SIZE = 400;
/**
* Defers the actual upload to whenever the surrounding Form is submitted: stores the
* raw File object in the form field value so it travels through the normal save
* request as a multipart part (see httpRequest.js getFormData), instead of uploading
* immediately like fields/fileUpload.js does for the single-document-link use case.
*/
function FilePicker({ column, field, form, tOpts, tTranslate = (key) => key }) {
	const value = form.values[field];
	const isSelectedFile = typeof File !== "undefined" && value instanceof File;
	const isSelectedImage = isSelectedFile && Boolean(value.type) && value.type.startsWith("image/");
	const { formats } = column;
	const snackbar = useSnackbar();
	const [selectedName, setSelectedName] = useState(isSelectedFile ? value.name : null);
	const [previewOpen, setPreviewOpen] = useState(false);
	const canvasRef = useRef(null);
	const [hasCanvasPreview, setHasCanvasPreview] = useState(false);
	const [previewUnsupported, setPreviewUnsupported] = useState(false);
	const [previousValue, setPreviousValue] = useState(value);
	if (previousValue !== value) {
		setPreviousValue(value);
		setSelectedName(isSelectedFile ? value.name : null);
	}
	const savedPreviewSrc = typeof column.previewUrl === "function" && !isSelectedFile ? column.previewUrl({
		form,
		value
	}) : null;
	useEffect(() => {
		if (!isSelectedImage) {
			setHasCanvasPreview(false);
			setPreviewUnsupported(false);
			return;
		}
		let cancelled = false;
		setHasCanvasPreview(false);
		setPreviewUnsupported(false);
		if (typeof createImageBitmap !== "function") {
			setPreviewUnsupported(true);
			return () => {
				cancelled = true;
			};
		}
		createImageBitmap(value).then((bitmap) => {
			if (cancelled) {
				bitmap.close();
				return;
			}
			const canvas = canvasRef.current;
			const ctx = canvas?.getContext("2d");
			if (!canvas || !ctx) {
				bitmap.close();
				return;
			}
			const scale = Math.min(CANVAS_PREVIEW_MAX_SIZE / bitmap.width, CANVAS_PREVIEW_MAX_SIZE / bitmap.height, 1);
			const targetWidth = Math.round(bitmap.width * scale);
			const targetHeight = Math.round(bitmap.height * scale);
			canvas.width = targetWidth;
			canvas.height = targetHeight;
			ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
			bitmap.close();
			setHasCanvasPreview(true);
		}).catch(() => {
			if (!cancelled) {
				setHasCanvasPreview(false);
				setPreviewUnsupported(true);
			}
		});
		return () => {
			cancelled = true;
		};
	}, [isSelectedImage, value]);
	const previewSrc = !isSelectedFile ? savedPreviewSrc : null;
	const hasPreview = hasCanvasPreview || Boolean(previewSrc);
	const handleFileChange = (event) => {
		if (column.readOnly) return;
		const file = event.target.files?.[0];
		if (!file) return;
		if (Array.isArray(formats) && file.type && !formats.includes(file.type)) {
			const message = (tOpts?.t ?? ((key, opts) => opts?.defaultValue ?? key))("validation.invalidFileFormat", { defaultValue: "Invalid file format. Allowed formats: ${formats}." });
			snackbar.showError(utils.replaceTags(message, { formats: formats.join(", ") }));
			event.target.value = "";
			return;
		}
		form.setFieldValue(field, file);
		setSelectedName(file.name);
		event.target.value = "";
	};
	const displayName = selectedName || (typeof value === "string" ? value : "");
	return /* @__PURE__ */ jsxs(Group, { children: [
		/* @__PURE__ */ jsxs(Button, {
			variant: "outline",
			component: "label",
			disabled: column.readOnly,
			children: [tTranslate("Choose File", tOpts), /* @__PURE__ */ jsx("input", {
				type: "file",
				hidden: true,
				accept: column.accept,
				"aria-label": tTranslate("Choose File", tOpts),
				disabled: column.readOnly,
				onChange: handleFileChange
			})]
		}),
		displayName && /* @__PURE__ */ jsx(Text, {
			size: "sm",
			children: displayName
		}),
		hasPreview && /* @__PURE__ */ jsx(Button, {
			className: "button-outline",
			"aria-label": tTranslate("Preview file", tOpts),
			onClick: () => setPreviewOpen(true),
			children: tTranslate("Preview file", tOpts)
		}),
		previewUnsupported && !hasPreview && /* @__PURE__ */ jsx(Text, {
			size: "xs",
			c: "dimmed",
			children: tTranslate("Preview unavailable for this file", tOpts)
		}),
		/* @__PURE__ */ jsx(AppModal, {
			zIndex: layers.popover,
			title: tTranslate("Preview file", tOpts),
			open: previewOpen && hasPreview,
			onClose: () => setPreviewOpen(false),
			size: "lg",
			keepMounted: true,
			children: isSelectedImage ? /* @__PURE__ */ jsx("canvas", {
				ref: canvasRef,
				role: "img",
				"aria-label": displayName || tTranslate("File preview", tOpts),
				style: {
					maxWidth: CANVAS_PREVIEW_MAX_SIZE,
					maxHeight: CANVAS_PREVIEW_MAX_SIZE,
					width: "auto",
					height: "auto",
					display: hasCanvasPreview ? "block" : "none"
				},
				children: displayName || tTranslate("File preview", tOpts)
			}) : previewSrc && /* @__PURE__ */ jsx("img", {
				src: previewSrc,
				alt: displayName || tTranslate("File preview", tOpts),
				style: {
					maxWidth: CANVAS_PREVIEW_MAX_SIZE,
					maxHeight: CANVAS_PREVIEW_MAX_SIZE,
					width: "auto",
					height: "auto",
					objectFit: "contain",
					display: "block"
				}
			})
		})
	] });
}

// src/lib/components/Form/fields/jsonInput.js
const parseJson = (raw) => {
	if (!raw) return {};
	try {
		return JSON.parse(raw);
	} catch {
		return {};
	}
};
function Field({ column, field, form }) {
	const record = parseJson(form.values[field]);
	return /* @__PURE__ */ jsx(Stack, {
		gap: "xs",
		children: Object.entries(record ?? {}).map(([key, value]) => /* @__PURE__ */ jsx(TextInput, {
			label: key,
			name: key,
			value: value ?? "",
			readOnly: column.readOnly,
			onChange: (event) => {
				if (!column.readOnly) form.setFieldValue(field, JSON.stringify({
					...record,
					[key]: event.currentTarget.value
				}));
			}
		}, key))
	});
}

// src/lib/components/Form/field-mapper.js
const ChildGridField = ({ column }) => {
	const Component = column.relation;
	if (!Component) return null;
	return /* @__PURE__ */ jsx(Component, {
		disableCellRedirect: column.disableCellRedirect,
		readOnly: column.readOnly,
		showPageTitle: false
	});
};
const fieldMappers = {
	"boolean": Field$9,
	"select": SelectField,
	"string": Field$8,
	"number": Field$7,
	"password": Field$8,
	"date": Field$6,
	"dateTime": Field$5,
	"time": Field$4,
	"oneToMany": TransferField,
	"childGrid": ChildGridField,
	"radio": Field$3,
	"autocomplete": Field$2,
	"dayRadio": DaySelection,
	"email": Field$8,
	"chipInput": Field$1,
	"treeCheckbox": treeCheckBox,
	"fileUpload": FileUpload,
	"filePicker": FilePicker,
	"json": Field,
	"remoteSelect": RemoteSelectField
};
const gridContainerStyle = {
	paddingTop: "2.5px",
	paddingBottom: "2.5px"
};
const sectionMarginTop = "20px";
const minimumStepperSections = 2;
const stepLabelFontSize = {
	compact: "14px",
	default: "20px"
};
const rowHeight = 65;
const ImportantSpan = ({ children }) => /* @__PURE__ */ jsx("span", {
	style: { color: "var(--mantine-color-red-7)" },
	children
});
const stepMarkerSize = 26;
const StepMarker = ({ index, current, done }) => /* @__PURE__ */ jsx(Box, {
	component: "span",
	"aria-hidden": "true",
	style: {
		width: stepMarkerSize,
		height: stepMarkerSize,
		borderRadius: "50%",
		flexShrink: 0,
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		fontSize: "var(--mantine-font-size-sm)",
		fontWeight: 700,
		lineHeight: 1,
		background: current || done ? "var(--df-primary)" : "var(--mantine-color-gray-5)",
		color: "var(--mantine-color-white)"
	},
	children: done ? /* @__PURE__ */ jsx(IconCheck, {
		size: 16,
		stroke: 3
	}) : index + 1
});
const stepGap = 16;
const StepConnector = ({ compact, done }) => /* @__PURE__ */ jsx(Box, {
	component: "span",
	"aria-hidden": "true",
	style: {
		height: 2,
		borderRadius: 2,
		...compact ? {
			position: "absolute",
			top: stepMarkerSize / 2 - 1,
			left: `calc(-50% - ${stepGap - stepMarkerSize / 2}px)`,
			width: `calc(100% + -10px)`
		} : {
			flex: "1 1 auto",
			minWidth: stepGap
		},
		background: done ? "var(--df-primary)" : "var(--mantine-color-gray-4)"
	}
});
const RenderSteps = ({ tabColumns, model, form, data, onChange, combos, lookups, fieldConfigs, mode, handleSubmit, canSubmit, compact = false }) => {
	const [skipped, setSkipped] = React.useState(/* @__PURE__ */ new Set());
	const { tOpts, tTranslate } = useModelTranslation(model);
	const { activeStep, setActiveStep } = use(ActiveStepContext);
	const skipSteps = {};
	for (let index = 0, len = model.columns.length; index < len; index++) {
		const { field, skip } = model.columns[index];
		if (skip) skipSteps[skip.step] = form.values[field];
	}
	const isStepSkipped = (step) => {
		return skipped.has(step) || skipSteps[step];
	};
	const isLastStep = () => {
		for (let nextStep = activeStep + 1; nextStep < tabColumns.length; nextStep++) if (!skipSteps[nextStep]) return false;
		return true;
	};
	const handleNext = async () => {
		let nextStep = activeStep + 1;
		while (skipSteps[nextStep]) nextStep++;
		const isFinish = nextStep >= tabColumns.length || isLastStep();
		if (!isFinish && canSubmit) {
			const stepFields = tabColumns[activeStep].items.map(({ field }) => field);
			const errors = await form.validateForm();
			if (stepFields.some((field) => errors[field])) {
				form.setTouched({
					...form.touched,
					...Object.fromEntries(stepFields.map((field) => [field, true]))
				}, false);
				return;
			}
		}
		setSkipped((prevSkipped) => new Set(prevSkipped).add(activeStep));
		if (isFinish) {
			if (canSubmit) handleSubmit(null, { close: true });
		} else setActiveStep(nextStep);
	};
	const handleBack = () => {
		let prevStep = activeStep - 1;
		while (skipSteps[prevStep] && prevStep > 0) prevStep--;
		setActiveStep(prevStep);
	};
	if (!tabColumns?.length) return null;
	const currentStep = tabColumns[activeStep];
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("ol", {
		"data-compact": compact || void 0,
		style: {
			display: "flex",
			overflowX: "auto",
			gap: stepGap,
			padding: 0,
			marginBottom: 20
		},
		children: tabColumns.map(({ title, key }, index) => /* @__PURE__ */ jsxs("li", {
			"aria-current": index === activeStep ? "step" : void 0,
			style: {
				display: "flex",
				flexDirection: compact ? "column" : "row",
				alignItems: "center",
				gap: 6,
				position: "relative",
				flex: compact || index > 0 ? 1 : "0 0 auto"
			},
			children: [
				index > 0 && /* @__PURE__ */ jsx(StepConnector, {
					compact,
					done: index <= activeStep
				}),
				/* @__PURE__ */ jsx(StepMarker, {
					index,
					current: index === activeStep,
					done: index !== activeStep && (index < activeStep || isStepSkipped(index))
				}),
				/* @__PURE__ */ jsx(Text, {
					component: "span",
					fz: compact ? stepLabelFontSize.compact : stepLabelFontSize.default,
					children: tTranslate(title, tOpts)
				})
			]
		}, key))
	}), /* @__PURE__ */ jsxs(React.Fragment, { children: [/* @__PURE__ */ jsx(RenderColumns, {
		formElements: currentStep.items,
		model,
		form,
		data,
		onChange,
		combos,
		lookups,
		fieldConfigs,
		mode
	}), /* @__PURE__ */ jsxs(Box, {
		style: {
			display: "flex",
			flexDirection: "row",
			paddingTop: 16,
			marginRight: 16
		},
		children: [activeStep !== 0 ? /* @__PURE__ */ jsx(Button, {
			color: "gray",
			disabled: form.isValidating,
			onClick: handleBack,
			variant: "filled",
			mr: 16,
			children: tTranslate("Back", tOpts)
		}) : null, /* @__PURE__ */ jsx(Button, {
			onClick: handleNext,
			variant: "filled",
			disabled: form.isValidating || isLastStep() && !canSubmit,
			children: isLastStep() ? tTranslate("Finish", tOpts) : tTranslate("Next", tOpts)
		})]
	})] })] });
};
const RenderGroups = ({ tabColumns, model, form, data, onChange, combos, lookups, fieldConfigs, mode, isAdd }) => {
	const { tOpts, tTranslate } = useModelTranslation(model);
	if (!tabColumns?.length) return null;
	return /* @__PURE__ */ jsx(Fragment$1, { children: tabColumns.map(({ key, title, items }, index) => /* @__PURE__ */ jsxs(Box, {
		style: {
			position: "relative",
			border: "1px solid",
			borderColor: "var(--mantine-color-default-border)",
			borderRadius: "var(--mantine-radius-md)",
			paddingInline: 24,
			paddingTop: 24,
			paddingBottom: 16,
			marginTop: index === 0 ? 0 : sectionMarginTop
		},
		children: [/* @__PURE__ */ jsx(Text, {
			component: "h3",
			fw: 600,
			style: {
				position: "absolute",
				top: "-0.75em",
				left: 16,
				fontSize: "var(--mantine-font-size-lg)",
				fontWeight: "bold",
				lineHeight: 1.5,
				backgroundColor: "var(--mantine-color-body)",
				paddingInline: "6px"
			},
			children: tTranslate(title, tOpts)
		}), /* @__PURE__ */ jsx(RenderColumns, {
			isAdd,
			formElements: items,
			model,
			form,
			data,
			onChange,
			combos,
			lookups,
			fieldConfigs,
			mode
		})]
	}, key)) });
};
const RenderColumns = ({ formElements, model, form, data, onChange, combos, lookups, fieldConfigs, mode, isAdd }) => {
	const { tOpts, tTranslate } = useModelTranslation(model);
	if (!formElements?.length) return null;
	return /* @__PURE__ */ jsx(Fragment$1, { children: formElements.map(({ Component, column, field, label, otherProps }, key) => {
		const isGridComponent = typeof column.relation === "function";
		const fieldConfig = fieldConfigs?.[field] ?? {};
		const resolvedColumn = {
			...column,
			disabled: typeof column.disabled === "function" ? column.disabled({
				...form,
				form,
				formik: form,
				isAdd
			}) : column.disabled,
			accessibleLabel: tTranslate(fieldConfig.label ?? (column.label || field), tOpts),
			readOnly: Boolean((typeof column.readOnly === "function" ? column.readOnly({ form }) : column.readOnly) || fieldConfig.readOnly)
		};
		if (fieldConfig.hidden) return null;
		const displayLabel = fieldConfig.label ?? (column.label || field);
		const value = form.values[field];
		const externalIcon = typeof column.externalIcon === "function" ? column.externalIcon({
			form,
			value
		}) : null;
		return /* @__PURE__ */ jsxs(Grid, {
			gap: 16,
			style: {
				marginTop: "1rem",
				marginBottom: "1rem"
			},
			align: isGridComponent ? "flex-start" : "center",
			children: [column?.showLabel !== false ? /* @__PURE__ */ jsx(Grid.Col, {
				span: {
					base: 12,
					xs: 3
				},
				style: gridContainerStyle,
				children: /* @__PURE__ */ jsxs(Text, {
					style: {
						fontSize: "var(--mantine-font-size-md)",
						fontWeight: "bold"
					},
					className: "form-label",
					children: [
						tTranslate(displayLabel, tOpts),
						": ",
						column.required && /* @__PURE__ */ jsx(ImportantSpan, { children: "*" })
					]
				})
			}) : null, /* @__PURE__ */ jsx(Grid.Col, {
				span: {
					base: 12,
					xs: isGridComponent ? 12 : 9
				},
				style: gridContainerStyle,
				children: /* @__PURE__ */ jsxs(Box, {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 16
					},
					children: [/* @__PURE__ */ jsx(Box, {
						style: {
							flex: 1,
							minWidth: 0
						},
						children: /* @__PURE__ */ jsx(Component, {
							isAdd,
							model,
							fieldConfigs: fieldConfig,
							mode,
							column: resolvedColumn,
							field,
							label,
							form,
							data,
							onChange,
							combos,
							lookups,
							tTranslate,
							tOpts,
							...otherProps
						})
					}), externalIcon]
				})
			})]
		}, key);
	}) });
};
const getFormConfig = function({ columns, tabs = {}, id, searchParams, readOnly = false }) {
	const formElements = [], tabColumns = {};
	for (const tab in tabs) tabColumns[tab] = [];
	for (const column of columns) {
		const fieldType = column.type;
		if (column.label === null) continue;
		const { field, label, tab } = column;
		const otherProps = {};
		if (column.options) otherProps.options = column.options;
		if (column.dependsOn) otherProps.dependsOn = column.dependsOn;
		const Component = fieldMappers[fieldType];
		if (!Component || column.hideInAddGrid && id === "0") continue;
		(tab && tabs[tab] ? tabColumns[tab] : formElements).push({
			Component,
			field,
			label,
			column: {
				...column,
				readOnly: readOnly || searchParams.has("showRelation") || column.readOnly
			},
			otherProps
		});
	}
	const tabsData = [];
	for (const tabColumn in tabColumns) tabsData.push({
		key: tabColumn,
		title: tabs[tabColumn],
		items: tabColumns[tabColumn]
	});
	return {
		formElements,
		tabColumns: tabsData
	};
};
const FormLayout = ({ model, form, data, combos, onChange, lookups, id: displayId, fieldConfigs, mode, handleSubmit, readOnly = false, canSubmit = !readOnly }) => {
	const isAdd = utils.emptyIdValues.includes(displayId);
	const { autoStep = false } = model.formConfig || {};
	const { formElements, tabColumns, showTabs, showGrouped } = React.useMemo(() => {
		const tabbedMode = model.formConfig?.showTabbed;
		const showTabs = tabbedMode === true;
		const showGrouped = tabbedMode === "group" || tabbedMode !== true && tabbedMode !== "group" && model.formConfig?.showGrouped === true;
		const searchParams = new URLSearchParams(window.location.search);
		const tabs = showTabs || showGrouped ? model.tabs : {};
		const { formElements, tabColumns } = getFormConfig({
			columns: model.columns,
			tabs,
			id: displayId,
			searchParams,
			readOnly
		});
		const hasTabColumns = tabColumns.length > 0;
		const showTabbedLayout = showTabs && hasTabColumns;
		return {
			formElements,
			tabColumns,
			showTabs: showTabbedLayout,
			showGrouped: !showTabbedLayout && showGrouped && hasTabColumns
		};
	}, [
		model,
		displayId,
		readOnly
	]);
	const estimatedHeight = Math.max(1, (formElements.length + tabColumns.reduce((rows, { items }) => rows + items.length, 0)) * rowHeight);
	const tallerThanScreen = useMediaQuery(`(max-height: ${estimatedHeight}px)`, void 0, { getInitialValueInEffect: false });
	const stepGroups = showGrouped && autoStep && tallerThanScreen && tabColumns.length >= minimumStepperSections;
	const renderSteps = showTabs || stepGroups;
	return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(RenderColumns, {
		isAdd,
		formElements,
		model,
		form,
		data,
		onChange,
		combos,
		lookups,
		fieldConfigs,
		mode
	}), /* @__PURE__ */ jsxs("div", {
		style: { marginTop: renderSteps ? sectionMarginTop : 0 },
		children: [renderSteps && /* @__PURE__ */ jsx(RenderSteps, {
			tabColumns,
			model,
			form,
			data,
			onChange,
			combos,
			lookups,
			fieldConfigs,
			mode,
			handleSubmit,
			canSubmit,
			compact: stepGroups
		}), showGrouped && !stepGroups && /* @__PURE__ */ jsx(RenderGroups, {
			isAdd,
			tabColumns,
			model,
			form,
			data,
			onChange,
			combos,
			lookups,
			fieldConfigs,
			mode
		})]
	})] });
};

// src/lib/components/Form/ChildGrid.js
/**
* Memoized ChildGrid Component
* @param {Object} params - Parameters for rendering the child grid
* @param {string} params.relation - Name of the related model
* @param {Object} params.parentFilters - Filters to apply to the parent
* @param {Object} [params.extraParams] - Extra request parameters merged into the child grid's list/export calls
* @param {Object} params.parent - Parent data
* @param {Object} params.where - Conditions for the grid
* @param {Array} params.models - List of available models
* @param {boolean} [params.readOnly] - Renders the child grid read-only
* @param {boolean} [params.disableCellRedirect] - Disables the default row-click navigation
* @param {Function} [params.onCellClick] - Cell click handler
* @param {Object} [params.gridStyle] - Style applied to the child grid container (also toggles fill-height layout)
* @param {boolean} [params.showHeaderFilters] - Overrides the model's showHeaderFilters setting for this child grid
* @param {Object} [params.childGridClassName] - CSS class forwarded to the child grid
*/
const ChildGrid = memo(({ relation, parentFilters, extraParams, parent, where, models, readOnly, disableCellRedirect, onCellClick, gridStyle, showHeaderFilters, childGridClassName }) => {
	const modelConfigOfChildGrid = models.find(({ name }) => name === relation);
	const ChildModel = React$1.useMemo(() => {
		if (!modelConfigOfChildGrid) return null;
		const overrides = {
			hideBreadcrumb: true,
			...showHeaderFilters !== void 0 && { showHeaderFilters }
		};
		if (modelConfigOfChildGrid instanceof UiModel) return Object.assign(Object.create(Object.getPrototypeOf(modelConfigOfChildGrid)), modelConfigOfChildGrid, overrides);
		return new UiModel({
			...modelConfigOfChildGrid,
			...overrides
		});
	}, [modelConfigOfChildGrid, showHeaderFilters]);
	if (!ChildModel) return null;
	return /* @__PURE__ */ jsx(ChildModel.Grid, {
		model: ChildModel,
		readOnly,
		parentFilters,
		parent,
		relationName: relation,
		where,
		isChildGrid: true,
		extraParams,
		disableCellRedirect,
		onCellClick,
		gridStyle,
		className: childGridClassName
	});
});

// src/lib/components/Form/CustomTabPanel.js
function CustomTabPanel(props) {
	const { children, value, index, fillHeight, ...other } = props;
	const isActive = value === index;
	return /* @__PURE__ */ jsx("div", {
		role: "tabpanel",
		hidden: !isActive,
		id: `simple-tabpanel-${index}`,
		"aria-labelledby": `simple-tab-${index}`,
		style: fillHeight && isActive ? {
			display: "flex",
			flexDirection: "column",
			flex: 1,
			minHeight: 0
		} : void 0,
		...other,
		children: isActive && /* @__PURE__ */ jsx("div", {
			style: fillHeight ? {
				flex: 1,
				minHeight: 0,
				display: "flex",
				flexDirection: "column"
			} : { padding: 24 },
			children
		})
	});
}

// src/lib/components/Form/relations.js
function a11yProps(index) {
	return {
		id: `simple-tab-${index}`,
		"aria-controls": `simple-tabpanel-${index}`
	};
}
const EMPTY_WHERE$1 = [];
/**
* Relations component using Mantine Tabs
* Renders a tab for each relation, and a ChildGrid in each panel
* @param {Object} props
* @param {string[]} props.relations - Names of the related models to render as tabs
* @param {Object} props.parent - Parent row data, passed through to each child grid
* @param {Array} [props.where] - Conditions applied to every child grid
* @param {Array} props.models - List of available models (matched against `relations` by name)
* @param {Object} props.relationFilters - Per-relation filters, keyed by relation name (required - indexed directly without a fallback)
* @param {boolean} [props.readOnly] - Renders every child grid read-only
* @param {boolean} [props.disableCellRedirect] - Disables the default row-click navigation on every child grid
* @param {Function} [props.onCellClick] - Cell click handler, forwarded to every child grid
* @param {Object} [props.childGridStyle] - Style applied to every child grid container; also enables fill-height tab panels
* @param {boolean} [props.showChildHeaderFilters] - Overrides showHeaderFilters on every child grid
* @param {Object} [props.extraParams] - Extra request parameters merged into every child grid's list/export calls
* @param {Object} [props.childGridClassName] - CSS class forwarded to every child grid
* @param {Function} [props.tTranslate] - Translation function used for tab labels
* @param {Object} [props.tOpts] - Options passed to tTranslate
*/
const Relations = React$1.memo(({ relations, parent, where = EMPTY_WHERE$1, models, relationFilters, readOnly, disableCellRedirect, onCellClick, childGridStyle, showChildHeaderFilters, extraParams, childGridClassName, tTranslate = (key) => key, tOpts = {} }) => {
	const [tabIndex, setTabIndex] = useState(0);
	const fillHeight = !!childGridStyle;
	return /* @__PURE__ */ jsx(ThemeBoundary, { children: /* @__PURE__ */ jsxs("div", {
		style: {
			width: "100%",
			minWidth: 0,
			marginTop: 16,
			...fillHeight && {
				display: "flex",
				flexDirection: "column",
				height: "100%",
				minHeight: 0
			}
		},
		children: [/* @__PURE__ */ jsx(Tabs, {
			value: String(tabIndex),
			onChange: (next) => setTabIndex(Number(next)),
			children: /* @__PURE__ */ jsx(Tabs.List, {
				"aria-label": "relations tabs",
				style: {
					overflowX: "auto",
					flexWrap: "nowrap"
				},
				children: relations.map((relation, idx) => {
					const modelConfigOfChildGrid = models.find(({ name }) => name === relation) || {};
					const label = modelConfigOfChildGrid.listTitle || modelConfigOfChildGrid.title || relation;
					return /* @__PURE__ */ jsx(Tabs.Tab, {
						value: String(idx),
						...a11yProps(idx),
						children: tTranslate(label, tOpts)
					}, relation);
				})
			})
		}), relations.map((relation, idx) => /* @__PURE__ */ jsx(CustomTabPanel, {
			value: tabIndex,
			index: idx,
			fillHeight,
			children: /* @__PURE__ */ jsx(ChildGrid, {
				readOnly,
				relation,
				models,
				parentFilters: relationFilters[relation] || [],
				parent,
				where,
				disableCellRedirect,
				onCellClick,
				gridStyle: childGridStyle,
				showHeaderFilters: showChildHeaderFilters,
				extraParams,
				childGridClassName
			}, relation)
		}, relation))]
	}) });
});

// src/lib/components/Form/Form.js
const defaultFieldConfigs = {};
const DEFAULT_RELATION_FILTERS = {};
const DEFAULT_PERMISSIONS = {};
const DEFAULT_BASE_SAVE_DATA = {};
const consts = {
	object: "object",
	function: "function",
	baseData: "baseData",
	string: "string",
	create: "Create",
	copy: "Copy",
	edit: "Edit",
	number: "number",
	save: "save",
	saveAndClose: "saveAndClose",
	loadIdIndex: 1,
	editIdIndex: 0
};
const Form = ({ model, api, models, relationFilters = DEFAULT_RELATION_FILTERS, permissions = DEFAULT_PERMISSIONS, Layout = FormLayout, baseSaveData = DEFAULT_BASE_SAVE_DATA, style, readOnly, beforeSubmit, deletePromptText, detailPanelId = null, onCancel, onSaveSuccess }) => {
	const formTitle = model.formTitle || model.title;
	const { translate, tOpts, tTranslate } = useModelTranslation(model);
	const { navigate, getParams, useParams, pathname } = useRouter();
	const { relations = [] } = model;
	const { stateData, buildUrl, setPageTitle } = useStateContext();
	const params = useParams() || getParams;
	const { id: idWithOptions = "" } = params;
	const id = detailPanelId || idWithOptions.split("-")[consts.editIdIndex];
	const searchParams = new URLSearchParams(window.location.search);
	const baseDataFromParams = searchParams.has(consts.baseData) && searchParams.get(consts.baseData);
	if (baseDataFromParams) {
		const parsedData = JSON.parse(baseDataFromParams);
		if (typeof parsedData === consts.object && parsedData !== null) baseSaveData = {
			...baseSaveData,
			...parsedData
		};
	}
	const [isLoading, setIsLoading] = useState(true);
	const [data, setData] = useState({});
	const [lookups, setLookups] = useState({});
	const [isDeleting, setIsDeleting] = useState(false);
	const closeAfterSave = useRef(false);
	const recordSignal = useRef(null);
	const [submittingAction, setSubmittingAction] = useState(null);
	const snackbar = useSnackbar();
	const [activeStep, setActiveStep] = useState(0);
	const activeStepContextValue = useMemo(() => ({
		activeStep,
		setActiveStep
	}), [activeStep, setActiveStep]);
	const [isDiscardDialogOpen, setIsDiscardDialogOpen] = useState(false);
	const [deleteError, setDeleteError] = useState(null);
	const [errorMessage, setErrorMessage] = useState("");
	const userData = stateData.userData || {};
	const fieldConfigs = typeof model.applyFieldConfig === consts.function ? model.applyFieldConfig({
		data,
		lookups,
		userData
	}) : defaultFieldConfigs;
	const gridApi = buildUrl(model.api);
	const mode = idWithOptions.includes("-") && idWithOptions.split("-")[0] === "0" ? "copy" : "";
	const modelPermissions = getModelPermissions({
		userData,
		model,
		permissions
	});
	const isNew = utils.emptyIdValues.includes(id);
	const access = getRecordAccess({
		permissions: modelPermissions,
		record: data,
		isNew,
		mode,
		readOnly: Boolean(readOnly || model.readOnly || searchParams.has("showRelation"))
	});
	const { hideBreadcrumb = false, navigateBack, actions: actionsMode = "grid" } = model;
	const showFormActions = actionsMode === "form" || actionsMode === "both";
	const canClose = navigateBack !== false && !detailPanelId;
	const handleNavigation = useCallback(() => {
		let navigatePath;
		switch (typeof navigateBack) {
			case consts.function:
				navigatePath = navigateBack({
					params,
					searchParams: currentSearchParams(),
					data
				});
				break;
			case consts.number:
			case consts.string:
				navigatePath = navigateBack;
				break;
			default: {
				navigatePath = pathname.substring(0, pathname.lastIndexOf("/"));
				const listStateId = currentSearchParams().get("ls");
				if (listStateId) navigatePath += `?${"ls"}=${encodeURIComponent(listStateId)}`;
				break;
			}
		}
		navigate(navigatePath);
	}, [
		navigateBack,
		navigate,
		params,
		data,
		pathname
	]);
	const navigateToRecord = useCallback((recordId) => {
		const basePath = pathname.substring(0, pathname.lastIndexOf("/") + 1);
		const listStateId = currentSearchParams().get("ls");
		const listState = listStateId ? `?${"ls"}=${encodeURIComponent(listStateId)}` : "";
		navigate(`${basePath}${recordId}${listState}`);
	}, [pathname, navigate]);
	const savedRecordId = useCallback((response) => {
		if (typeof model.getSavedRecordId === consts.function) return model.getSavedRecordId(response);
		const record = response?.data || response?.record || response;
		if (/^[1-9]\d*$/.test(String(record))) return record;
		if (!record || typeof record !== consts.object) return null;
		return record[model.idProperty] ?? record.Id ?? record.id ?? null;
	}, [model]);
	const initialValues = useMemo(() => isNew ? {
		...model.initialValues,
		...data,
		...baseSaveData
	} : {
		...baseSaveData,
		...model.initialValues,
		...data
	}, [
		model.initialValues,
		data,
		id,
		baseSaveData,
		isNew
	]);
	const formApi = api || gridApi;
	const idToLoad = useMemo(() => {
		if (detailPanelId) return detailPanelId;
		const options = idWithOptions.split("-");
		return options.length > 1 ? options[consts.loadIdIndex] : id;
	}, [
		detailPanelId,
		idWithOptions,
		id
	]);
	const loadRecord = useCallback(async (signal) => {
		setIsLoading(true);
		try {
			const data = await getRecord({
				api: formApi,
				model,
				id: idToLoad,
				signal
			});
			if (!signal.aborted) setActiveRecord(data);
		} catch (error) {
			if (!signal.aborted) errorOnLoad(error);
		} finally {
			if (!signal.aborted) setIsLoading(false);
		}
	}, [
		formApi,
		model,
		idToLoad,
		idWithOptions
	]);
	useEffect(() => {
		const controller = new AbortController();
		recordSignal.current = controller.signal;
		loadRecord(controller.signal);
		return () => controller.abort();
	}, [
		id,
		idToLoad,
		model,
		formApi,
		loadRecord
	]);
	const validationSchema = useMemo(() => model.getValidationSchema({
		id,
		tTranslate,
		tOpts
	}), [
		id,
		model,
		translate,
		tOpts,
		tTranslate
	]);
	const form = useModelForm({
		initialValues,
		validationSchema,
		validateOnBlur: model?.validateOnBlur ?? false,
		onSubmit: async (values, { resetForm }) => {
			const signal = recordSignal.current;
			if (!access.canSave || !signal || signal.aborted) return;
			Object.keys(values).forEach((key) => {
				if (typeof values[key] === consts.string) values[key] = values[key].trim();
			});
			for (const { field, type } of model.columns) {
				if (type !== consts.number || values[field] === void 0) continue;
				const number = values[field] === null || values[field] === "" ? null : Number(values[field]);
				values[field] = Number.isFinite(number) ? number || 0 : null;
			}
			return saveRecord({
				id,
				api: gridApi,
				values,
				model
			}).then((success) => {
				if (!success) return;
				if (model.reloadOnSave && !signal.aborted) return window.location.reload();
				if (typeof onSaveSuccess === consts.function) onSaveSuccess();
				const message = success.info ? success.info : `Record ${isNew ? "Added" : "Updated"} Successfully.`;
				snackbar.showMessage(tTranslate(message, tOpts));
				if (signal.aborted) return;
				if (closeAfterSave.current && canClose) {
					handleNavigation();
					return;
				}
				resetForm({ values });
				if (isNew && canClose) {
					const recordId = savedRecordId(success);
					if (recordId) navigateToRecord(recordId);
					else handleNavigation();
					return;
				}
				setData((previous) => ({
					...previous,
					...values
				}));
			}).catch((err) => {
				snackbar.showErrorCode(ERROR_CODES.AN_ERROR_OCCURRED, tTranslate(err?.message, tOpts));
				if (model.reloadOnSave && !signal.aborted) resetForm();
			});
		}
	});
	const handleDiscardChanges = useCallback(() => {
		setIsDiscardDialogOpen(false);
		if (typeof onCancel === consts.function) onCancel();
		if (navigateBack !== false) handleNavigation();
		else form.resetForm();
	}, [
		form,
		onCancel,
		navigateBack,
		handleNavigation
	]);
	const errorOnLoad = useCallback((error) => {
		setIsLoading(false);
		snackbar.showErrorCode(ERROR_CODES.LOAD_FAILED, tTranslate(error?.message, tOpts));
		handleNavigation();
	}, [
		snackbar,
		handleNavigation,
		tTranslate,
		tOpts
	]);
	const setActiveRecord = function({ id, record, lookups }) {
		const isCopy = idWithOptions.indexOf("-") > -1;
		const isNew = !id || id === "0";
		const pageTitle = isNew ? consts.create : isCopy ? consts.copy : consts.edit;
		const linkColumn = isNew ? "" : record[model.linkColumn];
		const breadcrumbs = [{ text: model.breadCrumbs }, { text: pageTitle }];
		if (isCopy) record[model.linkColumn] = "";
		model.columns.forEach((item) => {
			if (item.skipCopy && isCopy) record[item.field] = "";
		});
		form.resetForm({ values: isNew || isCopy ? {
			...model.initialValues,
			...record,
			...baseSaveData
		} : {
			...baseSaveData,
			...model.initialValues,
			...record
		} });
		setData(record);
		setLookups(lookups);
		setIsLoading(false);
		if (linkColumn !== "") breadcrumbs.push({ text: linkColumn });
		setPageTitle({
			showBreadcrumbs: true,
			breadcrumbs
		});
	};
	const handleFormCancel = useCallback((event) => {
		if (form.dirty && access.canSave) setIsDiscardDialogOpen(true);
		else {
			if (typeof onCancel === consts.function) onCancel();
			if (navigateBack !== false) handleNavigation();
		}
		event.preventDefault();
	}, [
		form.dirty,
		access.canSave,
		onCancel,
		navigateBack,
		handleNavigation
	]);
	const handleDelete = useCallback(async () => {
		if (!access.canDelete) return;
		try {
			setIsDeleting(true);
			if (await deleteRecord({
				id,
				api: api || model.api,
				model
			}) === true) {
				snackbar.showMessage(tTranslate("Record Deleted Successfully.", tOpts));
				if (navigateBack !== false) handleNavigation();
			}
		} catch (error) {
			snackbar.showErrorCode(ERROR_CODES.DELETE_FAILED, tTranslate(error?.message, tOpts));
		} finally {
			setIsDeleting(false);
		}
	}, [
		access.canDelete,
		id,
		api,
		model,
		snackbar,
		navigateBack,
		handleNavigation,
		tTranslate,
		tOpts
	]);
	const handleCopy = useCallback(() => {
		if (!access.canCopy) return;
		const basePath = pathname.substring(0, pathname.lastIndexOf("/") + 1);
		navigate(`${basePath}0-${id}`);
	}, [
		access.canCopy,
		pathname,
		id,
		navigate
	]);
	const clearError = () => {
		setErrorMessage(null);
		setIsDeleting(false);
	};
	const handleChange = useCallback((e) => {
		const { name, value } = e.target;
		setData({
			...data,
			[name]: value
		});
	}, [data]);
	const handleSubmit = useCallback(async (e, { close = false } = {}) => {
		if (e?.type === "submit" && e.target !== e.currentTarget) return;
		if (e) e.preventDefault();
		if (!access.canSave || form.isSubmitting) return;
		const signal = recordSignal.current;
		closeAfterSave.current = close;
		setSubmittingAction(close ? consts.saveAndClose : consts.save);
		form.setSubmitting(true);
		try {
			if (typeof beforeSubmit === consts.function) await beforeSubmit({
				form,
				model
			});
			if (signal.aborted) return;
			const errors = await form.validateForm();
			if (signal.aborted) return;
			if (Object.keys(errors).length > 0) form.setTouched(Object.keys(errors).reduce((acc, key) => {
				acc[key] = true;
				return acc;
			}, {}), false);
			else await form.submitForm();
			const fieldName = model.columns.find((col) => errors[col.field])?.field || Object.keys(errors)[0];
			const errorMessage = errors[fieldName];
			if (errorMessage) snackbar.showError(errorMessage, null, "error");
			const fieldConfig = model.columns.find((column) => column.field === fieldName) || {};
			if (fieldConfig.tab) setActiveStep(Object.keys(model.tabs).indexOf(fieldConfig.tab));
		} finally {
			closeAfterSave.current = false;
			form.setSubmitting(false);
			setSubmittingAction(null);
		}
	}, [
		access.canSave,
		beforeSubmit,
		form,
		model,
		snackbar,
		setActiveStep
	]);
	const breadcrumbs = [{ text: tTranslate(formTitle, tOpts) }, { text: id === "0" ? tTranslate("New", tOpts) : tTranslate("Update", tOpts) }];
	const showRelations = Number(id) !== 0 && Boolean(relations.length);
	const deleteRecordName = model.linkColumn ? data[model.linkColumn] : void 0;
	const { showPageTitle = true } = model;
	const stickyActions = useCallback((node) => {
		if (!node) return;
		for (let parent = node.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
			const { overflowY } = getComputedStyle(parent);
			if (overflowY === "auto" || overflowY === "scroll") {
				node.style.setProperty("--df-form-actions-top", "0px");
				return;
			}
		}
	}, []);
	const showCopyButton = showFormActions && access.canCopy;
	const showDeleteButton = showFormActions && access.canDelete;
	const hasFormHeaderActions = showCopyButton || showDeleteButton;
	return /* @__PURE__ */ jsxs(ThemeBoundary, { children: [showPageTitle && /* @__PURE__ */ jsx(PageTitle_default, {
		navigate,
		title: formTitle,
		showBreadcrumbs: !hideBreadcrumb,
		breadcrumbs,
		model,
		enableBackButton: navigateBack !== void 0
	}), /* @__PURE__ */ jsx(ActiveStepContext.Provider, {
		value: activeStepContextValue,
		children: /* @__PURE__ */ jsxs(Paper, {
			p: 16,
			shadow: "xs",
			style,
			children: [
				isLoading ? /* @__PURE__ */ jsx(Center, {
					py: 32,
					children: /* @__PURE__ */ jsx(Loader, {})
				}) : /* @__PURE__ */ jsxs("form", {
					className: "df-form",
					onSubmit: handleSubmit,
					noValidate: true,
					inert: form.isSubmitting,
					"aria-busy": form.isSubmitting,
					children: [/* @__PURE__ */ jsxs(Group, {
						className: "df-form-actions",
						ref: stickyActions,
						justify: "flex-end",
						children: [
							showCopyButton && /* @__PURE__ */ jsx(Button, {
								variant: "filled",
								color: "blue",
								disabled: form.isSubmitting,
								onClick: handleCopy,
								children: tTranslate("Copy", tOpts)
							}),
							showDeleteButton && /* @__PURE__ */ jsx(Button, {
								variant: "filled",
								color: "red.8",
								disabled: form.isSubmitting,
								onClick: () => setIsDeleting(true),
								children: tTranslate("Delete", tOpts)
							}),
							showFormActions && hasFormHeaderActions && /* @__PURE__ */ jsx(Divider, { orientation: "vertical" }),
							access.canSave && /* @__PURE__ */ jsx(Button, {
								variant: canClose ? "outline" : "filled",
								type: "submit",
								color: "green",
								disabled: form.isSubmitting,
								loading: submittingAction === consts.save,
								children: tTranslate("Save", tOpts)
							}),
							access.canSave && canClose && /* @__PURE__ */ jsx(Button, {
								variant: "filled",
								type: "button",
								color: "green",
								disabled: form.isSubmitting,
								loading: submittingAction === consts.saveAndClose,
								onClick: (event) => handleSubmit(event, { close: true }),
								children: tTranslate("Save & Close", tOpts)
							}),
							/* @__PURE__ */ jsx(Button, {
								variant: "filled",
								type: "button",
								color: "red",
								disabled: form.isSubmitting,
								onClick: handleFormCancel,
								children: tTranslate("Cancel", tOpts)
							})
						]
					}), /* @__PURE__ */ jsx(Layout, {
						model,
						form,
						data,
						fieldConfigs,
						onChange: handleChange,
						lookups,
						id,
						handleSubmit,
						mode,
						readOnly: access.fieldsReadOnly || form.isSubmitting,
						canSubmit: access.canSave && !form.isSubmitting
					})]
				}),
				errorMessage && /* @__PURE__ */ jsxs(ConfirmDialog, {
					open: !!errorMessage,
					onConfirm: clearError,
					onCancel: clearError,
					title: "Info",
					hideCancelButton: true,
					children: [" ", errorMessage]
				}),
				/* @__PURE__ */ jsx(ConfirmDialog, {
					open: isDiscardDialogOpen,
					onConfirm: handleDiscardChanges,
					onCancel: () => setIsDiscardDialogOpen(false),
					title: tTranslate("Changes not saved", tOpts),
					okText: tTranslate("Discard", tOpts),
					cancelText: tTranslate("Continue", tOpts),
					children: tTranslate("Would you like to continue to edit or discard changes?", tOpts)
				}),
				/* @__PURE__ */ jsx(ConfirmDialog, {
					open: isDeleting,
					onConfirm: handleDelete,
					onCancel: () => {
						setIsDeleting(false);
						setDeleteError(null);
					},
					title: deleteError ? tTranslate("Error Deleting Record", tOpts) : tTranslate("Confirm Delete", tOpts),
					children: deletePromptText ? deletePromptText : /* @__PURE__ */ jsxs(Fragment$1, { children: [
						tTranslate("Are you sure you want to delete", tOpts),
						" ",
						deleteRecordName && /* @__PURE__ */ jsx(Tooltip, {
							label: deleteRecordName,
							withArrow: true,
							children: /* @__PURE__ */ jsx("span", { children: String(deleteRecordName).length > 30 ? `${String(deleteRecordName).slice(0, 30)}...` : deleteRecordName })
						}),
						"?"
					] })
				}),
				showRelations ? /* @__PURE__ */ jsx(Relations, {
					readOnly: access.relationsReadOnly,
					models,
					relationFilters,
					relations,
					parent: model.name || model.title || "",
					tTranslate,
					tOpts
				}) : null
			]
		})
	})] });
};

// src/lib/components/ViewTabs.js
function ViewTabs({ options, value, onChange, grow, color = "var(--mantine-color-text)", className, style, iconPosition = "start", compact = false, "aria-label": label }) {
	const visible = options.filter((item) => item && !item.hidden);
	const active = visible.findIndex((item) => item.value === value);
	const stacked = iconPosition === "top";
	return /* @__PURE__ */ jsx(ThemeBoundary, { children: /* @__PURE__ */ jsx(Tabs, {
		value: active < 0 ? null : String(active),
		color,
		className,
		style,
		styles: {
			tabLabel: {
				flex: "0 1 auto",
				minWidth: 0,
				overflow: "hidden",
				textOverflow: "ellipsis"
			},
			...stacked && { tabSection: { marginInlineEnd: 0 } }
		},
		onChange: (index) => {
			const item = index == null ? null : visible[Number(index)];
			if (item && !item.disabled && item.value !== value) onChange?.(item.value);
		},
		children: /* @__PURE__ */ jsx(Tabs.List, {
			grow,
			"aria-label": label,
			style: {
				flexWrap: "nowrap",
				overflowX: "auto"
			},
			children: visible.map((item, index) => /* @__PURE__ */ jsx(Tabs.Tab, {
				value: String(index),
				disabled: item.disabled,
				...item.id && { id: item.id },
				"aria-controls": item.panelId,
				leftSection: item.icon,
				className: item.className,
				style: {
					minHeight: compact ? 36 : 48,
					flexShrink: grow ? 1 : 0,
					minWidth: 0,
					justifyContent: "center",
					...compact && { padding: "0.25rem 0.625rem" },
					textTransform: "uppercase",
					fontWeight: 500,
					letterSpacing: "0.02857em",
					fontSize: compact ? "var(--mantine-font-size-xs)" : "var(--mantine-font-size-sm)",
					color: index === active ? void 0 : "var(--mantine-color-dimmed)",
					...stacked && {
						flexDirection: "column",
						gap: 4
					}
				},
				onFocus: (event) => event.currentTarget.scrollIntoView?.({
					block: "nearest",
					inline: "nearest"
				}),
				children: item.label
			}, optionKey(item)))
		})
	}) });
}

// src/lib/components/Grid/ChildGridTabs.js
const EMPTY_WHERE = [];
/**
* Child grid tabs for a parent *grid* - the `relations: { items: [...] }` form, resolved into
* model.relationItems and rendered below the parent grid once a row is selected (see GridBase).
*
* Kept separate from Form/relations' Relations, which serves the legacy `relations: ['Name']` array
* form on a form page. The two look alike but their `parent` differs - a selected row here, the
* parent model's name there - so this one can branch on it and that one can't.
*
* The tab strip always renders: which relations exist stays visible even with no row selected, or
* with the panel dragged all the way shut, so the available tabs are always discoverable.
*
* @param {Object} props
* @param {string[]} props.relations - Names of the related models to render as tabs
* @param {Object} props.models - Resolved relation models (matched against `relations` by name)
* @param {Object|null} props.parent - The selected parent row; null renders `emptyMessage` in place of the grids
* @param {Object} props.relationFilters - Per-relation filters, keyed by relation name
* @param {Array} [props.where] - Conditions applied to every child grid
* @param {boolean} [props.readOnly] - Renders every child grid read-only
* @param {boolean} [props.disableCellRedirect] - Disables the default row-click navigation
* @param {Function} [props.onCellClick] - Cell click handler, forwarded to every child grid
* @param {Object} [props.childGridStyle] - Style applied to every child grid container; also enables fill-height tab panels
* @param {boolean} [props.showChildHeaderFilters] - Overrides showHeaderFilters on every child grid
* @param {Object} [props.extraParams] - Extra request parameters merged into every child grid's list/export calls
* @param {Object} [props.childGridClassName] - CSS class forwarded to every child grid
* @param {boolean} [props.collapsed] - Set by GridBase once the splitter is dragged down to the tab strip; drops the panels
* @param {Function} [props.onExpandRequest] - Called when a tab is picked while collapsed, so the caller can reopen the panel
* @param {React.ReactNode} [props.emptyMessage] - Shown in place of the child grids when no row is selected
* @param {Function} [props.tTranslate] - Translation function used for tab labels
* @param {Object} [props.tOpts] - Options passed to tTranslate
*/
const ChildGridTabs = React$1.memo(({ relations, models, parent, relationFilters, where = EMPTY_WHERE, readOnly, disableCellRedirect, onCellClick, childGridStyle, showChildHeaderFilters, extraParams, childGridClassName, collapsed = false, onExpandRequest, emptyMessage, tTranslate = (key) => key, tOpts = {} }) => {
	const [tabIndex, setTabIndex] = useState(0);
	const handleChange = (newValue) => {
		setTabIndex(newValue);
		if (collapsed) onExpandRequest?.();
	};
	const showPanels = !collapsed && !!parent;
	const fillHeight = !!childGridStyle && showPanels;
	return /* @__PURE__ */ jsxs("div", {
		style: {
			width: "100%",
			minWidth: 0,
			...fillHeight && {
				display: "flex",
				flexDirection: "column",
				height: "100%",
				minHeight: 0
			}
		},
		children: [/* @__PURE__ */ jsx(ViewTabs, {
			"aria-label": "child grid tabs",
			compact: true,
			value: collapsed ? null : tabIndex,
			onChange: handleChange,
			options: relations.map((relation, idx) => {
				const child = models.find(({ name }) => name === relation);
				const attributes = a11yProps(idx);
				return {
					key: relation,
					value: idx,
					label: tTranslate(child?.listTitle || child?.title || relation, tOpts),
					id: attributes.id,
					panelId: attributes["aria-controls"]
				};
			})
		}), showPanels ? relations.map((relation, idx) => /* @__PURE__ */ jsx(CustomTabPanel, {
			value: tabIndex,
			index: idx,
			fillHeight,
			children: /* @__PURE__ */ jsx(ChildGrid, {
				relation,
				models,
				parent,
				parentFilters: relationFilters?.[relation] || [],
				where,
				readOnly,
				disableCellRedirect,
				onCellClick,
				gridStyle: childGridStyle,
				showHeaderFilters: showChildHeaderFilters,
				extraParams,
				childGridClassName
			})
		}, relation)) : !collapsed && /* @__PURE__ */ jsx("div", {
			style: { padding: 24 },
			children: emptyMessage
		})]
	});
});

// \0@oxc-project+runtime@0.160.0/helpers/esm/typeof.js
function _typeof(o) {
	"@babel/helpers - typeof";
	return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o) {
		return typeof o;
	} : function(o) {
		return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
	}, _typeof(o);
}

// \0@oxc-project+runtime@0.160.0/helpers/esm/toPrimitive.js
function toPrimitive(t, e) {
	if ("object" != _typeof(t) || !t) return t;
	var r;
	if ("undefined" != typeof Symbol && void 0 !== (r = t[Symbol.toPrimitive])) {
		var i = r.call(t, e || "default");
		if ("object" != _typeof(i)) return i;
		throw new TypeError("@@toPrimitive must return a primitive value.");
	}
	return ("string" === e ? String : Number)(t);
}

// \0@oxc-project+runtime@0.160.0/helpers/esm/toPropertyKey.js
function toPropertyKey(t) {
	var i = toPrimitive(t, "string");
	return "symbol" == _typeof(i) ? i : i + "";
}

// \0@oxc-project+runtime@0.160.0/helpers/esm/defineProperty.js
function _defineProperty(e, r, t) {
	return (r = toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
		value: t,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[r] = t, e;
}

// src/lib/components/Grid/ui-models.js
const regexConfig = {
	password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,50}$/,
	nonAlphaNumeric: /[^a-zA-Z0-9]/g,
	compareValidatorRegex: /^compare:(.+)$/,
	notEqualValidatorRegex: /^notEqual:([^:]+)(?::(.+))?$/,
	email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
};
const validationMessageTemplates = {
	required: "${label}: required",
	requiredSelectOption: "${label}: select at least one option",
	requiredSelect: "${label}: required",
	minChars: "${label}: minimum ${min} characters",
	maxChars: "${label}: maximum ${max} characters",
	passwordInvalid: "${label}: invalid password",
	passwordPolicy: "${label}: must contain lowercase, uppercase, digit, and special character",
	emailInvalid: "${label}: invalid email format",
	requiredNumber: "${label}: required",
	minNumber: "${label}: minimum value is ${min}",
	maxNumber: "${label}: maximum value is ${max}",
	mustMatch: "${label}: must match ${compareLabel}",
	notEqual: "${label}: must not be the same as ${compareLabel}"
};
const defaultValidationTranslationKeyPrefix = "validation";
/**
* Resolves a validation message for a rule.
*
* Builds the key `<defaultValidationTranslationKeyPrefix>.<rule>` and looks it
* up via the provided i18next `t` function with the built-in English template as
* the `defaultValue`. The resolved string is then processed through `replaceTags`
* to substitute any `${token}` placeholders from `params`.
*
* @param {string} rule Validation rule key (must exist in validationMessageTemplates).
* @param {Object} params Token map used to format the message (e.g. { label, min, max }).
* @param {Function} [t] Optional i18next t() function for i18n lookup.
* @returns {string}
*/
const resolveValidationMessage = (rule, params, t) => {
	const template = validationMessageTemplates[rule];
	const key = `${defaultValidationTranslationKeyPrefix}.${rule}`;
	const translated = typeof t === "function" ? t(key, { defaultValue: template }) : template;
	return utils.replaceTags(translated, params);
};
const isValidNumericValue = (value) => value !== void 0 && value !== "" && !isNaN(Number(value));
const customStyle = {};
const showRowsSelected = true;
const defaultValueConfigs = {
	"string": "",
	"boolean": false,
	"radio": false,
	"oneToMany": ""
};
var UiModel = class UiModel {
	constructor(modelConfig) {
		_defineProperty(this, "Form", ({ ...props }) => {
			return /* @__PURE__ */ jsx(Form, {
				model: this,
				Layout: this.Layout,
				...props
			});
		});
		_defineProperty(this, "Grid", ({ ...props }) => {
			return /* @__PURE__ */ jsx(GridBase, {
				model: this,
				showRowsSelected,
				...props
			});
		});
		_defineProperty(this, "ChildGrid", (props) => {
			return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(GridBase, {
				model: this,
				...props,
				customStyle,
				showRowsSelected
			}), /* @__PURE__ */ jsx(Divider, { mt: "md" })] });
		});
		_defineProperty(this, "ChildGrids", (props) => {
			if (!this.relationItems?.length) return null;
			const relations = this.relationItems.map((childModel) => childModel.name);
			return /* @__PURE__ */ jsx(ChildGridTabs, {
				relations,
				models: this.relationItems,
				...props
			});
		});
		const { title = "" } = modelConfig;
		let { api, idProperty = api + "Id" } = modelConfig;
		const module = "module" in modelConfig ? modelConfig.module : title.replace(/[^\w\s]/gi, "");
		if (!api) {
			api = `${title.replaceAll(regexConfig.nonAlphaNumeric, "-").toLowerCase()}`;
			idProperty = title.replaceAll(" ", "") + "Id";
		}
		const defaultValues = { ...modelConfig.defaultValues };
		const name = module || title;
		Object.assign(this, {
			standard: true,
			name,
			permissions: { ...UiModel.defaultPermissions },
			idProperty,
			linkColumn: `${name}Name`,
			overrideFileName: title,
			preferenceId: name,
			tableName: name,
			module,
			...modelConfig,
			api
		});
		this._applyColumnDefaults();
		this.columnVisibilityModel = this._getColumnVisibilityModel();
		this.defaultValues = this._getDefaultValues(defaultValues);
		this.relationItems = this._resolveRelationItems();
	}
	_resolveRelationItems() {
		const { relations } = this;
		if (!relations || Array.isArray(relations) || !relations.items) return [];
		const sharedHideColumns = relations.hideColumns || [];
		return relations.items.map((item) => this._resolveRelationItem(item, sharedHideColumns));
	}
	_resolveRelationItem(item, sharedHideColumns) {
		const { model, name, hideColumns = [], joinColumn, joinColumnAsParam, relationsParam, disableRelations = true, readOnly = true } = "model" in item ? item : { model: item };
		const hiddenFields = /* @__PURE__ */ new Set([...sharedHideColumns, ...hideColumns]);
		const needsColumnOverride = hiddenFields.size > 0 || readOnly;
		const overrides = {
			...name && { name },
			...needsColumnOverride && { columns: model.columns.reduce((columns, col) => {
				if (!hiddenFields.has(col.field)) columns.push(readOnly && col.link === true ? {
					...col,
					link: false
				} : col);
				return columns;
			}, []) },
			...joinColumn && { joinColumn },
			...joinColumnAsParam !== void 0 && { joinColumnAsParam },
			...relationsParam && { relationsParam },
			...disableRelations && { relationItems: [] },
			...readOnly && {
				readOnly: true,
				linkColumn: void 0,
				showHeaderFilters: false
			}
		};
		if (!Object.keys(overrides).length) return model;
		return Object.assign(Object.create(Object.getPrototypeOf(model)), model, overrides);
	}
	_applyColumnDefaults() {
		for (const col of this.columns) if (!col.type) col.type = "string";
	}
	_getColumnVisibilityModel() {
		const columnVisibilityModel = {};
		for (const col of this.columns) if (col.hide === true) columnVisibilityModel[col.id || col.field] = false;
		return columnVisibilityModel;
	}
	_getDefaultValues(defaultValues) {
		for (const col of this.columns) {
			const name = col.field || col.id;
			defaultValues[name] = col.defaultValue === void 0 ? defaultValueConfigs[col.type] || "" : col.defaultValue;
		}
		return defaultValues;
	}
	applyBuiltInValidation(config, validationContext) {
		const { column, columnByField, formLabel, t, tTranslate, tOpts } = validationContext;
		const { validate } = column;
		if (typeof validate !== "string") return config;
		if (validate === "selection" && (column.type === "select" || column.type === "remoteSelect")) return getSelectionSchema(validationContext);
		const compareValidator = regexConfig.compareValidatorRegex.exec(validate);
		const notEqualValidator = regexConfig.notEqualValidatorRegex.exec(validate);
		if (compareValidator) {
			const compareFieldName = compareValidator[1];
			const compareField = columnByField.get(compareFieldName);
			return validationContext.check(resolveValidationMessage("mustMatch", {
				label: formLabel,
				compareLabel: tTranslate(compareField?.label || compareFieldName, tOpts)
			}, t), (value, record) => value === record[compareFieldName]);
		}
		if (notEqualValidator) {
			const [, compareFieldName, compareLabelOverride] = notEqualValidator;
			const compareLabel = tTranslate(compareLabelOverride || columnByField.get(compareFieldName)?.label || compareFieldName, tOpts);
			const treatZeroAsEmpty = typeof column.treatZeroAsEmpty === "boolean" ? column.treatZeroAsEmpty : !!column.lookup;
			return validationContext.check(resolveValidationMessage("notEqual", {
				label: formLabel,
				compareLabel
			}, t), (value, record) => {
				const compareValue = record[compareFieldName];
				const isEmpty = (v) => v === void 0 || v === null || v === "" || treatZeroAsEmpty && (v === 0 || v === "0");
				if (isEmpty(value) || isEmpty(compareValue)) return true;
				return String(value) !== String(compareValue);
			});
		}
		return config;
	}
	applyCustomValidation(config, _validationContext) {
		return config;
	}
	applyColumnValidation(config, validationContext) {
		const { column } = validationContext;
		const { validate } = column;
		let nextConfig = config;
		if (typeof validate === "function") nextConfig = validate.call(this, nextConfig, validationContext);
		else nextConfig = this.applyBuiltInValidation(nextConfig, validationContext);
		return this.applyCustomValidation(nextConfig, validationContext);
	}
	getValidationSchema({ id, tTranslate = (key) => key, tOpts = {} } = {}) {
		const { columns } = this;
		const t = tOpts?.t;
		const validationConfig = {};
		const rules = [];
		const columnByField = new Map(columns.flatMap((col) => {
			const entries = [[col.field, col]];
			if (col.formField) entries.push([col.formField, col]);
			return entries;
		}));
		if (this.title && this.idProperty && !columnByField.has(this.idProperty)) columnByField.set(this.idProperty, {
			field: this.idProperty,
			label: this.title
		});
		for (const column of columns) {
			const { field, label, header, type = "string", requiredIfNew = false, required = false, min = "", max = "" } = column;
			const formLabel = tTranslate(label || header || field, tOpts);
			if (!formLabel) continue;
			if (label === null || label === "") continue;
			const message = (rule) => resolveValidationMessage(rule, {
				label: formLabel,
				min,
				max
			}, t);
			const mandatory = required || requiredIfNew && (!id || id === "0");
			const empty = (value) => value == null || typeof value === "string" && !value.trim() || Array.isArray(value) && !value.length || type === "select" && column.treatZeroAsEmpty !== false && (value === 0 || value === "0");
			const requiredRule = {
				radio: "requiredSelectOption",
				dayRadio: "requiredSelectOption",
				select: "requiredSelect",
				autocomplete: "requiredSelect",
				number: "requiredNumber"
			}[type] || "required";
			let config = z.unknown().optional().refine((value) => !mandatory || !empty(value), message(requiredRule));
			if (mandatory) rules.push({
				field,
				message: message(requiredRule),
				predicate: (_value, record) => field in record
			});
			const absent = (value) => value === void 0;
			if (type === "number" || type === "string") {
				const numeric = type === "number";
				const size = (value) => numeric ? Number(value) : String(value).trim().length;
				if (numeric) config = config.refine((value) => empty(value) || Number.isFinite(size(value)), message("requiredNumber"));
				if (isValidNumericValue(min)) config = config.refine((value) => (numeric ? empty(value) : value == null) || size(value) >= Number(min), message(numeric ? "minNumber" : "minChars"));
				if (isValidNumericValue(max)) config = config.refine((value) => empty(value) || size(value) <= Number(max), message(numeric ? "maxNumber" : "maxChars"));
			} else if (type === "date" || type === "dateTime") config = config.refine((value) => empty(value) || dayjs(value).isValid(), message("required"));
			else if (type === "password") config = config.refine((value) => absent(value) || value === "******" || typeof value === "string" && value.length >= (Number(min) || 8) && value.length <= (Number(max) || 50) && (column.regex || regexConfig.password).test(value), message("passwordInvalid"));
			else if (type === "email") config = config.refine((value) => absent(value) || value !== null && (column.regex || regexConfig.email).test(String(value).trim()), message("emailInvalid"));
			else if (type === "fileUpload") config = config.refine((value) => value !== null, message("required"));
			else if (type === "boolean") config = config.refine((value) => empty(value) || /^(true|false|0|1)$/i.test(String(value)), message("required"));
			else if (type === "select" && !column.multiSelect) config = config.transform((value) => value == null ? value : String(value).trim());
			config = this.applyColumnValidation(config, {
				column,
				columnByField,
				formLabel,
				id,
				resolveValidationMessage,
				t,
				tOpts,
				tTranslate,
				z,
				check(message, predicate) {
					rules.push({
						field,
						message,
						predicate
					});
					return config;
				}
			});
			validationConfig[field] = config;
		}
		return z.looseObject({
			...validationConfig,
			...this.validationSchema
		}).superRefine((record, context) => {
			for (const { field, message, predicate } of rules) {
				if (Object.hasOwn(this.validationSchema ?? {}, field)) continue;
				const result = predicate(record[field], record);
				if (result !== true) context.addIssue({
					code: "custom",
					path: [field],
					message: typeof result === "string" ? result : message
				});
			}
		});
	}
};
_defineProperty(UiModel, "mapLookupItem", mapLookupItem);
_defineProperty(UiModel, "defaultPermissions", {
	add: true,
	edit: true,
	delete: true
});

// src/lib/passkey.js
const fromBase64Url = (value) => {
	const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
	const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
	const bytes = new Uint8Array(binary.length);
	for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
	return bytes;
};
const toBase64Url = (buffer) => {
	const bytes = new Uint8Array(buffer);
	let binary = "";
	for (let index = 0; index < bytes.length; index++) binary += String.fromCharCode(bytes[index]);
	return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const toDescriptor = (descriptor) => ({
	...descriptor,
	id: fromBase64Url(descriptor.id)
});
/** True when this browser can run a passkey ceremony at all. */
const isPasskeySupported = () => typeof window !== "undefined" && typeof window.PublicKeyCredential === "function" && typeof navigator.credentials?.create === "function";
const detectPasskeyDeviceSupport = async () => {
	if (!isPasskeySupported()) return {
		usable: false,
		platform: false,
		hybrid: false,
		reason: "browser"
	};
	const credentialApi = window.PublicKeyCredential;
	const builtIn = await credentialApi.isUserVerifyingPlatformAuthenticatorAvailable().then((available) => available === true, () => false);
	const capabilities = typeof credentialApi.getClientCapabilities === "function" ? await credentialApi.getClientCapabilities().then((result) => result || {}, () => ({})) : {};
	const platform = builtIn || capabilities.userVerifyingPlatformAuthenticator === true || capabilities.passkeyPlatformAuthenticator === true;
	const hybrid = capabilities.hybridTransport === true;
	return {
		usable: true,
		platform,
		hybrid,
		reason: platform || hybrid ? null : "device"
	};
};
let passkeyDeviceSupport = null;
/**
* Whether this device can create and use passkeys, decided once per page load. `platform` and
* `hybrid` describe what the browser reports; `usable` is false only when it cannot do WebAuthn.
* `reason` is 'browser' when it cannot, and 'device' when it can but reports no built-in authenticator
* or phone (a security key may still work), so the page can show `passkeySetupHint()`.
* @returns {Promise<{ usable: boolean, platform: boolean, hybrid: boolean, reason: 'browser'|'device'|null }>}
*/
const getPasskeyDeviceSupport = () => {
	if (!passkeyDeviceSupport) passkeyDeviceSupport = detectPasskeyDeviceSupport();
	return passkeyDeviceSupport;
};
/** The step that gives this kind of device a place to keep passkeys. */
const passkeySetupHint = () => {
	const agent = typeof navigator === "undefined" ? "" : navigator.userAgent || "";
	if (/iPhone|iPad|iPod/.test(agent)) return {
		key: "message.passkey-setup-ios",
		text: "Set a device passcode and turn on iCloud Keychain in Settings, then try again."
	};
	if (/Android/.test(agent)) return {
		key: "message.passkey-setup-android",
		text: "Set a screen lock (PIN, pattern or fingerprint) in your phone settings, then try again."
	};
	if (/Macintosh|Mac OS X/.test(agent)) return {
		key: "message.passkey-setup-mac",
		text: "Turn on Touch ID or iCloud Keychain in System Settings, then try again."
	};
	if (/Windows/.test(agent)) return {
		key: "message.passkey-setup-windows",
		text: "Set up Windows Hello (Settings > Accounts > Sign-in options > PIN), then reopen this page."
	};
	if (/Linux|X11/.test(agent)) return {
		key: "message.passkey-setup-linux",
		text: "Plug in a security key, or choose to use your phone and scan the QR code."
	};
	return {
		key: "message.passkey-setup-other",
		text: "Use a phone, tablet or computer with a fingerprint, face or screen-lock sign-in."
	};
};
/**
* A label for the passkey so the user can tell their devices apart later. The user can
* edit it before saving, and the server accepts an empty one.
*/
const describeCurrentDevice = () => {
	const agent = navigator.userAgent || "";
	if (/iPhone|iPad|iPod/.test(agent)) return "iPhone or iPad";
	if (/Android/.test(agent)) return "Android device";
	if (/Macintosh|Mac OS X/.test(agent)) return "Mac";
	if (/Windows/.test(agent)) return "Windows device";
	return "This device";
};
/** True when the user dismissed the operating system prompt rather than hitting a real error. */
const isPasskeyCancelled = (error) => error?.name === "NotAllowedError" || error?.name === "AbortError";
/** Runs navigator.credentials.create and returns the credential in the shape the server expects. */
const createPasskey = async (options) => {
	const credential = await navigator.credentials.create({ publicKey: {
		...options,
		challenge: fromBase64Url(options.challenge),
		user: {
			...options.user,
			id: fromBase64Url(options.user.id)
		},
		excludeCredentials: (options.excludeCredentials || []).map(toDescriptor)
	} });
	if (!credential) throw new Error("No passkey was created.");
	return {
		id: credential.id,
		rawId: toBase64Url(credential.rawId),
		type: credential.type,
		transports: credential.response.getTransports ? credential.response.getTransports() : [],
		response: {
			clientDataJSON: toBase64Url(credential.response.clientDataJSON),
			attestationObject: toBase64Url(credential.response.attestationObject)
		}
	};
};
/**
* True when the browser can offer passkeys in a sign-in field's autofill list (WebAuthn
* conditional mediation). It lists only passkeys the user holds for this site, so people without
* one see no prompt. Mark the field `autocomplete="username webauthn"` and call
* `getPasskeyAssertion(options, { mediation: 'conditional', signal })`.
* @returns {Promise<boolean>}
*/
const isPasskeyAutofillAvailable = async () => {
	if (!isPasskeySupported() || typeof window.PublicKeyCredential.isConditionalMediationAvailable !== "function") return false;
	return window.PublicKeyCredential.isConditionalMediationAvailable().then((available) => available === true, () => false);
};
/**
* Runs navigator.credentials.get and returns the assertion in the shape the server expects.
* `mediation: 'conditional'` waits for the user to pick a passkey from autofill instead of opening
* a dialog; abort it with `signal` before starting another ceremony.
* @param {object} options Server request options (base64url fields).
* @param {{ mediation?: CredentialMediationRequirement, signal?: AbortSignal }} [request]
*/
const getPasskeyAssertion = async (options, { mediation, signal } = {}) => {
	const assertion = await navigator.credentials.get({
		...mediation ? { mediation } : {},
		...signal ? { signal } : {},
		publicKey: {
			...options,
			challenge: fromBase64Url(options.challenge),
			allowCredentials: (options.allowCredentials || []).map(toDescriptor)
		}
	});
	if (!assertion) throw new Error("No passkey was used.");
	return {
		id: assertion.id,
		rawId: toBase64Url(assertion.rawId),
		type: assertion.type,
		response: {
			clientDataJSON: toBase64Url(assertion.response.clientDataJSON),
			authenticatorData: toBase64Url(assertion.response.authenticatorData),
			signature: toBase64Url(assertion.response.signature),
			userHandle: assertion.response.userHandle ? toBase64Url(assertion.response.userHandle) : null
		}
	};
};

// src/lib/components/ChoiceGroup.js
function ChoiceGroup({ options = [], value, onChange, clearable, disabled, className, "aria-label": label }) {
	return /* @__PURE__ */ jsx(ThemeBoundary, { children: /* @__PURE__ */ jsx(Group, {
		role: "group",
		"aria-label": label,
		className,
		gap: 2,
		children: options.map((item) => {
			if (!item || item.hidden) return null;
			const selected = item.value === value;
			return /* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "compact-sm",
				variant: selected ? "light" : "default",
				"aria-pressed": selected,
				"aria-label": item.ariaLabel,
				disabled: disabled || item.disabled,
				leftSection: item.icon,
				onClick: () => {
					if (!selected || clearable) onChange(selected ? null : item.value);
				},
				children: item.label
			}, optionKey(item));
		})
	}) });
}

// src/lib/components/TaskDialog.js
function TaskDialog({ open, title, size = 600, busy, onClose, cancelLabel, actionLabel, disabled, onAction, onSubmit, children }) {
	const content = /* @__PURE__ */ jsxs(Fragment$1, { children: [children, /* @__PURE__ */ jsxs(Group, {
		justify: "flex-end",
		mt: "md",
		children: [/* @__PURE__ */ jsx(Button, {
			type: "button",
			variant: "subtle",
			disabled: busy,
			onClick: onClose,
			children: cancelLabel
		}), /* @__PURE__ */ jsx(Button, {
			type: onSubmit ? "submit" : "button",
			disabled: busy || disabled,
			onClick: onSubmit ? void 0 : onAction,
			children: actionLabel
		})]
	})] });
	return /* @__PURE__ */ jsx(AppModal, {
		open,
		title,
		size,
		busy,
		onClose,
		withCloseButton: false,
		children: onSubmit ? /* @__PURE__ */ jsx("form", {
			onSubmit: (event) => {
				event.preventDefault();
				if (!busy && !disabled) onSubmit(event);
			},
			children: content
		}) : content
	});
}

// src/lib/components/SplitButton.js
function SplitButton({ options, onAction, menuLabel, menuIcon = /* @__PURE__ */ jsx(IconCaretDownFilled, { size: 16 }), disabled, ...props }) {
	const [value, setValue] = useState();
	const visible = options.filter((item) => item && !item.hidden);
	const selected = visible.find((item) => item.value === value) ?? visible[0];
	if (!selected) return null;
	return /* @__PURE__ */ jsx(ThemeBoundary, { children: /* @__PURE__ */ jsxs(Button.Group, { children: [/* @__PURE__ */ jsx(Button, {
		...props,
		color: selected.color,
		className: selected.className,
		leftSection: selected.icon,
		disabled: disabled || selected.disabled,
		onClick: (event) => onAction(selected.value, event),
		children: selected.label
	}), /* @__PURE__ */ jsx(ActionMenu, {
		options: visible,
		onSelect: setValue,
		trigger: /* @__PURE__ */ jsx(Button, {
			...props,
			color: selected.color,
			className: selected.className,
			px: 8,
			disabled,
			"aria-label": menuLabel,
			children: menuIcon
		})
	})] }) });
}

// src/lib/components/GridCellButton.js
function GridCellButton({ onActivate, disabled = false, className = "df-grid-link", children, ...props }) {
	return /* @__PURE__ */ jsx("span", {
		...props,
		role: "button",
		className,
		tabIndex: disabled ? -1 : 0,
		"aria-disabled": disabled || void 0,
		onClick: disabled ? void 0 : onActivate,
		onKeyDown: (event) => {
			if (disabled || event.key !== "Enter" && event.key !== " ") return;
			event.preventDefault();
			onActivate(event);
		},
		style: {
			cursor: disabled ? "default" : "pointer",
			...props.style
		},
		children
	});
}

// src/lib/queryResult.js
function throwIfAborted(result) {
	if (result?.aborted) throw new DOMException("Aborted", "AbortError");
}
const text = (value) => typeof value === "string" && value.trim() ? value : void 0;
function failureMessage(result, fallbackMessage) {
	const { error, message, info, errors } = result;
	return text(error) ?? (error instanceof Error && error.message ? error.message : void 0) ?? text(message) ?? text(info) ?? text(errors) ?? (Array.isArray(errors) && errors.length ? errors.join(", ") : fallbackMessage);
}
function throwIfQueryFailed(result, fallbackMessage = "Something went wrong. Please try again.") {
	throwIfAborted(result);
	if (result?.success === false || result?.error || result?.errors) throw new Error(failureMessage(result, fallbackMessage));
}

// src/lib/components/Grid/GridSubscriptionList.js
const format = (time) => time ? dayjs(time).format("YYYY-MM-DD HH:mm") : "—";
function GridSubscriptionList({ request, params, setParams, email, zone, openView }) {
	const { t } = useTranslation();
	const [rows, setRows] = useState([]);
	const [editing, setEditing] = useState(null);
	const [error, setError] = useState(false);
	const [busy, setBusy] = useState(false);
	const [revision, setRevision] = useState(0);
	const refresh = () => setRevision((value) => value + 1);
	useEffect(() => {
		let current = true;
		request("list", 0).then((data) => {
			if (current) setRows(data);
		}).catch(() => {
			if (current) setError(true);
		});
		return () => {
			current = false;
		};
	}, [request, revision]);
	const run = async (action, row) => {
		setBusy(true);
		setError(false);
		try {
			const result = await request(action, row.id);
			if (action === "download") {
				const link = document.createElement("a");
				link.download = row.settings.name + "_" + dayjs(row.last).format("YYYYMMDD") + ".xlsx";
				const url = URL.createObjectURL(result);
				try {
					link.href = url;
					link.click();
				} finally {
					setTimeout(() => URL.revokeObjectURL(url), 1e3);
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
	const unsubscribe = rows.find((row) => String(row.id) === params.get("unsubscribe"));
	return /* @__PURE__ */ jsxs(Stack, {
		p: "md",
		children: [
			/* @__PURE__ */ jsxs(Group, {
				justify: "space-between",
				children: [/* @__PURE__ */ jsx(Title, {
					order: 2,
					children: t("label.my-subscriptions", "My Subscriptions")
				}), /* @__PURE__ */ jsx(Button, {
					onClick: refresh,
					children: t("action.refresh", "Refresh")
				})]
			}),
			error && /* @__PURE__ */ jsx(Alert, {
				color: "red",
				children: t("label.subscription-error", "Unable to complete the subscription request.")
			}),
			unsubscribe && /* @__PURE__ */ jsxs(Alert, { children: [
				unsubscribe.settings.name,
				/* @__PURE__ */ jsx(Button, {
					disabled: busy,
					onClick: () => run("delete", unsubscribe),
					children: t("action.confirm-unsubscribe", "Confirm unsubscribe")
				}),
				/* @__PURE__ */ jsx(Button, {
					variant: "subtle",
					onClick: () => setParams({}),
					children: t("action.cancel", "Cancel")
				})
			] }),
			/* @__PURE__ */ jsx(Table.ScrollContainer, {
				minWidth: 800,
				children: /* @__PURE__ */ jsxs(Table, {
					striped: true,
					children: [/* @__PURE__ */ jsx(Table.Thead, { children: /* @__PURE__ */ jsx(Table.Tr, { children: [
						"name",
						"schedule",
						"last-run",
						"next-run",
						"actions"
					].map((key) => /* @__PURE__ */ jsx(Table.Th, { children: t("label." + key, key.replace("-", " ")) }, key)) }) }), /* @__PURE__ */ jsx(Table.Tbody, { children: rows.map((row) => {
						const { schedule } = row.settings;
						return /* @__PURE__ */ jsxs(Table.Tr, {
							bg: String(row.id) === params.get("download") ? "var(--mantine-color-blue-light)" : void 0,
							children: [
								/* @__PURE__ */ jsx(Table.Td, { children: /* @__PURE__ */ jsx(Button, {
									variant: "subtle",
									onClick: () => openView(row.id),
									children: row.settings.name
								}) }),
								/* @__PURE__ */ jsxs(Table.Td, { children: [
									t("label." + schedule.frequency, schedule.frequency),
									" ",
									schedule.time,
									" ",
									schedule.zone
								] }),
								/* @__PURE__ */ jsxs(Table.Td, { children: [
									row.status,
									" ",
									format(row.last)
								] }),
								/* @__PURE__ */ jsx(Table.Td, { children: row.active ? format(row.next) : t("label.inactive", "Inactive") }),
								/* @__PURE__ */ jsx(Table.Td, { children: /* @__PURE__ */ jsxs(Group, {
									gap: "xs",
									children: [
										/* @__PURE__ */ jsx(Button, {
											size: "xs",
											variant: "light",
											onClick: () => setEditing(row),
											children: t("action.edit", "Edit")
										}),
										/* @__PURE__ */ jsx(Button, {
											size: "xs",
											variant: "light",
											disabled: busy,
											onClick: () => run(row.active ? "pause" : "resume", row),
											children: row.active ? t("action.pause", "Pause") : t("action.resume", "Resume")
										}),
										/* @__PURE__ */ jsx(Button, {
											size: "xs",
											disabled: busy || !row.active,
											onClick: () => run("send", row),
											children: t("action.send-now", "Send now")
										}),
										row.expires && dayjs().isBefore(dayjs(row.expires)) && /* @__PURE__ */ jsx(Button, {
											size: "xs",
											disabled: busy,
											onClick: () => run("download", row),
											children: t("action.download", "Download")
										}),
										/* @__PURE__ */ jsx(Button, {
											size: "xs",
											variant: "subtle",
											color: "red",
											onClick: () => setParams({ unsubscribe: row.id }),
											children: t("action.delete", "Delete")
										})
									]
								}) })
							]
						}, row.id);
					}) })]
				})
			}),
			editing && /* @__PURE__ */ jsx(GridSubscriptionEditor, {
				request,
				email,
				zone,
				item: editing,
				close: () => setEditing(null),
				saved: () => {
					setEditing(null);
					refresh();
				}
			})
		]
	});
}

export { ActionMenu, AppError, AppModal, ChoiceGroup, ConfirmDialog, DialogComponent, ERROR_CODES, ERROR_MESSAGES, FrameworkProvider, GridBase, GridCellButton, GridRendererContext, GridSubscriptionList, GridSubscriptionPeriod, GridSubscriptionProvider, HelpModal, PageTitle_default as PageTitle, Relations, RouterProvider, SnackbarContext, SnackbarProvider, SplitButton, StateProvider, TaskDialog, Typography, UiModel, ViewTabs, createPasskey, crudHelper, daDKGrid, deDEGrid, describeCurrentDevice, designColors, dialogWidths, elGRGrid, esESGrid, frFRGrid, frameworkTheme, getPasskeyAssertion, getPasskeyDeviceSupport, request as httpRequest, isPasskeyAutofillAvailable, isPasskeyCancelled, isPasskeySupported, itITGrid, layers, locales, passkeySetupHint, ptPT_default as ptPT, renderers, resolveErrorMessage, throwIfAborted, throwIfQueryFailed, trTRGrid, useMobile, useModelTranslation, useRouter, useSnackbar, useStateContext, useTranslationOptions, withMultiValueTagInput };
//# sourceMappingURL=index.js.map