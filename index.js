import * as React from "react";
import React$1, { createContext, memo, use, useCallback, useEffect, useEffectEvent, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import { useTranslation, withTranslation } from "react-i18next";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import { ColumnsPanelTrigger, DataGridPremium, FilterPanelTrigger, GRID_CHECKBOX_SELECTION_COL_DEF, GridActionsCellItem, GridFilterInputMultipleValue, GridFooter, GridFooterContainer, GridToolbarExportContainer, Toolbar, getGridBooleanOperators, getGridDateOperators, getGridNumericOperators, getGridSingleSelectOperators, getGridStringOperators, gridPaginationModelSelector, gridRowCountSelector, gridRowSelectionStateSelector, useGridApiContext, useGridApiRef, useGridSelector } from "@mui/x-data-grid-premium";
import DeleteIcon from "@mui/icons-material/Delete";
import CopyIcon from "@mui/icons-material/FileCopy";
import ArticleIcon from "@mui/icons-material/Article";
import EditIcon from "@mui/icons-material/Edit";
import dayjs from "dayjs";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import { Autocomplete, Avatar, Badge, Box as Box$1, Breadcrumbs, Button as Button$1, Card, CardContent, Checkbox, Chip, CircularProgress, Dialog as Dialog$1, DialogContent as DialogContent$1, DialogTitle as DialogTitle$1, Divider, FilledInput, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Input, InputAdornment, InputLabel, Link, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Menu, MenuItem, OutlinedInput, Radio, RadioGroup, Select, Stack, TextField as TextField$1, Tooltip, Typography as Typography$1, styled, useTheme } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import HelpIcon from "@mui/icons-material/Help";
import { Close, Code, DataObject, GridOn, Language, Replay, TableChart } from "@mui/icons-material";
import * as locales$1 from "@mui/x-data-grid-premium/locales";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import utcPlugin from "dayjs/plugin/utc.js";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import FilterListOffIcon from "@mui/icons-material/FilterListOff";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import FilterListIcon from "@mui/icons-material/FilterList";
import { styled as styled$1 } from "@mui/material/styles";
import SaveIcon from "@mui/icons-material/Save";
import SettingsIcon from "@mui/icons-material/Settings";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useFormik } from "formik";
import * as yup from "yup";
import { DatePicker as DatePicker$1, DateTimePicker as DateTimePicker$1 } from "@mui/x-date-pickers";
import MenuItem$1 from "@mui/material/MenuItem";
import HistoryIcon from "@mui/icons-material/History";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import Checkbox$1 from "@mui/material/Checkbox";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import IconButton$1 from "@mui/material/IconButton";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import Paper from "@mui/material/Paper";
import Stack$1 from "@mui/material/Stack";
import Divider$1 from "@mui/material/Divider";
import Tooltip$1 from "@mui/material/Tooltip";
import CircularProgress$1 from "@mui/material/CircularProgress";
import FormControlLabel$1 from "@mui/material/FormControlLabel";
import { NumberField } from "@base-ui/react/number-field";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import ClearIcon from "@mui/icons-material/Clear";
import FormControl$1 from "@mui/material/FormControl";
import InputLabel$1 from "@mui/material/InputLabel";
import Select$1 from "@mui/material/Select";
import Grid$1 from "@mui/material/Grid";
import Autocomplete$1 from "@mui/material/Autocomplete";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import { grey } from "@mui/material/colors";
import styled$2 from "@emotion/styled";
import Chip$1 from "@mui/material/Chip";
import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView";
import { TreeItem } from "@mui/x-tree-view/TreeItem";
import PageviewIcon from "@mui/icons-material/PageviewOutlined";
import Input$1 from "@mui/material/Input";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";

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
const ANCHOR_ORIGIN = {
	vertical: "bottom",
	horizontal: "center"
};
const Alert = ({ ref, ...props }) => /* @__PURE__ */ jsx(MuiAlert, {
	elevation: 6,
	ref,
	variant: "filled",
	...props
});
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
	const handleClose = () => {
		const { onAction } = snack;
		setSnack((prev) => ({
			...prev,
			open: false,
			onAction: null
		}));
		if (onAction) onAction();
	};
	const contextValue = useMemo(() => ({
		showMessage,
		showError,
		showErrorCode
	}), [
		showMessage,
		showError,
		showErrorCode
	]);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SnackbarContext.Provider, {
		value: contextValue,
		children
	}), /* @__PURE__ */ jsx(Snackbar, {
		open: snack.open,
		autoHideDuration: 6e3,
		onClose: handleClose,
		anchorOrigin: ANCHOR_ORIGIN,
		children: /* @__PURE__ */ jsx(Alert, {
			severity: snack.severity,
			children: snack.message ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(AlertTitle, { children: snack.title }), snack.message] }) : snack.title
		})
	})] });
};
const useSnackbar = () => use(SnackbarContext);

// src/lib/components/Dialog/index.js
/**
* DialogComponent is a reusable dialog/modal component based on Material-UI's Dialog.
*
* @param {Object} props - The props for the DialogComponent.
* @param {boolean} props.open - Controls whether the dialog is open.
* @param {function} props.onConfirm - Callback fired when the confirm/ok button is clicked.
* @param {string} [props.title="Confirm"] - The title of the dialog.
* @param {function} props.onCancel - Callback fired when the cancel button or dialog close is triggered.
* @param {string} [props.okText] - Custom text for the confirm/ok button.
* @param {string} [props.cancelText] - Custom text for the cancel button.
* @param {boolean} [props.yesNo=false] - If true, uses "Yes"/"No" for button texts instead of "Ok"/"Cancel".
* @param {React.ReactNode} props.children - The content of the dialog.
* @param {string} [props.maxWidth='sm'] - The maxWidth of the dialog (xs, sm, md, lg, xl).
* @param {boolean} [props.fullWidth=true] - If true, the dialog stretches to the full width of its container.
* @param {Object} [props.props] - Additional props passed to the MUI Dialog component.
* @returns {JSX.Element} The rendered Dialog component.
*/
const DialogComponent = ({ open, onConfirm, title = "Confirm", onCancel, okText, cancelText, yesNo = false, children, maxWidth = "sm", fullWidth = true, ...props }) => {
	okText = okText || (yesNo ? "Yes" : "Ok");
	cancelText = cancelText || (yesNo ? "No" : "Cancel");
	return /* @__PURE__ */ jsxs(Dialog, {
		...props,
		open,
		onClose: onCancel,
		"aria-labelledby": "alert-dialog-title",
		"aria-describedby": "alert-dialog-description",
		maxWidth,
		fullWidth,
		children: [
			/* @__PURE__ */ jsx(DialogTitle, {
				id: "alert-dialog-title",
				sx: { fontSize: children ? "inherit" : "1.25rem" },
				children: title
			}),
			children && /* @__PURE__ */ jsx(DialogContent, {
				dividers: true,
				children: /* @__PURE__ */ jsx(DialogContentText, { children })
			}),
			(onCancel || onConfirm) && /* @__PURE__ */ jsxs(DialogActions, { children: [onCancel && /* @__PURE__ */ jsx(Button, {
				onClick: onCancel,
				children: cancelText
			}), onConfirm && /* @__PURE__ */ jsx(Button, {
				onClick: onConfirm,
				autoFocus: true,
				children: okText
			})] })
		]
	});
};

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

// src/lib/components/Grid/listState.js
const STORAGE_PREFIX = "grid-list-state:";
const LIST_STATE_PARAM = "ls";
function currentSearchParams() {
	const hashQueryIndex = window.location.hash.indexOf("?");
	const search = hashQueryIndex !== -1 ? window.location.hash.slice(hashQueryIndex) : window.location.search;
	return new URLSearchParams(search);
}
function generateId() {
	return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
function readListState(id) {
	if (!id) return null;
	try {
		return JSON.parse(sessionStorage.getItem(STORAGE_PREFIX + id) ?? "null");
	} catch {
		return null;
	}
}
function writeListState(id, snapshot) {
	try {
		sessionStorage.setItem(STORAGE_PREFIX + id, JSON.stringify(snapshot));
	} catch {}
}
function stripListStateFromUrl() {
	const hashQueryIndex = window.location.hash.indexOf("?");
	const url = new URL(window.location.href);
	if (hashQueryIndex !== -1) {
		const params = new URLSearchParams(window.location.hash.slice(hashQueryIndex));
		if (!params.has("ls")) return;
		params.delete("ls");
		const query = params.toString();
		url.hash = `${window.location.hash.slice(0, hashQueryIndex)}${query ? `?${query}` : ""}`;
	} else {
		const params = new URLSearchParams(window.location.search);
		if (!params.has("ls")) return;
		params.delete("ls");
		url.search = params.toString();
	}
	window.history.replaceState(window.history.state, "", url);
}
function clearListState(id) {
	if (!id) return;
	try {
		sessionStorage.removeItem(STORAGE_PREFIX + id);
	} catch {}
}
function clearAllListState() {
	try {
		Object.keys(sessionStorage).forEach((key) => {
			if (key.startsWith(STORAGE_PREFIX)) sessionStorage.removeItem(key);
		});
	} catch {}
}
function isReload() {
	try {
		const [entry] = performance.getEntriesByType("navigation");
		if (entry) return entry.type === "reload";
	} catch {}
	return typeof performance !== "undefined" && performance.navigation?.type === 1;
}
if (typeof window !== "undefined" && isReload()) {
	clearAllListState();
	stripListStateFromUrl();
}

// src/lib/components/Grid/footer.js
const handleKeyPress = (event) => {
	const keyCode = event.which || event.keyCode;
	const keyValue = String.fromCharCode(keyCode);
	if (!/\d/.test(keyValue)) event.preventDefault();
};
const Footer = ({ pagination, tTranslate = (key) => key, totalRowCount }) => {
	const apiRef = useGridApiContext();
	const { page, pageSize: rowsPerPage } = useGridSelector(apiRef, gridPaginationModelSelector);
	const gridRowCount = useGridSelector(apiRef, gridRowCountSelector);
	const totalPages = Math.ceil((totalRowCount ?? gridRowCount) / rowsPerPage);
	const isPaginationEnabled = !!pagination && totalPages > 1;
	const { t: translate, i18n } = useTranslation();
	const tOpts = {
		t: translate,
		i18n
	};
	const [pageNumber, setPageNumber] = useState(page + 1);
	const [previousPage, setPreviousPage] = useState(page);
	if (previousPage !== page) {
		setPreviousPage(page);
		setPageNumber(page + 1);
	}
	const handleChange = function(e) {
		let value = e.target?.value;
		if (value === "") setPageNumber("");
		else {
			value = parseInt(value);
			value = isNaN(value) || value < 1 ? 1 : value;
			setPageNumber(value);
		}
	};
	const onPageChange = function() {
		let targetPage = pageNumber === "" ? 1 : pageNumber;
		targetPage = Math.max(targetPage, 1);
		targetPage = Math.min(targetPage, totalPages);
		apiRef.current.setPage(targetPage - 1);
		setPageNumber(targetPage);
		if (pageNumber === "") setPageNumber(1);
	};
	return /* @__PURE__ */ jsxs(GridFooterContainer, { children: [/* @__PURE__ */ jsx(Box, {
		sx: {
			pl: {
				xs: 1,
				sm: 5
			},
			display: "flex",
			alignItems: "center"
		},
		children: pagination && /* @__PURE__ */ jsxs(Fragment, { children: [
			/* @__PURE__ */ jsxs(Typography, {
				variant: "body2",
				sx: { whiteSpace: "nowrap" },
				children: [tTranslate("Jump to page", tOpts), ":"]
			}),
			/* @__PURE__ */ jsx(TextField, {
				sx: {
					width: {
						xs: 35,
						sm: 60
					},
					pl: 1,
					"& input[type=number]::-webkit-inner-spin-button": { cursor: "pointer" },
					"& input[type=number]::-webkit-outer-spin-button": { cursor: "pointer" }
				},
				variant: "standard",
				type: "number",
				min: 1,
				value: pageNumber,
				onChange: handleChange,
				onKeyPress: handleKeyPress,
				disabled: !isPaginationEnabled
			}),
			/* @__PURE__ */ jsx(Button, {
				disabled: !isPaginationEnabled,
				size: "small",
				onClick: onPageChange,
				children: tTranslate("Go", tOpts)
			})
		] })
	}), /* @__PURE__ */ jsx(GridFooter, {})] });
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
function MuiTypography({ variant = "h2", component = "h2", text = "", name = null, ...rest }) {
	return /* @__PURE__ */ jsxs(Typography$1, {
		variant,
		component,
		...rest,
		children: [text, name && ` ${name}`]
	});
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

// src/lib/components/mui/locale/data-grid/daDK.js
const daDKGrid = {
	Jumptopage: "Gå til side",
	Go: "Gå",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "I dette rum vil vi snart bringe dig et dashboard med hovedoversigt KPIer for nem adgang",
	Pages: "sider",
	MuiTablePagination: { labelRowsPerPage: "Rækker pr. side" }
};
const mergedLocalizationDatadaDK = {
	...locales$1["daDK"],
	...daDKGrid
};

// src/lib/components/mui/locale/data-grid/deDE.js
const deDEGrid = {
	Jumptopage: "Zur Seite springen",
	Go: "Gehen",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "In diesem Bereich werden wir Ihnen in Kürze ein Dashboard mit den wichtigsten Übersichts-KPIs für einen einfachen Zugriff bereitstellen",
	Pages: "Seiten",
	MuiTablePagination: { labelRowsPerPage: "Zeilen pro Seite" }
};
const mergedLocalizationDatadeDE = {
	...locales$1["deDE"],
	...deDEGrid
};

// src/lib/components/mui/locale/data-grid/elGR.js
const elGRGrid = {
	Jumptopage: "Μετάβαση στη σελίδα",
	Go: "Πηγαίνω",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "Σε αυτόν τον χώρο θα σας φέρουμε σύντομα έναν πίνακα ελέγχου βασικών επισκόπησης KPI για εύκολη πρόσβαση",
	Pages: "Σελίδες",
	MuiTablePagination: { labelRowsPerPage: "Σειρές ανά σελίδα" }
};
const mergedLocalizationDataelGR = {
	...locales$1["elGR"],
	...elGRGrid
};

// src/lib/components/mui/locale/data-grid/esES.js
const esESGrid = {
	Jumptopage: "Saltar a la página",
	Go: "Ir",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "En este espacio pronto le ofreceremos un panel con los principales KPI generales para un fácil acceso.",
	Pages: "paginas",
	MuiTablePagination: { labelRowsPerPage: "Filas por página" }
};
const mergedLocalizationDataesES = {
	...locales$1["esES"],
	...esESGrid
};

// src/lib/components/mui/locale/data-grid/frFR.js
const frFRGrid = {
	Jumptopage: "Aller à la page",
	Go: "Aller",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "Dans cet espace, nous vous proposerons bientôt un tableau de bord des principaux KPI pour un accès facile.",
	Pages: "Pages",
	MuiTablePagination: { labelRowsPerPage: "Lignes par page" }
};
const mergedLocalizationDatafrFR = {
	...locales$1["frFR"],
	...frFRGrid
};

// src/lib/components/mui/locale/data-grid/itIT.js
const itITGrid = {
	Jumptopage: "Vai alla pagina",
	Go: "Andare",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "In questo spazio presto ti forniremo una dashboard con i principali KPI generali per un facile accesso",
	Pages: "Pagine",
	MuiTablePagination: { labelRowsPerPage: "Righe per pagina" }
};
const mergedLocalizationDataitIT = {
	...locales$1["itIT"],
	...itITGrid
};

// src/lib/components/mui/locale/data-grid/trTR.js
const trTRGrid = {
	Jumptopage: "Sayfaya atla",
	Go: "Gitmek",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "Bu alanda yakında size kolay erişim için ana genel bakış KPI larının bir kontrol panelini sunacağız",
	Pages: "Sayfalar",
	MuiTablePagination: { labelRowsPerPage: "Sayfa başına satır" }
};
const mergedLocalizationDatatrTR = {
	...locales$1["trTR"],
	...trTRGrid
};

// src/lib/components/mui/locale/data-grid/ptPT.js
var ptPT_default = { components: { MuiDataGrid: { defaultProps: { localeText: {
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
	MuiTablePagination: { labelRowsPerPage: "Linhas por página" }
} } } } };

// src/lib/components/mui/locale/data-grid/enUS.js
const enUSGrid = {
	Jumptopage: "Jump to page",
	Go: "Go",
	InthisspacewewillsoonbringyouadashboardofmainoverviewKPIsforeasyaccess: "In this space we will soon bring you a dashboard of main overview KPIs for easy access",
	Pages: "Pages",
	MuiTablePagination: { labelRowsPerPage: "Rows per page" }
};
const mergedLocalizationDataenUS = {
	...locales$1["enUS"],
	...enUSGrid
};

// src/lib/components/mui/locale/localization.js
const locales = {
	"en": mergedLocalizationDataenUS,
	"tr-TR": mergedLocalizationDatatrTR,
	"es-ES": mergedLocalizationDataesES,
	"da-DK": mergedLocalizationDatadaDK,
	"de-DE": mergedLocalizationDatadeDE,
	"el-GR": mergedLocalizationDataelGR,
	"fr-FR": mergedLocalizationDatafrFR,
	"pt-PT": ptPT_default,
	"it-IT": mergedLocalizationDataitIT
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
		const currentLocaleData = locale;
		const localeData = locales[currentLocaleData];
		function getLocalizedString(key) {
			return currentLocaleData === "pt-PT" || currentLocaleData === "ptPT" ? localeData.components.MuiDataGrid.defaultProps.localeText[key] || key : localeData[key] || key;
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
const HelpModal = () => {
	const [height, setHeight] = useState();
	const [loading, setLoading] = useState(false);
	const { stateData, setModal } = useStateContext();
	const openModal = stateData.modal;
	const updateHeight = useCallback(() => {
		let widthPercentage = document.getElementById("tutorial-iframe");
		if (widthPercentage) {
			widthPercentage = widthPercentage.offsetWidth;
			widthPercentage = widthPercentage / window.innerWidth;
		} else widthPercentage = .9;
		const calculatedHeight = window.innerWidth * widthPercentage * (1 / RATIO);
		const maxHeight = window.innerHeight - 180;
		setHeight(Math.min(calculatedHeight, maxHeight));
	}, []);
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
		const iframe = document.getElementById("tutorial-iframe");
		iframe.src = openModal?.data?.url;
	}
	return /* @__PURE__ */ jsx("div", { children: openModal?.status && /* @__PURE__ */ jsxs(Dialog$1, {
		fullWidth: true,
		maxWidth: "lg",
		open: openModal.status,
		onClose: () => {
			setModal({
				status: false,
				data: {}
			});
		},
		children: [/* @__PURE__ */ jsx(DialogTitle$1, {
			className: "pt-2 pb-0",
			children: /* @__PURE__ */ jsxs(Grid, {
				container: true,
				spacing: 1,
				children: [/* @__PURE__ */ jsxs(Grid, {
					size: 11,
					children: [/* @__PURE__ */ jsxs(Typography$1, {
						variant: "h7",
						component: "div",
						children: [" ", openModal?.data?.title || ""]
					}), /* @__PURE__ */ jsx(Typography$1, {
						variant: "caption",
						component: "div",
						children: openModal?.data?.subTitle || /* @__PURE__ */ jsx(Fragment, { children: "\xA0" })
					})]
				}), /* @__PURE__ */ jsxs(Grid, {
					className: "text-right",
					size: 1,
					children: [/* @__PURE__ */ jsx(Replay, {
						className: "cursor_pointer mt-2 mr-2",
						onClick: resetIframe
					}), /* @__PURE__ */ jsx(Close, {
						className: "cursor_pointer mt-2",
						onClick: () => {
							setModal({
								status: false,
								data: {}
							});
						}
					})]
				})]
			})
		}), /* @__PURE__ */ jsxs(DialogContent$1, {
			dividers: true,
			children: [loading && /* @__PURE__ */ jsx("div", { children: "Loading..." }), openModal?.data?.url && /* @__PURE__ */ jsx("iframe", {
				id: "tutorial-iframe",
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(MuiTypography, {
		className: "print-only",
		text: tTranslate(titleHeading, tOpts)
	}), needToShowBreadcrumbs && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Card, {
		sx: { mb: 3 },
		children: /* @__PURE__ */ jsxs(CardContent, {
			sx: { backgroundColor: breadcrumbColor || "#fff" },
			children: [
				/* @__PURE__ */ jsxs(Grid, {
					container: true,
					children: [
						/* @__PURE__ */ jsx(Grid, {
							sx: {
								display: "flex",
								alignItems: "center",
								flex: 1
							},
							children: /* @__PURE__ */ jsx(Breadcrumbs, {
								variant: "h5",
								"aria-label": "breadcrumb",
								separator: ">",
								className: `${titleClass} breadcrumbs-text-title text-max-width`,
								children: breadcrumbs.map((breadcrumb, index) => index < breadcrumbsLasIndex ? /* @__PURE__ */ jsx(Link, {
									onClick: handleBack,
									className: `${titleClass} breadcrumbs-text-title text-max-width`,
									variant: "inherit",
									sx: {
										textDecoration: "none",
										color: "#1976d2"
									},
									children: breadcrumb.text
								}, breadcrumbs.slice(0, index + 1).map((item) => item.text).join("/")) : /* @__PURE__ */ jsx(Typography$1, {
									className: `${titleClass} breadcrumbs-text-title text-max-width`,
									variant: "inherit",
									children: breadcrumb.text
								}, breadcrumbs.slice(0, index + 1).map((item) => item.text).join("/")))
							})
						}),
						enableBackButton && /* @__PURE__ */ jsx(Grid, {
							sx: {
								display: "flex",
								alignItems: "center",
								justifyContent: "flex-end"
							},
							children: /* @__PURE__ */ jsx(Button$1, {
								variant: "contained",
								onClick: handleBack,
								children: tTranslate("Back", tOpts)
							})
						}),
						showHelpButton && /* @__PURE__ */ jsx(Grid, {
							sx: {
								display: "flex",
								alignItems: "center",
								justifyContent: "flex-end"
							},
							children: /* @__PURE__ */ jsx(IconButton, {
								color: "primary",
								title: tTranslate("Help", tOpts),
								size: "large",
								children: /* @__PURE__ */ jsx(HelpIcon, { fontSize: "inherit" })
							})
						})
					]
				}),
				/* @__PURE__ */ jsx(Box$1, {
					className: "app-page-title--first",
					children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("div", {
						style: {
							display: isMobile ? "block" : "flex",
							alignItems: "center"
						},
						children: /* @__PURE__ */ jsx("div", {
							style: { flex: "1 0 auto" },
							children: /* @__PURE__ */ jsx(MuiTypography, {
								className: `${titleClass} page-text-title`,
								variant: "p",
								text: tTranslate(titleHeading, tOpts),
								name
							})
						})
					}) })
				}),
				!isMobile && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Box$1, { children: [
					" ",
					RightComponent && /* @__PURE__ */ jsx(RightComponent, {}),
					" "
				] }), /* @__PURE__ */ jsxs(Box$1, { children: [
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
dayjs.extend(utcPlugin);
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
	const filterFormat = fixedFilterFormat[columnType];
	const localize = colDef?.localize ?? props.localize ?? false;
	const format = systemDateTimeFormat(columnType !== "dateTime", false, stateData.dateTime);
	const [pendingValue, setPendingValue] = useState(item?.value ?? null);
	const [previousValue, setPreviousValue] = useState(item?.value);
	if (previousValue !== item?.value) {
		setPreviousValue(item?.value);
		setPendingValue(item?.value ?? null);
	}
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
	const getMonthAbbreviation = (format) => {
		if (format && format === fixedFilterFormat.OverrideDateFormat) {
			const parts = format.split("-");
			return parts.length === 3 ? parts[1] : null;
		}
	};
	const ComponentToRender = componentMap[columnType];
	const readsBackAsUtc = localize && columnType === "dateTime" && typeof pendingValue === "string";
	let Dateformatvalue = null;
	if (pendingValue) Dateformatvalue = readsBackAsUtc ? dayjs.utc(pendingValue).local() : dayjs(pendingValue);
	return /* @__PURE__ */ jsx(LocalizationProvider, {
		dateAdapter: AdapterDayjs,
		children: /* @__PURE__ */ jsx(ComponentToRender, {
			fullWidth: true,
			format,
			value: Dateformatvalue,
			onChange: setPendingValue,
			onAccept: commitValue,
			onClose: () => setPendingValue(item?.value ?? null),
			...columnType === "dateTime" ? {
				views: [
					"year",
					"month",
					"day",
					"hours",
					"minutes",
					"seconds"
				],
				timeSteps: {
					hours: 1,
					minutes: 1,
					seconds: 1
				}
			} : {},
			slotProps: { textField: {
				variant: "standard",
				inputProps: { "aria-label": "date-input" }
			} },
			localeText: { fieldMonthPlaceholder: () => {
				return getMonthAbbreviation(format) === "MMM" ? "MMM" : "MM";
			} }
		})
	});
};
const localizedDateFormat = (colProps) => getGridDateOperators(colProps?.columnType === "dateTime").map((operator) => ({
	...operator,
	InputComponent: operator.InputComponent ? (props) => /* @__PURE__ */ jsx(LocalizedDatePicker, {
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
const integerFilterInputs = /* @__PURE__ */ new WeakMap();
const asIntegerFilterInput = (InputComponent) => {
	if (!integerFilterInputs.has(InputComponent)) {
		const IntegerFilterInput = ({ applyValue, ...props }) => /* @__PURE__ */ jsx(InputComponent, {
			...props,
			applyValue: (item) => applyValue({
				...item,
				value: toIntegerFilterValue(item.value),
				fromInput: Number.isInteger(item.value) ? item.fromInput : void 0
			})
		});
		IntegerFilterInput.displayName = "IntegerFilterInput";
		integerFilterInputs.set(InputComponent, IntegerFilterInput);
	}
	return integerFilterInputs.get(InputComponent);
};
const withIntegerFilterValues = (operators) => operators.map((op) => op.InputComponent ? {
	...op,
	InputComponent: asIntegerFilterInput(op.InputComponent)
} : op);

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
const GridPreferences = ({ gridRef, preferenceKey, preferences, reloadPreferences, onPreferenceChange, onResetToDefault, currentPreference, hasRestoredListState, t, tOpts }) => {
	const { getApiEndpoint } = useStateContext();
	const preferenceApi = getApiEndpoint("GridPreferenceManager");
	const apiRef = useGridApiRef();
	const snackbar = useSnackbar();
	const [dialogState, setDialogState] = useState(DIALOG_TYPES.NONE);
	const [menuAnchorEl, setMenuAnchorEl] = useState(null);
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
			getActions: () => [/* @__PURE__ */ jsx(GridActionsCellItem, {
				icon: /* @__PURE__ */ jsx(Tooltip, {
					title: actionTypes$1.Edit,
					children: /* @__PURE__ */ jsx(EditIcon, {})
				}),
				tabIndex: 0,
				"data-action": actionTypes$1.Edit,
				label: t("Edit", tOpts),
				color: "primary"
			}, 1)]
		},
		{
			field: "deleteAction",
			type: "actions",
			headerName: "",
			width: 20,
			getActions: () => [/* @__PURE__ */ jsx(GridActionsCellItem, {
				icon: /* @__PURE__ */ jsx(Tooltip, {
					title: actionTypes$1.Delete,
					children: /* @__PURE__ */ jsx(DeleteIcon, {})
				}),
				tabIndex: 0,
				"data-action": actionTypes$1.Delete,
				label: t("Delete", tOpts),
				color: "error"
			}, 2)]
		}
	], [t, tOpts]);
	const validationSchema = useMemo(() => yup.object({
		prefName: yup.string().trim(true).required(t("Preference Name is Required", tOpts)).max(20, t("Maximum Length is ", tOpts) + "20"),
		prefDesc: yup.string().max(100, t("Maximum Length is ", tOpts) + "100")
	}), [t, tOpts]);
	const handleOpen = (event) => setMenuAnchorEl(event?.currentTarget);
	const handleClose = () => setMenuAnchorEl(null);
	const handleDialogClose = () => {
		setDialogState(DIALOG_TYPES.NONE);
		handleClose();
	};
	const resetToDefault = () => {
		onResetToDefault();
		handleClose();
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
		handleClose();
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
			formik.setValues(cellParams?.row);
		}
		if (action === actionTypes$1.Delete) setOpenConfirmDeleteDialog({
			prefId: cellParams.row.prefId,
			preferenceName: cellParams.row.prefName
		});
	};
	const openDialog = (type) => {
		setDialogState(type);
		handleClose();
		if (type === DIALOG_TYPES.ADD) formik.resetForm();
	};
	const formik = useFormik({
		initialValues,
		validationSchema,
		onSubmit: savePreference,
		mode: "onBlur"
	});
	const localeText = useMemo(() => ({
		noRowsLabel: t("No rows", tOpts),
		columnMenuManageColumns: t("Manage columns", tOpts),
		columnMenuHideColumn: t("Hide column", tOpts),
		pinToLeft: t("Pin to left", tOpts),
		pinToRight: t("Pin to right", tOpts),
		columnMenuLabel: t("Menu", tOpts),
		filterPanelRemoveAll: t("Remove all", tOpts),
		columnsPanelTextFieldLabel: t("Find column", tOpts),
		columnsPanelTextFieldPlaceholder: t("Column title", tOpts),
		columnsPanelShowAllButton: t("Show all", tOpts),
		columnsPanelHideAllButton: t("Hide all", tOpts),
		booleanCellTrueLabel: t("Yes", tOpts),
		toolbarColumnsLabel: t("Select columns", tOpts),
		toolbarExportLabel: t("Export", tOpts),
		booleanCellFalseLabel: t("No", tOpts),
		paginationRowsPerPage: t("Rows per page", tOpts),
		paginationDisplayedRows: ({ from, to, count }) => `${from}–${to} ${t("of", tOpts)} ${count}`,
		toolbarQuickFilterLabel: t("Search", tOpts),
		columnsManagementSearchTitle: t("Search", tOpts),
		columnsManagementNoColumns: t("No columns", tOpts)
	}), [t, tOpts]);
	const isManageDialog = dialogState === DIALOG_TYPES.MANAGE;
	const isFormDialog = dialogState === DIALOG_TYPES.ADD || dialogState === DIALOG_TYPES.EDIT;
	const canResetToDefault = !!currentPreference || hasRestoredListState;
	return /* @__PURE__ */ jsxs(Box$1, { children: [
		/* @__PURE__ */ jsxs(Button$1, {
			id: "grid-preferences-btn",
			"aria-controls": menuAnchorEl ? "basic-menu" : void 0,
			"aria-haspopup": "true",
			"aria-expanded": menuAnchorEl ? "true" : void 0,
			onClick: handleOpen,
			disabled: preferences === null,
			title: t("Preference", tOpts),
			startIcon: /* @__PURE__ */ jsx(SettingsIcon, {}),
			size: "small",
			variant: "text",
			children: [
				t("Preferences", tOpts),
				" ",
				currentPreference && `(${currentPreference})`
			]
		}),
		/* @__PURE__ */ jsxs(Menu, {
			id: `grid-preference-menu`,
			anchorEl: menuAnchorEl,
			open: !!menuAnchorEl,
			onClose: handleClose,
			component: List,
			dense: true,
			MenuListProps: { "aria-labelledby": "grid-preferences-btn" },
			sx: {
				"& .MuiMenu-paper": {
					minWidth: 240,
					maxHeight: 320
				},
				"& .MuiListItemSecondaryAction-root": { display: "flex" },
				"& .Mui-selected": {
					color: "text.primary",
					"&:hover": { backgroundColor: "success.main" }
				}
			},
			children: [
				/* @__PURE__ */ jsxs(MenuItem, {
					component: ListItemButton,
					dense: true,
					onClick: () => openDialog(DIALOG_TYPES.ADD),
					children: [/* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(AddIcon, {}) }), t("Add Preference", tOpts)]
				}),
				/* @__PURE__ */ jsxs(MenuItem, {
					component: ListItemButton,
					dense: true,
					divider: !canResetToDefault && preferences?.length > 0,
					onClick: () => openDialog(DIALOG_TYPES.MANAGE),
					children: [/* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(SettingsIcon, {}) }), t("Manage Preferences", tOpts)]
				}),
				canResetToDefault && /* @__PURE__ */ jsxs(MenuItem, {
					component: ListItemButton,
					dense: true,
					divider: preferences?.length > 0,
					onClick: resetToDefault,
					children: [/* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(RefreshIcon, {}) }), t("Reset to Default", tOpts)]
				}),
				preferences?.length > 0 && preferences?.map((ele) => {
					const { prefName, prefDesc, prefId } = ele;
					return /* @__PURE__ */ jsx(MenuItem, {
						onClick: () => applyPreference(ele),
						component: ListItem,
						selected: currentPreference === prefName,
						title: t(prefDesc, tOpts),
						dense: true,
						children: /* @__PURE__ */ jsx(ListItemText, { primary: prefName })
					}, `pref-item-${prefId}`);
				})
			]
		}),
		/* @__PURE__ */ jsxs(DialogComponent, {
			open: dialogState !== DIALOG_TYPES.NONE,
			disableRestoreFocus: true,
			title: /* @__PURE__ */ jsxs(Typography$1, {
				variant: "h5",
				component: "span",
				children: [
					dialogState,
					" ",
					t(isManageDialog ? "Preferences" : "Preference", tOpts)
				]
			}),
			maxWidth: isManageDialog ? "md" : "sm",
			fullWidth: true,
			children: [isFormDialog && /* @__PURE__ */ jsxs(Grid, {
				component: "form",
				onSubmit: formik.handleSubmit,
				rowGap: 2,
				container: true,
				sx: { "& .MuiFormLabel-root:not(.MuiTypography-root)": {
					fontWeight: 400,
					display: "table",
					whiteSpace: "pre-wrap",
					wordWrap: "break-word"
				} },
				children: [
					/* @__PURE__ */ jsx(Grid, {
						size: 12,
						children: /* @__PURE__ */ jsx(TextField$1, {
							value: formik.values.prefName,
							variant: "outlined",
							size: "small",
							margin: "dense",
							label: /* @__PURE__ */ jsxs("span", { children: [
								t("Preference Name", tOpts),
								" ",
								/* @__PURE__ */ jsx("span", {
									style: { color: "red" },
									children: "*"
								})
							] }),
							autoFocus: true,
							name: "prefName",
							onChange: formik.handleChange,
							error: !!formik.errors.prefName,
							helperText: formik.errors.prefName,
							fullWidth: true
						})
					}),
					/* @__PURE__ */ jsx(Grid, {
						size: 12,
						children: /* @__PURE__ */ jsx(TextField$1, {
							value: formik.values.prefDesc,
							variant: "outlined",
							multiline: true,
							rows: 2,
							size: "small",
							margin: "dense",
							label: t("Preference Description", tOpts),
							name: "prefDesc",
							onChange: formik.handleChange,
							error: !!formik.errors.prefDesc,
							helperText: formik.errors.prefDesc,
							fullWidth: true
						})
					}),
					/* @__PURE__ */ jsx(Grid, {
						size: 12,
						children: /* @__PURE__ */ jsx(FormControlLabel, {
							control: /* @__PURE__ */ jsx(Checkbox, {
								checked: formik.values.isDefault,
								name: "isDefault",
								onChange: formik.handleChange
							}),
							label: t("Default", tOpts)
						})
					}),
					/* @__PURE__ */ jsx(Grid, {
						size: 12,
						children: /* @__PURE__ */ jsxs(Stack, {
							direction: "row",
							columnGap: 1,
							style: { justifyContent: "end" },
							children: [/* @__PURE__ */ jsx(Button$1, {
								type: "submit",
								size: "small",
								startIcon: /* @__PURE__ */ jsx(SaveIcon, {}),
								color: "primary",
								variant: "contained",
								disableElevation: true,
								children: t("Save", tOpts)
							}), /* @__PURE__ */ jsx(Button$1, {
								type: "button",
								startIcon: /* @__PURE__ */ jsx(CloseIcon, {}),
								color: "error",
								variant: "contained",
								size: "small",
								onClick: handleDialogClose,
								disableElevation: true,
								children: t("Close", tOpts)
							})]
						})
					})
				]
			}), isManageDialog && /* @__PURE__ */ jsxs(Grid, {
				container: true,
				rowGap: 2,
				children: [/* @__PURE__ */ jsx(Grid, {
					size: 12,
					children: /* @__PURE__ */ jsx(DataGridPremium, {
						sx: {
							"& .MuiTablePagination-selectLabel": { marginTop: 2 },
							"& .MuiTablePagination-displayedRows": { marginTop: 2 },
							"& .MuiDataGrid-columnHeader .MuiInputLabel-shrink": { display: "none" }
						},
						className: "pagination-fix",
						onCellClick,
						columns: gridColumns,
						pageSizeOptions,
						pagination: true,
						rowCount: preferences.length,
						rows: preferences,
						getRowId: (row) => row.prefId,
						slots: { headerFilterMenu: false },
						density: "compact",
						disableDensitySelector: true,
						apiRef,
						disableAggregation: true,
						disableRowGrouping: true,
						disableRowSelectionOnClick: true,
						initialState: { pagination: { paginationModel } },
						localeText
					})
				}), /* @__PURE__ */ jsx(Grid, {
					size: 12,
					children: /* @__PURE__ */ jsx(Stack, {
						direction: "row",
						columnGap: 1,
						style: { justifyContent: "end" },
						children: /* @__PURE__ */ jsx(Button$1, {
							type: "button",
							startIcon: /* @__PURE__ */ jsx(CloseIcon, {}),
							color: "error",
							variant: "contained",
							size: "small",
							onClick: handleDialogClose,
							disableElevation: true,
							children: t("Close", tOpts)
						})
					})
				})]
			})]
		}),
		/* @__PURE__ */ jsxs(DialogComponent, {
			open: openPreferenceExistsModal,
			onConfirm: () => setOpenPreferenceExistsModal(false),
			title: "",
			okText: t("Ok", tOpts),
			cancelText: "",
			children: [
				"\"",
				formik.values.prefName.trim(),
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

// src/lib/components/Grid/helper.js
const convertDefaultSort = (defaultSort, constants, sortRegex) => {
	if (typeof defaultSort !== constants.string) return [];
	return defaultSort.split(",").flatMap((sortField) => {
		sortRegex.lastIndex = 0;
		const sortInfo = sortRegex.exec(sortField);
		if (!sortInfo) return [];
		const [, field, direction = "ASC"] = sortInfo;
		return [{
			field: field.trim(),
			sort: direction.trim().toLowerCase()
		}];
	});
};
const ExportMenuItem = ({ tTranslate, tOpts, handleExport, contentType, type, isPivotExport = false, exportKey, icon }) => /* @__PURE__ */ jsxs(MenuItem$1, {
	onClick: handleExport,
	"data-type": type,
	"data-content-type": contentType,
	"data-is-pivot-export": isPivotExport,
	"data-export-key": exportKey,
	children: [/* @__PURE__ */ jsx(Box, {
		className: "grid-icons",
		sx: {
			pointerEvents: "none",
			marginTop: 1
		},
		children: icon
	}), tTranslate(type, tOpts)]
});
const CustomExportButton = ({ exportFormats, customExportOptions, isStaticDataMode = false, ...props }) => {
	const exportItems = [
		exportFormats.csv !== false && /* @__PURE__ */ jsx(ExportMenuItem, {
			...props,
			icon: /* @__PURE__ */ jsx(GridOn, { fontSize: "small" }),
			type: "CSV",
			contentType: "text/csv",
			exportKey: "csvExport"
		}, "csv"),
		exportFormats.excel !== false && /* @__PURE__ */ jsx(ExportMenuItem, {
			...props,
			icon: /* @__PURE__ */ jsx(TableChart, { fontSize: "small" }),
			type: "Excel",
			contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			exportKey: "excelExport"
		}, "excel"),
		!isStaticDataMode && props.showPivotExportBtn && /* @__PURE__ */ jsx(ExportMenuItem, {
			...props,
			icon: /* @__PURE__ */ jsx(TableChart, { fontSize: "small" }),
			type: "Excel With Pivot",
			contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			isPivotExport: true,
			exportKey: "pivotExport"
		}, "pivot"),
		!isStaticDataMode && exportFormats.xml !== false && /* @__PURE__ */ jsx(ExportMenuItem, {
			...props,
			icon: /* @__PURE__ */ jsx(Code, { fontSize: "small" }),
			type: "XML",
			contentType: "text/xml",
			exportKey: "xmlExport"
		}, "xml"),
		!isStaticDataMode && exportFormats.html !== false && /* @__PURE__ */ jsx(ExportMenuItem, {
			...props,
			icon: /* @__PURE__ */ jsx(Language, { fontSize: "small" }),
			type: "HTML",
			contentType: "text/html",
			exportKey: "htmlExport"
		}, "html"),
		!isStaticDataMode && exportFormats.json !== false && /* @__PURE__ */ jsx(ExportMenuItem, {
			...props,
			icon: /* @__PURE__ */ jsx(DataObject, { fontSize: "small" }),
			type: "JSON",
			contentType: "application/json",
			exportKey: "jsonExport"
		}, "json"),
		!isStaticDataMode && Array.isArray(customExportOptions) && customExportOptions.map((item) => /* @__PURE__ */ jsx(ExportMenuItem, {
			...props,
			icon: item.icon || /* @__PURE__ */ jsx(TableChart, { fontSize: "small" }),
			type: item.label || "Excel",
			exportKey: item.key,
			contentType: item.contentType || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			handleExport: item.handleExport || props.handleExport
		}, item.key || item.label || item.contentType))
	].flat().filter(Boolean);
	if (exportItems.length === 0) return null;
	return /* @__PURE__ */ jsx(GridToolbarExportContainer, {
		...props,
		children: exportItems
	});
};
const getDefaultOperator = (type, customOperator) => {
	if (customOperator) return customOperator;
	switch (type) {
		case "string": return "startsWith";
		case "number": return "=";
		case "date":
		case "dateTime": return "is";
		case "boolean": return "is";
		case "select":
		case "lookup": return "isAnyOf";
		default: return "startsWith";
	}
};
const areEqual = (prevProps = {}, nextProps = {}) => {
	let equal = true;
	for (const o in prevProps) if (prevProps[o] !== nextProps[o]) equal = false;
	for (const o in nextProps) if (!(o in prevProps)) equal = false;
	return equal;
};
/**
* Height for a split panel being dragged, clamped so neither side can be dragged out of existence.
* `delta` is the pixels the handle has moved since the drag started - negative is upwards, which
* grows the panel, so it subtracts.
*
* The parent's floor wins when the container is too short to honour both: the panel gets squeezed to
* its own minimum rather than the clamp inverting and jumping the handle.
*/
const clampSplitHeight = ({ startHeight, delta, containerHeight, minPanelHeight, minSiblingHeight }) => {
	const maxHeight = Math.max(containerHeight - minSiblingHeight, minPanelHeight);
	return Math.min(Math.max(startHeight - delta, minPanelHeight), maxHeight);
};

// src/lib/components/Grid/ToolbarFilter.js
dayjs.extend(utcPlugin);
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
		const label = column.type === "number" || column.type === "string" && operator !== "startsWith" ? column.type === "number" ? `${operatorLabel} ${baseLabel}` : `${baseLabel} (${operatorLabel})` : baseLabel;
		switch (column.type) {
			case "string": return /* @__PURE__ */ jsx(TextField$1, {
				variant: "standard",
				label: tTranslate(label, tOpts),
				value: filterValue,
				onChange: (e) => handleFilterChange(e.target.value),
				type: "text",
				size: "small",
				sx: { minWidth: 150 }
			});
			case "number": return /* @__PURE__ */ jsx(TextField$1, {
				variant: "standard",
				label: tTranslate(label, tOpts),
				value: filterValue,
				onChange: (e) => handleFilterChange(e.target.value),
				type: "text",
				inputProps: { inputMode: "numeric" },
				size: "small",
				sx: { minWidth: 150 }
			});
			case "boolean": {
				const booleanSelectValue = filterValue === "" || filterValue === void 0 || filterValue === null ? "" : filterValue === true || filterValue === "true" ? "true" : filterValue === false || filterValue === "false" ? "false" : "";
				return /* @__PURE__ */ jsxs(FormControl, {
					variant: "standard",
					sx: { minWidth: 150 },
					children: [/* @__PURE__ */ jsx(InputLabel, { children: tTranslate(label, tOpts) }), /* @__PURE__ */ jsxs(Select, {
						value: booleanSelectValue,
						onChange: (e) => {
							const val = e.target.value;
							let newValue;
							if (val === "") newValue = "";
							else if (val === "true") newValue = true;
							else if (val === "false") newValue = false;
							else newValue = val;
							handleFilterChange(newValue);
						},
						size: "small",
						children: [
							/* @__PURE__ */ jsx(MenuItem, {
								value: "",
								children: tTranslate("All", tOpts)
							}),
							/* @__PURE__ */ jsx(MenuItem, {
								value: "true",
								children: tTranslate("True", tOpts)
							}),
							/* @__PURE__ */ jsx(MenuItem, {
								value: "false",
								children: tTranslate("False", tOpts)
							})
						]
					})]
				});
			}
			case "select":
			case "singleSelect":
			case "lookup": {
				const options = column.customLookup || lookupData?.[column.lookup] || [];
				const normalizedOptions = typeof column.lookup === "string" ? options.map((option) => ({
					label: option?.label || "",
					value: option?.value ?? ""
				})) : options;
				const selectValue = utils.normalizeFilterValue({
					value: filterValue,
					operator,
					isMultiple
				});
				const displayLimit = 1;
				return /* @__PURE__ */ jsxs(FormControl, {
					variant: "standard",
					sx: { minWidth: 150 },
					children: [/* @__PURE__ */ jsx(InputLabel, { children: tTranslate(label, tOpts) }), /* @__PURE__ */ jsx(Select, {
						value: selectValue,
						onChange: (e) => handleFilterChange(e.target.value),
						multiple: isMultiple,
						size: "small",
						renderValue: (selected) => {
							const labels = (Array.isArray(selected) ? selected : selected != null && selected !== "" ? [selected] : []).flatMap((v) => {
								if (v && typeof v === "object" && "label" in v) return [tTranslate(v.label, tOpts)];
								const opt = normalizedOptions.find((o) => String(o.value) === String(v));
								return opt ? [tTranslate(opt.label, tOpts)] : [];
							});
							if (labels.length === 0) return "";
							if (labels.length <= displayLimit) return labels.join(", ");
							const firstTwo = labels.slice(0, displayLimit).join(", ");
							const remaining = labels.length - displayLimit;
							const full = labels.join(", ");
							return /* @__PURE__ */ jsx(Tooltip, {
								title: full,
								placement: "top",
								children: /* @__PURE__ */ jsx("span", { children: `${firstTwo} +${remaining}` })
							});
						},
						children: normalizedOptions.map((option) => /* @__PURE__ */ jsx(MenuItem, {
							value: option.value,
							children: tTranslate(option.label, tOpts)
						}, option.value))
					})]
				});
			}
			case "date":
			case "dateTime": {
				const columnType = column.type;
				const filterFormat = fixedFilterFormat[columnType];
				const format = systemDateTimeFormat(columnType === "date", false, stateData.dateTime);
				const DateComponent = columnType === "dateTime" ? DateTimePicker$1 : DatePicker$1;
				let dateValue = null;
				if (filterValue) {
					const parsedDate = dayjs(filterValue);
					dateValue = parsedDate.isValid() ? parsedDate : null;
				}
				return /* @__PURE__ */ jsx(LocalizationProvider, {
					dateAdapter: AdapterDayjs,
					children: /* @__PURE__ */ jsx(DateComponent, {
						label: tTranslate(label, tOpts),
						format,
						value: dateValue,
						onChange: (newValue) => {
							if (!newValue || !newValue.isValid()) handleFilterChange(null);
							else handleFilterChange(newValue.format(filterFormat));
						},
						slotProps: { textField: {
							variant: "standard",
							size: "small",
							sx: { minWidth: 150 }
						} }
					})
				});
			}
			default: return /* @__PURE__ */ jsx(TextField$1, {
				variant: "standard",
				label: tTranslate(label, tOpts),
				value: filterValue,
				onChange: (e) => handleFilterChange(e.target.value),
				size: "small",
				sx: { minWidth: 150 }
			});
		}
	};
	return renderFilterInput();
};

// src/lib/components/Grid/CustomToolbar.js
const ButtonWithMargin = styled$1(Button)({ margin: "6px" });
const GridToolBar = styled$1(Toolbar)({
	display: "flex",
	alignItems: "center",
	gap: "1.5rem",
	flexWrap: "nowrap",
	whiteSpace: "nowrap",
	minHeight: "auto",
	borderBottom: "none"
});
const hasNonEmptyValue = (value) => value !== null && value !== void 0 && value !== "" && !(Array.isArray(value) && value.length === 0);
const filterValidItems$1 = (items = []) => items.filter((item) => ["isEmpty", "isNotEmpty"].includes(item.operator) || hasNonEmptyValue(item.value));
const CustomToolbar = function(props) {
	const { model, data, currentPreference, hasRestoredListState, preferences, reloadPreferences, isReadOnly, canAdd, canDelete, forAssignment, showAddIcon, onAdd, selectionApi, rowSelectionModel, selectAll, available, onAssign, assigned, onUnassign, effectivePermissions, clearFilters, handleExport, preferenceKey, apiRef, tTranslate, tOpts, filterModel, setFilterModel, onPreferenceChange, onResetToDefault, toolbarItems, gridColumns, customExportOptions, isStaticDataMode } = props;
	const addText = model.customAddText || (model.title ? `Add ${model.title}` : "Add");
	const activeFilterCount = filterValidItems$1(filterModel?.items || []).length || 0;
	const toolbarFilterColumns = gridColumns?.filter((col) => col.toolbarFilter) || [];
	const lookupData = data?.lookups || {};
	const records = data?.records || [];
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("div", {
		style: {
			display: "flex",
			justifyContent: "space-between",
			padding: "5px 10px"
		},
		children: [/* @__PURE__ */ jsxs("div", { children: [
			model.gridSubTitle && /* @__PURE__ */ jsxs(Typography, {
				variant: "h6",
				component: "h3",
				textAlign: "center",
				sx: { ml: 1 },
				children: [" ", tTranslate(model.gridSubTitle, tOpts)]
			}),
			currentPreference && model.showPreferenceInHeader && /* @__PURE__ */ jsxs(Typography, {
				className: "preference-name-text",
				variant: "h6",
				component: "h6",
				textAlign: "center",
				sx: { ml: 1 },
				children: [
					tTranslate("Applied Preference", tOpts),
					": ",
					currentPreference
				]
			}),
			(isReadOnly || !canAdd && !forAssignment) && /* @__PURE__ */ jsxs(Typography, {
				variant: "h6",
				component: "h3",
				textAlign: "center",
				sx: { ml: 1 },
				children: [" ", !canAdd || isReadOnly ? "" : model.title]
			}),
			!forAssignment && canAdd && !isReadOnly && /* @__PURE__ */ jsx(ButtonWithMargin, {
				startIcon: !showAddIcon ? null : /* @__PURE__ */ jsx(AddIcon, {}),
				onClick: onAdd,
				size: "medium",
				variant: "contained",
				children: tTranslate(addText, tOpts)
			}),
			Boolean(props.headerActions) && props.headerActions,
			selectionApi.length && records.length ? /* @__PURE__ */ jsx(ButtonWithMargin, {
				onClick: selectAll,
				size: "medium",
				variant: "contained",
				children: rowSelectionModel.ids.size === records.length ? tTranslate("Deselect All", tOpts) : tTranslate("Select All", tOpts)
			}) : /* @__PURE__ */ jsx(Fragment, {}),
			available && /* @__PURE__ */ jsx(ButtonWithMargin, {
				disabled: !canAdd || isReadOnly,
				startIcon: !showAddIcon ? null : /* @__PURE__ */ jsx(AddIcon, {}),
				onClick: onAssign,
				size: "medium",
				variant: "contained",
				children: tTranslate("Assign", tOpts)
			}),
			assigned && /* @__PURE__ */ jsx(ButtonWithMargin, {
				disabled: !canDelete || isReadOnly,
				startIcon: !showAddIcon ? null : /* @__PURE__ */ jsx(RemoveIcon, {}),
				onClick: onUnassign,
				size: "medium",
				variant: "contained",
				children: tTranslate("Remove", tOpts)
			})
		] }), /* @__PURE__ */ jsxs(GridToolBar, { children: [
			effectivePermissions.showColumnsOrder && /* @__PURE__ */ jsx(ColumnsPanelTrigger, { render: (triggerProps) => /* @__PURE__ */ jsx(Button, {
				...triggerProps,
				startIcon: /* @__PURE__ */ jsx(ViewColumnIcon, {}),
				size: "small",
				variant: "text",
				children: tTranslate("COLUMNS", tOpts)
			}) }),
			effectivePermissions.filter && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(FilterPanelTrigger, { render: (triggerProps) => /* @__PURE__ */ jsx(Button, {
				...triggerProps,
				startIcon: /* @__PURE__ */ jsx(Badge, {
					badgeContent: activeFilterCount,
					color: "primary",
					children: /* @__PURE__ */ jsx(FilterListIcon, {})
				}),
				size: "small",
				variant: "text",
				children: tTranslate("FILTERS", tOpts)
			}) }), /* @__PURE__ */ jsx(Button, {
				startIcon: /* @__PURE__ */ jsx(FilterListOffIcon, {}),
				onClick: clearFilters,
				size: "small",
				children: tTranslate("CLEAR FILTER", tOpts)
			})] }),
			effectivePermissions.export && /* @__PURE__ */ jsx(CustomExportButton, {
				handleExport,
				showPivotExportBtn: model.pivotApi,
				exportFormats: model.exportFormats || {},
				customExportOptions,
				tTranslate,
				tOpts,
				isStaticDataMode
			}),
			toolbarItems,
			preferenceKey && /* @__PURE__ */ jsx(GridPreferences, {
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
		] })]
	}), /* @__PURE__ */ jsx(Box$1, {
		sx: {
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
	return /* @__PURE__ */ jsx(Box, {
		role: "separator",
		"aria-orientation": "horizontal",
		"aria-label": label,
		tabIndex: 0,
		onPointerDown: handlePointerDown,
		onPointerMove: handlePointerMove,
		onPointerUp: handlePointerUp,
		onPointerCancel: handlePointerUp,
		onKeyDown: handleKeyDown,
		sx: {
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
			borderRadius: 1,
			"&:hover .split-resizer-grip, &:focus-visible .split-resizer-grip": { bgcolor: "primary.main" },
			"&:focus-visible": {
				outline: "2px solid",
				outlineColor: "primary.main",
				outlineOffset: 2
			}
		},
		children: /* @__PURE__ */ jsx(Box, {
			className: "split-resizer-grip",
			sx: {
				width: 48,
				height: 4,
				borderRadius: 2,
				bgcolor: "divider",
				transition: "background-color 150ms"
			}
		})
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
		tOpts: React$1.useMemo(() => ({
			t: translate,
			i18n
		}), [translate, i18n]),
		tTranslate: model?.tTranslate ?? ((key) => key)
	};
}

// src/lib/hooks/useCascadingLookup.js
const emptyValues = [
	null,
	void 0,
	""
];
function useCascadingLookup({ column, formik, lookups, dependsOn = [], isAutoComplete = false, userSelected, model, lazy = false }) {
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
		for (const dependency of dependsOn) toReturn[dependency] = formik?.values?.[dependency];
		return toReturn;
	}, [dependsOnKey, ...dependsOn.map((dep) => formik?.values?.[dep])]);
	const initialOptions = useMemo(() => {
		if (dependsOn.length) return [];
		return column.customLookup || (typeof column.lookup === "string" ? lookups[column.lookup] : column.lookup);
	}, [
		column.customLookup,
		column.lookup,
		lookups,
		dependsOn
	]);
	const fetchOptions = useCallback(async ({ search = "", start = 0, limit, lookupId, append = false, isStale } = {}) => {
		if (!column.lookup || !model || !api) return;
		if (!Object.values(dependencyValues).every((value) => !emptyValues.includes(value))) {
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
			if (typeof isStale === "function" && isStale()) return;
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
			snackbar.showError("Could not load lookups", error.message);
		} finally {
			setIsLoading(false);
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
			fetchOptions();
			return;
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
const RemoteSelectField = React$1.memo(function RemoteSelectField({ column, field, formik, model, lookups = EMPTY_OBJECT, dependsOn = EMPTY_ARRAY, tTranslate = (k) => k, tOpts = EMPTY_OBJECT, filterMode = false, filterValue, onFilterChange, multiSelect: multiSelectProp }) {
	const chunkSize = column.pageSize || DEFAULT_PAGE_SIZE;
	const isMultiSelect = Boolean(multiSelectProp) || Boolean(column.multiSelect) && !filterMode;
	const isReadOnly = Boolean(column.readOnly);
	const { options, fetchOptions, labelMap } = useCascadingLookup({
		column,
		formik,
		lookups,
		dependsOn,
		model,
		lazy: true
	});
	const rawValue = filterMode ? filterValue : formik?.values[field];
	const currentValue = useMemo(() => {
		if (isMultiSelect) {
			if (!rawValue || rawValue.length === 0) return EMPTY_ARRAY;
			if (!Array.isArray(rawValue)) return String(rawValue).split(",").map((v) => v.trim()).map((v) => isNaN(v) ? v : Number(v));
			return rawValue;
		}
		if (rawValue === 0 || rawValue === "0" || rawValue == null) return "";
		return rawValue;
	}, [rawValue, isMultiSelect]);
	const [open, setOpen] = useState(false);
	const [isFocused, setIsFocused] = useState(false);
	const [hasMore, setHasMore] = useState(true);
	const [searchInput, setSearchInput] = useState("");
	const searchTerm = useDebounce(searchInput, SEARCH_DEBOUNCE_MS);
	const [isChunkLoading, setIsChunkLoading] = useState(false);
	const latestRequestId = useRef(0);
	const [listboxNode, setListboxNode] = useState(null);
	const [pendingScrollRestore, setPendingScrollRestore] = useState(null);
	const loadChunk = useCallback(async ({ start, append }) => {
		const requestId = ++latestRequestId.current;
		const isStale = () => requestId !== latestRequestId.current;
		setIsChunkLoading(true);
		try {
			const result = await fetchOptions({
				search: searchTerm,
				start,
				limit: chunkSize,
				append,
				isStale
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
		setPendingScrollRestore(null);
		loadChunk({
			start: 0,
			append: false
		});
	}, [open, loadChunk]);
	useEffect(() => {
		if (pendingScrollRestore == null || !listboxNode) return;
		listboxNode.scrollTop = pendingScrollRestore;
		setPendingScrollRestore(null);
	}, [options]);
	const handleScroll = useCallback((e) => {
		if (isChunkLoading || !hasMore) return;
		const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
		if (scrollHeight - scrollTop - clientHeight > SCROLL_LOAD_MORE_THRESHOLD_PX) return;
		setPendingScrollRestore(scrollTop);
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
	const requestedLookupIdsRef = useRef(/* @__PURE__ */ new Set());
	const selectedIds = isMultiSelect ? currentValue : currentValue !== "" ? [currentValue] : [];
	const selectedIdsKey = selectedIds.map(String).join(",");
	useEffect(() => {
		const missingIds = selectedIds.filter((id) => {
			const idKey = String(id);
			if (!id || Number(id) === 0) return false;
			if (Object.prototype.hasOwnProperty.call(labelMap, idKey)) return false;
			return !requestedLookupIdsRef.current.has(idKey);
		});
		if (!missingIds.length) return;
		missingIds.forEach((id) => requestedLookupIdsRef.current.add(String(id)));
		fetchOptions({ lookupId: missingIds.length === 1 ? missingIds[0] : missingIds }).then((result) => {
			if (!result) missingIds.forEach((id) => requestedLookupIdsRef.current.delete(String(id)));
		});
	}, [selectedIdsKey, fetchOptions]);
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
	const handleFocus = useCallback(() => setIsFocused(true), []);
	const handleBlur = useCallback(() => setIsFocused(false), []);
	const handleInputChange = useCallback((e, value, reason) => {
		if (reason === "input" || reason === "clear" || reason === "blur") setSearchInput(value);
	}, []);
	const selectionSignature = isMultiSelect ? currentValue.map(String).join(",") : String(currentValue);
	useEffect(() => {
		setSearchInput("");
	}, [selectionSignature]);
	const applyValue = useCallback((val) => {
		if (filterMode) onFilterChange?.(val);
		else if (formik) {
			formik.setFieldValue(field, val);
			if (typeof column.onChange === "function") column.onChange({
				formik,
				value: val,
				t: tTranslate,
				tOpts
			});
		}
	}, [
		filterMode,
		onFilterChange,
		formik,
		field,
		column,
		tTranslate,
		tOpts
	]);
	const handleChange = useCallback((e, newValue) => {
		applyValue(isMultiSelect ? newValue.map((o) => o.value) : newValue ? newValue.value : "");
	}, [isMultiSelect, applyValue]);
	const isOptionDisabled = useCallback((option) => {
		if (option?.isDisabled) return true;
		if (filterMode || typeof column.getOptionDisabled !== "function") return false;
		return Boolean(column.getOptionDisabled(option));
	}, [filterMode, column]);
	const getOptionSx = useCallback((option) => {
		if (typeof column.getOptionSx !== "function") return void 0;
		return column.getOptionSx(option);
	}, [column]);
	const control = /* @__PURE__ */ jsx(Autocomplete, {
		multiple: isMultiSelect,
		disabled: isReadOnly,
		options,
		sx: {
			"& .MuiAutocomplete-clearIndicator": { visibility: "visible" },
			"& .MuiAutocomplete-inputRoot": { flexWrap: "wrap" }
		},
		getOptionKey: (option) => option.value,
		getOptionDisabled: isOptionDisabled,
		filterOptions: (x) => x,
		loading: isChunkLoading,
		loadingText: `${tTranslate("Loading", tOpts)}...`,
		noOptionsText: searchInput ? `${tTranslate("No results for", tOpts)} "${searchInput}"` : tTranslate("No options available", tOpts),
		getOptionLabel: (option) => option.label ?? "",
		isOptionEqualToValue: (option, value) => String(option.value) === String(value.value),
		value: selectedValue,
		onChange: handleChange,
		onOpen: handleOpen,
		onClose: handleClose,
		onFocus: handleFocus,
		onBlur: handleBlur,
		onInputChange: handleInputChange,
		disableCloseOnSelect: isMultiSelect,
		size: "small",
		popupIcon: /* @__PURE__ */ jsx(KeyboardArrowDownIcon, {}),
		fullWidth: true,
		slotProps: {
			paper: { sx: { pt: 1 } },
			listbox: {
				ref: setListboxNode,
				onScroll: handleScroll,
				style: {
					maxHeight: 280,
					paddingTop: 0
				}
			}
		},
		renderTags: (tagValue, getTagProps) => {
			const tagLimit = column.limitTags || 5;
			if (!isFocused && tagValue.length > tagLimit) {
				const hiddenCount = tagValue.length - tagLimit;
				return /* @__PURE__ */ jsxs(Fragment, { children: [tagValue.slice(0, tagLimit).map((option, index) => {
					const { key, ...tagProps } = getTagProps({ index });
					return /* @__PURE__ */ jsx(Chip, {
						...tagProps,
						label: option.label,
						size: "small"
					}, key);
				}), /* @__PURE__ */ jsx(Typography$1, {
					component: "span",
					variant: "body2",
					color: "text.secondary",
					sx: { ml: .5 },
					"aria-label": `${hiddenCount} ${tTranslate("more selected", tOpts)}`,
					title: `${hiddenCount} ${tTranslate("more selected", tOpts)}`,
					children: `+${hiddenCount}`
				})] });
			}
			return /* @__PURE__ */ jsx(Box$1, {
				sx: {
					display: "flex",
					flexWrap: "wrap",
					gap: .5,
					width: "100%",
					maxHeight: 180,
					overflowY: "auto"
				},
				children: tagValue.map((option, index) => {
					const { key, ...tagProps } = getTagProps({ index });
					return /* @__PURE__ */ jsx(Chip, {
						...tagProps,
						label: option.label,
						size: "small"
					}, key);
				})
			});
		},
		renderOption: (props, option, { selected }) => {
			const { key, ...optionProps } = props;
			return /* @__PURE__ */ jsxs("li", {
				...optionProps,
				children: [isMultiSelect && /* @__PURE__ */ jsx(Checkbox, {
					size: "small",
					disableRipple: true,
					sx: {
						mr: 1,
						p: 0
					},
					checked: selected
				}), /* @__PURE__ */ jsx(Typography$1, {
					variant: "body2",
					noWrap: true,
					sx: getOptionSx(option),
					children: option.label
				})]
			}, key);
		},
		renderInput: (params) => /* @__PURE__ */ jsx(TextField$1, {
			...params,
			variant: filterMode ? "outlined" : "standard",
			error: !filterMode && Boolean(formik?.touched[field] && formik?.errors[field]),
			InputProps: {
				...params.InputProps,
				endAdornment: /* @__PURE__ */ jsxs(Fragment, { children: [isChunkLoading && /* @__PURE__ */ jsx(CircularProgress, {
					color: "inherit",
					size: 16
				}), params.InputProps.endAdornment] })
			}
		})
	});
	if (filterMode) return control;
	return /* @__PURE__ */ jsxs(FormControl, {
		fullWidth: true,
		error: Boolean(formik?.touched[field] && formik?.errors[field]),
		variant: "standard",
		children: [control, /* @__PURE__ */ jsx(FormHelperText, { children: formik?.touched[field] && formik?.errors[field] })]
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

// src/lib/components/Grid/serverGrouping.js
/**
* The grouping column's cell for server-side row grouping.
*
* A group summary row arrives from the list API carrying `childrenCount` - the group's leaf count
* over the whole filtered set, not just the rows paged onto this page - alongside any aggregates.
* MUI's own tree cell instead appends its filtered descendant count, which only counts the group's
* rows present on the current page, so a group of 120 split across pages reads as "(50)". This
* renders the server's figure so the count stays the group's total however the rows are paged.
*
* Leaf rows render nothing here: their own cell for the grouped column already shows the value.
*/
function ServerGroupingCell({ id, row, rowNode, value }) {
	const apiRef = useGridApiContext();
	if (!row?.__isGroupRow) return null;
	const expanded = Boolean(rowNode?.childrenExpanded);
	const ToggleIcon = expanded ? KeyboardArrowDownIcon : KeyboardArrowRightIcon;
	const toggle = (event) => {
		event.stopPropagation();
		apiRef.current.setRowChildrenExpansion(id, !expanded);
	};
	return /* @__PURE__ */ jsxs(Box, {
		sx: {
			display: "flex",
			alignItems: "center",
			gap: .25,
			minWidth: 0
		},
		children: [/* @__PURE__ */ jsx(IconButton$1, {
			size: "small",
			tabIndex: -1,
			onClick: toggle,
			"aria-expanded": expanded,
			"aria-label": String(value ?? ""),
			children: /* @__PURE__ */ jsx(ToggleIcon, { fontSize: "inherit" })
		}), /* @__PURE__ */ jsxs(Box, {
			component: "span",
			sx: {
				overflow: "hidden",
				textOverflow: "ellipsis",
				whiteSpace: "nowrap"
			},
			children: [value, row.childrenCount === void 0 ? "" : ` (${row.childrenCount})`]
		})]
	});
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
	"article": /* @__PURE__ */ jsx(ArticleIcon, {}),
	"edit": /* @__PURE__ */ jsx(EditIcon, {}),
	"copy": /* @__PURE__ */ jsx(CopyIcon, {}),
	"delete": /* @__PURE__ */ jsx(DeleteIcon, {}),
	"history": /* @__PURE__ */ jsx(HistoryIcon, {}),
	"download": /* @__PURE__ */ jsx(FileDownloadIcon, {})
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
	defaultActionWidth: 50
};
const NO_VALUE_OPERATORS = ["isEmpty", "isNotEmpty"];
const EMPTY_IS_ANY_OF_OPERATOR_FILTERS = Object.freeze([
	"isEmpty",
	"isNotEmpty",
	"isAnyOf"
]);
const PASTE_VALUE_SEPARATOR_REGEX = /\r\n|\r|\n|,/;
const TYPE_VALUE_SEPARATOR_REGEX = /,/;
const MultiValueTagInput = (props) => {
	const { item, applyValue, slotProps, ...other } = props;
	const [inputValue, setInputValue] = useState("");
	const commitValues = (newValues) => {
		const mergedValues = [...Array.isArray(item.value) ? item.value.map(String) : [], ...newValues].filter((value, index, array) => array.indexOf(value) === index);
		applyValue({
			...item,
			value: mergedValues
		});
	};
	const rootSlotProps = slotProps?.root;
	const handlePaste = (event) => {
		rootSlotProps?.onPaste?.(event);
		if (event.defaultPrevented) return;
		const pastedValues = (event.clipboardData?.getData?.("text") ?? "").split(PASTE_VALUE_SEPARATOR_REGEX).map((value) => value.trim()).filter((value) => value !== "");
		if (pastedValues.length === 0) return;
		event.preventDefault();
		commitValues(pastedValues);
		setInputValue("");
	};
	const handleInputChange = (event, newInputValue, reason) => {
		if (reason !== "input") {
			setInputValue(newInputValue);
			return;
		}
		const segments = newInputValue.split(TYPE_VALUE_SEPARATOR_REGEX);
		const completedValues = [];
		for (const segment of segments.slice(0, -1)) {
			const value = segment.trim();
			if (value !== "") completedValues.push(value);
		}
		if (completedValues.length > 0) commitValues(completedValues);
		setInputValue(segments[segments.length - 1].replace(/^\s+/, ""));
	};
	return /* @__PURE__ */ jsx(GridFilterInputMultipleValue, {
		...other,
		item,
		applyValue,
		inputValue,
		onInputChange: handleInputChange,
		slotProps: {
			...slotProps,
			root: {
				...rootSlotProps,
				onPaste: handlePaste
			}
		}
	});
};
const withMultiValueTagInput = (operators) => operators.map((op) => op.value === "isAnyOf" ? {
	...op,
	InputComponent: MultiValueTagInput
} : op);
const getStringOperatorsStartsWithFirst = () => {
	const operators = withMultiValueTagInput(getGridStringOperators());
	const startsWithIndex = operators.findIndex((op) => op.value === "startsWith");
	if (startsWithIndex <= 0) return operators;
	return [operators[startsWithIndex], ...operators.filter((op) => op.value !== "startsWith")];
};
const DEFAULT_FILTER_OPERATORS_BY_TYPE = {
	string: getStringOperatorsStartsWithFirst,
	number: getGridNumericOperators,
	boolean: getGridBooleanOperators,
	singleSelect: getGridSingleSelectOperators
};
const NUMERIC_COLUMN_TYPES = [
	"number",
	"decimal",
	"currency",
	"percentage"
];
const resolveFilterOperators = ({ overrides, column }) => overrides.filterOperators ?? DEFAULT_FILTER_OPERATORS_BY_TYPE[overrides.type ?? column.type ?? "string"]?.() ?? getStringOperatorsStartsWithFirst();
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
	if (params.value) return /* @__PURE__ */ jsx(CheckIcon, { style: { color: "green" } });
	else return /* @__PURE__ */ jsx(CloseIcon, { style: { color: "gray" } });
};
const gridGroupByColumnName = [
	"__row_group_by_columns_group__",
	"__detail_panel_toggle__",
	TREE_DATA_GROUPING_FIELD
];
const DeleteContentText = styled$1("span")({
	width: "100%",
	whiteSpace: "nowrap",
	overflow: "hidden",
	textOverflow: "ellipsis"
});
const CustomCheckBox = ({ params, handleSelectRow, idProperty }) => {
	const apiRef = useGridApiContext();
	const rowId = params.row[idProperty];
	const isChecked = useGridSelector(apiRef, gridRowSelectionStateSelector)?.ids?.has(rowId) ?? false;
	const handleCheckboxClick = (event) => {
		event.stopPropagation();
		handleSelectRow({ row: params.row });
	};
	return /* @__PURE__ */ jsx(Checkbox$1, {
		onClick: handleCheckboxClick,
		checked: isChecked,
		color: "primary",
		value: rowId,
		inputProps: { "aria-label": "checkbox" }
	});
};
const GridBase = memo(({ model, columns, api, defaultSort, setActiveRecord, parentFilters, parent, relationName, where, title, showPageTitle, permissions, selected, assigned, available, disableCellRedirect = false, onAssignChange, customStyle, onCellClick, showRowsSelected, customFilters, onRowDoubleClick, onRowClick = () => {}, gridStyle, additionalFilters, onCellDoubleClickOverride, onAddOverride, dynamicColumns, toolbarItems, readOnly = false, onListParamsChange, apiRef: propsApiRef, baseFilters, customExportOptions, sx: propsSx, gridProps, childGridsContainerHeight: propsChildGridsContainerHeight, preserveListState: preserveListStateProp, extraParamsComparison = "reference", refreshKey, ...props }) => {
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
	const internalRef = useGridApiRef();
	const apiRef = propsApiRef ?? internalRef;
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
	const { stateData, formatDate, getApiEndpoint, buildUrl, setPageTitle } = useStateContext();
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
	const { addUrlParamKey, searchParamKey, hideBreadcrumb = false, tableName, showHistory = true, hideBreadcrumbInGrid = false, breadcrumbColor, disablePivoting = false, columnHeaderHeight = 70, disablePagination = false, showToolbar = true } = model;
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
	const getTreeDataPath = useCallback((row) => {
		const groupValue = row[serverGroupField];
		if (groupValue == null) return [String(row[idProperty])];
		return row.__isGroupRow ? [String(groupValue)] : [String(groupValue), String(row[idProperty])];
	}, [serverGroupField, idProperty]);
	const rowCount = data.recordCount;
	const defaultGridStateRef = useRef(null);
	const pendingLayoutRef = useRef(null);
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
			if (!areEqual(groupingModel, restoredState.rowGrouping.model)) pendingLayoutRef.current = {
				columns: restoredState.columns,
				pinnedColumns: restoredState.pinnedColumns
			};
			setGroupingModel((previous) => areEqual(previous, restoredState.rowGrouping.model) ? previous : restoredState.rowGrouping.model);
			apiRef.current.restoreState(restoredState);
		}
		setCurrentPreference(preferenceName);
	}, [apiRef, groupingModel]);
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
		const { columns, pinnedColumns } = defaultGridStateRef.current;
		pendingLayoutRef.current = {
			columns,
			pinnedColumns
		};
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
	const handleSelectRow = useCallback(({ row }) => {
		const rowId = row[idProperty];
		setRowSelectionModel((prevModel) => {
			const newIds = new Set(prevModel?.ids || []);
			if (newIds.has(rowId)) newIds.delete(rowId);
			else newIds.add(rowId);
			return {
				type: "include",
				ids: newIds
			};
		});
	}, [idProperty]);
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
		"boolean": { renderCell: booleanIconRenderer },
		"select": {
			"type": "singleSelect",
			"valueOptions": "lookup"
		},
		"lookup": {
			"type": "singleSelect",
			"valueOptions": "lookup"
		},
		"selection": { renderCell: (params) => /* @__PURE__ */ jsx(CustomCheckBox, {
			params,
			handleSelectRow,
			idProperty
		}) },
		"percentage": {
			type: "number",
			align: "right",
			filterOperators: [...getGridNumericOperators()].filter((op) => !["!="].includes(op.value)),
			"valueFormatter": ({ value }) => {
				if (value == null) return "";
				const numericValue = Number(value);
				return !isNaN(numericValue) ? `${numericValue.toFixed(1)}%` : "";
			}
		},
		"currency": {
			type: "number",
			align: "right",
			filterOperators: [...getGridNumericOperators()].filter((op) => !["!="].includes(op.value)),
			"valueFormatter": ({ value }) => {
				if (value == null) return "";
				const symbol = currencySymbol || "";
				return symbol ? `${symbol}${value}` : String(value);
			}
		},
		"remoteSelect": {
			"type": "singleSelect",
			filterOperators: remoteLookupFilterOperators
		}
	}), [
		stateData.dateTime,
		currencySymbol,
		handleSelectRow,
		idProperty,
		remoteLookupFilterOperators,
		formatDate
	]);
	useEffect(() => {
		dataRef.current = data;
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
	const createAction = useCallback(({ key, title, icon, color = "primary", disabled, otherProps }) => /* @__PURE__ */ jsx(GridActionsCellItem, {
		icon: /* @__PURE__ */ jsx(Tooltip, {
			title: tTranslate(title, tOpts),
			children: iconMapper[icon] || icon || tTranslate(title, tOpts)
		}),
		"data-action": key,
		label: tTranslate(title, tOpts),
		color,
		disabled,
		...otherProps
	}, key), [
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
			left: [GRID_CHECKBOX_SELECTION_COL_DEF.field],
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
			if (updatedColumnType[column.type]) Object.assign(overrides, updatedColumnType[column.type]);
			if (column.filterOperators) overrides.filterOperators = column.filterOperators;
			else if (!overrides.filterOperators && (overrides.type ?? column.type ?? "string") === "string") overrides.filterOperators = getStringOperatorsStartsWithFirst();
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
			if (column.linkTo || column.link && (!opensRecordForm || canOpenFromCell)) overrides.cellClassName = "mui-grid-linkColumn";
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
				width: (model.actionWidth ?? constants.defaultActionWidth) * gridActionConfig.length,
				hidable: false,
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
	const previousGridColumns = useRef(gridColumns);
	useLayoutEffect(() => {
		if (previousGridColumns.current === gridColumns) return;
		const previous = previousGridColumns.current;
		previousGridColumns.current = gridColumns;
		if (previous.length === gridColumns.length && previous.every(({ field }, index) => field === gridColumns[index].field)) {
			const { columns, pinnedColumns } = apiRef.current?.exportState() ?? {};
			if (columns) pendingLayoutRef.current = {
				columns: {
					orderedFields: columns.orderedFields,
					dimensions: columns.dimensions
				},
				pinnedColumns
			};
		}
	}, [apiRef, gridColumns]);
	useEffect(() => {
		if (!pendingLayoutRef.current) return;
		const state = pendingLayoutRef.current;
		pendingLayoutRef.current = null;
		apiRef.current.restoreState(state);
	}, [apiRef, gridColumns]);
	const groupingColDef = useMemo(() => {
		if (!serverGroupField) return void 0;
		return {
			headerName: gridColumns.find((col) => col.field === serverGroupField)?.headerName || serverGroupField,
			valueGetter: (value, row) => row.__isGroupRow ? row[serverGroupField] : "",
			renderCell: (params) => /* @__PURE__ */ jsx(ServerGroupingCell, { ...params })
		};
	}, [serverGroupField, gridColumns]);
	const getTogglableColumns = useCallback((cols) => cols.reduce((fields, col) => {
		if (col.field !== TREE_DATA_GROUPING_FIELD || Boolean(serverGroupField)) fields.push(col.field);
		return fields;
	}, []), [serverGroupField]);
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
	const fetchData = useCallback(async ({ action = "list", extraParams = {}, isPivotExport = false, contentType, columns, exportKey } = {}) => {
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
			const result = await getList(listParameters);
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
		if (typeof processRowUpdateProp === "function") processRowUpdateProp(updatedRow, data);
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
	/**
	* Gets the selected row IDs from the grid based on the current selection state.
	* Handles both 'include' (selected rows) and 'exclude' (all rows except excluded) selection types.
	* @returns {Array} Array of selected row IDs
	*/
	const getSelectedRowIds = useCallback((selectionModel) => {
		const selection = selectionModel || apiRef.current?.state?.rowSelection || {
			type: "include",
			ids: /* @__PURE__ */ new Set()
		};
		const allRowIds = apiRef.current ? apiRef.current.getAllRowIds() : [];
		if (selection.type === "include") return Array.from(selection.ids || []);
		return allRowIds.filter((id) => !(selection.ids || /* @__PURE__ */ new Set()).has(id));
	}, [apiRef]);
	const handleRowSelectionModelChange = useCallback((selectionModel) => {
		let normalizedModel = selectionModel;
		if (selectionModel.type === "exclude") {
			const selectedIds = getSelectedRowIds(selectionModel);
			normalizedModel = {
				type: "include",
				ids: new Set(selectedIds)
			};
		}
		setRowSelectionModel(normalizedModel);
		onRowSelectionModelChangeProp?.(normalizedModel);
	}, [getSelectedRowIds, onRowSelectionModelChangeProp]);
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
	const handleExport = useCallback((e) => {
		const contentType = e.currentTarget?.dataset?.contentType || e.target?.dataset?.contentType;
		const isPivotExport = (e.currentTarget?.dataset?.isPivotExport || e.target?.dataset?.isPivotExport) === "true";
		if (hasStaticData || localSortAndFilter) {
			if (contentType === "text/csv") {
				apiRef.current?.exportDataAsCsv?.();
				return;
			}
			if (contentType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
				apiRef.current?.exportDataAsExcel?.();
				return;
			}
			return;
		}
		const exportLimit = data?.maxRecordsLengthForExport ?? model.maxExportRecords ?? recordCounts;
		if (data?.recordCount > exportLimit) {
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
			isPivotExport,
			exportKey: e.currentTarget?.dataset?.exportKey || e.target?.dataset?.exportKey,
			contentType,
			columns
		});
	}, [
		hasStaticData,
		localSortAndFilter,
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
		footerTotalRows: `${tTranslate("Total rows", tOpts)}:`,
		MuiTablePagination: {
			labelRowsPerPage: tTranslate("Rows per page", tOpts),
			labelDisplayedRows: ({ from, to, count }) => `${from}–${to} ${tTranslate("of", tOpts)} ${count}`
		},
		toolbarQuickFilterPlaceholder: tTranslate(model?.searchPlaceholder || "Search...", tOpts),
		toolbarColumns: tTranslate("Columns", tOpts),
		toolbarFilters: tTranslate("Filters", tOpts),
		toolbarExport: tTranslate("Export", tOpts),
		filterPanelAddFilter: tTranslate("Add filter", tOpts),
		filterPanelRemoveAll: tTranslate("Remove all", tOpts),
		filterPanelDeleteIconLabel: tTranslate("Delete", tOpts),
		filterPanelColumns: tTranslate("Columns", tOpts),
		filterPanelOperator: tTranslate("Operator", tOpts),
		filterPanelValue: tTranslate("Value", tOpts),
		filterPanelInputLabel: tTranslate("Value", tOpts),
		filterPanelInputPlaceholder: tTranslate("Filter value", tOpts),
		columnMenuLabel: tTranslate("Menu", tOpts),
		columnMenuShowColumns: tTranslate("Show columns", tOpts),
		columnMenuManageColumns: tTranslate("Manage columns", tOpts),
		columnMenuFilter: tTranslate("Filter", tOpts),
		columnMenuHideColumn: tTranslate("Hide column", tOpts),
		columnMenuManagePivot: tTranslate("Manage pivot", tOpts),
		toolbarColumnsLabel: tTranslate("Select columns", tOpts),
		toolbarExportLabel: tTranslate("Export", tOpts),
		pivotDragToColumns: tTranslate("Drag here to pivot by", tOpts),
		pivotDragToRows: tTranslate("Drag here to group by", tOpts),
		pivotDragToValues: tTranslate("Drag here to create values", tOpts),
		pivotColumns: tTranslate("Pivot columns", tOpts),
		pivotRows: tTranslate("Row groups", tOpts),
		pivotValues: tTranslate("Values", tOpts),
		pivotMenuRows: tTranslate("Rows", tOpts),
		pivotMenuColumns: tTranslate("Columns", tOpts),
		pivotMenuValues: tTranslate("Values", tOpts),
		pivotToggleLabel: tTranslate("Pivot", tOpts),
		pivotSearchControlPlaceholder: tTranslate("Search pivot columns", tOpts),
		columnMenuUnsort: tTranslate("Unsort", tOpts),
		columnMenuSortAsc: tTranslate("Sort by ascending", tOpts),
		columnMenuSortDesc: tTranslate("Sort by descending", tOpts),
		columnMenuUnpin: tTranslate("Unpin", tOpts),
		columnsPanelTextFieldLabel: tTranslate("Find column", tOpts),
		columnsPanelTextFieldPlaceholder: tTranslate("Column title", tOpts),
		columnsPanelHideAllButton: tTranslate("Hide all", tOpts),
		columnsPanelShowAllButton: tTranslate("Show all", tOpts),
		pinToLeft: tTranslate("Pin to left", tOpts),
		pinToRight: tTranslate("Pin to right", tOpts),
		unpin: tTranslate("Unpin", tOpts),
		filterValueAny: tTranslate("any", tOpts),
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
		toolbarFiltersTooltipHide: tTranslate("Hide filters", tOpts),
		toolbarFiltersTooltipShow: tTranslate("Show filters", tOpts),
		headerFilterOperatorContains: tTranslate("contains", tOpts),
		headerFilterOperatorEquals: tTranslate("equals", tOpts),
		headerFilterOperatorStartsWith: tTranslate("starts with", tOpts),
		headerFilterOperatorEndsWith: tTranslate("ends with", tOpts),
		headerFilterOperatorIsEmpty: tTranslate("is empty", tOpts),
		headerFilterOperatorIsNotEmpty: tTranslate("is not empty", tOpts),
		headerFilterOperatorAfter: tTranslate("is after", tOpts),
		headerFilterOperatorOnOrAfter: tTranslate("is on or after", tOpts),
		headerFilterOperatorBefore: tTranslate("is before", tOpts),
		headerFilterOperatorOnOrBefore: tTranslate("is on or before", tOpts),
		headerFilterOperatorIs: tTranslate("is", tOpts),
		"headerFilterOperator=": tTranslate("equals", tOpts),
		"headerFilterOperator!=": tTranslate("does not equal", tOpts),
		"headerFilterOperator>": tTranslate("greater than", tOpts),
		"headerFilterOperator>=": tTranslate("greater than or equal to", tOpts),
		"headerFilterOperator<": tTranslate("less than", tOpts),
		"headerFilterOperator<=": tTranslate("less than or equal to", tOpts),
		columnsManagementSearchTitle: tTranslate("Search", tOpts),
		columnsManagementNoColumns: tTranslate("No columns", tOpts),
		paginationRowsPerPage: tTranslate("Rows per page", tOpts),
		paginationDisplayedRows: ({ from, to, count }) => `${from}–${to} ${tTranslate("of", tOpts)} ${count}`,
		toolbarQuickFilterLabel: tTranslate("Search", tOpts),
		toolbarFiltersTooltipActive: (count) => {
			return `${count} ${tTranslate(count === 1 ? "active filter" : "active filters", tOpts)}`;
		},
		columnHeaderSortIconLabel: tTranslate("Sort", tOpts),
		filterPanelOperatorAnd: tTranslate("And", tOpts),
		filterPanelOperatorOr: tTranslate("Or", tOpts),
		noResultsOverlayLabel: tTranslate("No results found", tOpts),
		columnHeaderFiltersTooltipActive: (count) => {
			return `${count} ${tTranslate(count === 1 ? "active filter" : "active filters", tOpts)}`;
		},
		detailPanelToggle: tTranslate("Detail panel toggle", tOpts),
		checkboxSelectionHeaderName: tTranslate("Checkbox selection", tOpts),
		columnsManagementShowHideAllText: tTranslate("Show/Hide all", tOpts),
		noColumnsOverlayLabel: tTranslate("No columns", tOpts),
		noColumnsOverlayManageColumns: tTranslate("Manage columns", tOpts),
		columnsManagementReset: tTranslate("Reset", tOpts),
		groupColumn: (name) => `${tTranslate("Group by", tOpts)} ${name}`,
		unGroupColumn: (name) => `${tTranslate("Ungroup", tOpts)} ${name}`,
		footerRowSelected: (count) => {
			const key = count === 1 ? "item selected" : "items selected";
			return `${count.toLocaleString()} ${tTranslate(key, tOpts)}`;
		},
		aggregationFunctionLabelSum: tTranslate("Sum", tOpts),
		aggregationFunctionLabelAvg: tTranslate("Avg", tOpts),
		aggregationFunctionLabelMin: tTranslate("Min", tOpts),
		aggregationFunctionLabelMax: tTranslate("Max", tOpts),
		aggregationFunctionLabelSize: tTranslate("Size", tOpts),
		aggregationMenuItemHeader: tTranslate("Aggregation", tOpts)
	}), [
		tTranslate,
		tOpts,
		model?.searchPlaceholder
	]);
	const slotProps = useMemo(() => ({
		headerFilterCell: { showClearIcon: true },
		toolbar: {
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
			headerActions: props.headerActions,
			customExportOptions,
			isStaticDataMode: hasStaticData || localSortAndFilter
		},
		footer: {
			pagination: disablePagination !== true,
			apiRef,
			tTranslate,
			tOpts,
			totalRowCount: data.recordCount
		},
		panel: { placement: "bottom-end" },
		pagination: {
			backIconButtonProps: {
				title: tTranslate("Go to previous page", tOpts),
				"aria-label": tTranslate("Go to previous page", tOpts)
			},
			nextIconButtonProps: {
				title: tTranslate("Go to next page", tOpts),
				"aria-label": tTranslate("Go to next page", tOpts)
			}
		},
		columnsManagement: { getTogglableColumns }
	}), [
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
		hasStaticData,
		localSortAndFilter,
		disablePagination,
		getTogglableColumns
	]);
	const initialState = useMemo(() => ({
		columns: { columnVisibilityModel: isServerGrouping ? {
			...visibilityModel,
			[TREE_DATA_GROUPING_FIELD]: Boolean(serverGroupField)
		} : visibilityModel },
		pinnedColumns
	}), [
		visibilityModel,
		pinnedColumns,
		isServerGrouping,
		serverGroupField
	]);
	useEffect(() => {
		if (!apiRef.current || !isServerGrouping) return;
		apiRef.current.setColumnVisibility(TREE_DATA_GROUPING_FIELD, Boolean(serverGroupField));
	}, [
		apiRef,
		isServerGrouping,
		serverGroupField
	]);
	const slots = useMemo(() => ({
		headerFilterMenu: false,
		toolbar: CustomToolbar,
		footer: Footer
	}), []);
	const gridSxProps = useMemo(() => [...Array.isArray(propsSx) ? propsSx : propsSx ? [propsSx] : [], ...hasChildGrids ? [{
		"& .child-grid-selected-row": { backgroundColor: "action.selected" },
		"& .child-grid-selected-row:hover": { backgroundColor: "action.selected" }
	}] : []], [propsSx, hasChildGrids]);
	const mainGridElement = /* @__PURE__ */ jsxs(Box$1, {
		style: gridStyle || (hasChildGrids ? CHILD_GRIDS_FILL_STYLE : customStyle),
		children: [
			/* @__PURE__ */ jsx(Box$1, {
				sx: {
					display: "flex",
					flexDirection: "column",
					height: "100%",
					maxHeight: hasChildGrids ? "none" : "80vh"
				},
				children: /* @__PURE__ */ jsx(DataGridPremium, {
					...gridProps,
					sx: gridSxProps,
					headerFilters: showHeaderFilters,
					unstable_headerFilters: showHeaderFilters,
					checkboxSelection: forAssignment || !!model.checkboxSelection,
					loading: !data.records || isLoading,
					className: "pagination-fix",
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
					keepNonExistentRowsSelected: true,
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
					density: "compact",
					disableDensitySelector: true,
					apiRef,
					disableAggregation: gridProps?.disableAggregation ?? model?.disableAggregation ?? true,
					disableRowGrouping: !clientRowGroupingEnabled,
					disableRowSelectionOnClick,
					disablePivoting,
					filterDebounceMs: debounceTimeOut,
					initialState,
					...enableRowDetailPanel && {
						getDetailPanelContent,
						detailPanelExpandedRowIds,
						onDetailPanelExpandedRowIdsChange: handleDetailPanelExpanded,
						disableVirtualization: gridProps?.disableVirtualization || rowPanelId !== null
					},
					localeText,
					showToolbar,
					columnHeaderHeight,
					hideFooter: !showFooter,
					...isServerGrouping ? {
						treeData: true,
						getTreeDataPath,
						groupingColDef
					} : {
						rowGroupingModel: activeGroupingFields,
						onRowGroupingModelChange: setGroupingModel
					},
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
						style: { display: "inline" },
						title: record.name,
						arrow: true,
						children: record.name.length > 30 ? `${record.name.slice(0, 30)}...` : record.name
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [showPageTitle !== false && /* @__PURE__ */ jsx(PageTitle_default, {
		navigate,
		showBreadcrumbs: !hideBreadcrumb && !hideBreadcrumbInGrid,
		breadcrumbs: breadCrumbs,
		enableBackButton: navigateBack,
		breadcrumbColor,
		model
	}), hasChildGrids ? /* @__PURE__ */ jsxs(Box$1, {
		ref: splitContainerRef,
		sx: {
			display: "flex",
			flexDirection: "column",
			height: childGridsContainerHeight,
			overflow: "hidden",
			...isResizingSplit && { userSelect: "none" }
		},
		children: [
			/* @__PURE__ */ jsx(Box$1, {
				sx: {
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
			/* @__PURE__ */ jsx(Box$1, {
				ref: childPanelRef,
				sx: {
					flex: "0 0 auto",
					height: childPanelHeight ?? CHILD_GRIDS_DEFAULT_HEIGHT,
					minHeight: CHILD_GRIDS_MIN_HEIGHT,
					maxHeight: `calc(100% - ${CHILD_GRIDS_RESERVED_HEIGHT}px)`,
					display: "flex",
					flexDirection: "column",
					overflow: "hidden",
					bgcolor: "background.paper"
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
					sx: propsSx,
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
const Field$10 = ({ column, field, formik, otherProps }) => {
	const handleChange = (event) => {
		formik.setFieldValue(field, event.target.checked);
	};
	const fieldValue = formik.values[field];
	const checked = useMemo(() => fieldValue ?? !!column.defaultValue, [fieldValue, column.defaultValue]);
	const isDisabled = typeof column.readOnly === "function" ? column.readOnly(formik) : column.readOnly;
	return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(FormControlLabel$1, { control: /* @__PURE__ */ jsx(Checkbox$1, {
		...otherProps,
		name: field,
		disabled: isDisabled || column.disabled === true,
		checked,
		onChange: handleChange,
		onBlur: formik.handleBlur,
		defaultChecked: column.defaultValue
	}) }), /* @__PURE__ */ jsx(FormHelperText, {
		error: formik.touched[field] && Boolean(formik.errors[field]),
		children: formik.touched[field] && formik.errors[field]
	})] }, field);
};

// src/lib/components/Form/fields/string.js
const Field$9 = ({ column, field, formik, otherProps }) => {
	const theme = useTheme();
	const rows = column.rows || (column.multiline ? 5 : 1);
	return /* @__PURE__ */ jsx(TextField, {
		type: "text",
		variant: column.variant || "standard",
		InputProps: {
			readOnly: column.readOnly === true,
			sx: column.readOnly ? { backgroundColor: theme.palette?.action?.disabled } : void 0
		},
		required: column.required,
		multiline: column.multiline,
		rows,
		fullWidth: true,
		name: field,
		value: formik.values[field],
		onChange: formik.handleChange,
		onBlur: formik.handleBlur,
		error: formik.touched[field] && Boolean(formik.errors[field]),
		helperText: formik.touched[field] && formik.errors[field],
		autoComplete: column.autoComplete,
		...otherProps,
		defaultValue: column.defaultValue
	}, field);
};

// src/lib/components/Form/fields/number.js
const resolveValue = ({ value, state }) => {
	if (typeof value === "string" && value.startsWith("{") && value.endsWith("}")) {
		const key = value.slice(1, -1);
		return state[key] !== void 0 ? state[key] : value;
	}
	return value;
};
const inputComponentMap = {
	outlined: OutlinedInput,
	filled: FilledInput,
	standard: Input
};
const NumberFieldAdornment = () => /* @__PURE__ */ jsxs(InputAdornment, {
	position: "end",
	sx: {
		flexDirection: "column",
		maxHeight: "unset",
		alignSelf: "stretch",
		ml: 0,
		"& button": {
			py: 0,
			flex: 1,
			borderRadius: .5
		}
	},
	children: [/* @__PURE__ */ jsx(NumberField.Increment, {
		render: /* @__PURE__ */ jsx(IconButton, {
			size: "small",
			"aria-label": "Increase"
		}),
		children: /* @__PURE__ */ jsx(KeyboardArrowUpIcon, {
			fontSize: "small",
			sx: { transform: "translateY(2px)" }
		})
	}), /* @__PURE__ */ jsx(NumberField.Decrement, {
		render: /* @__PURE__ */ jsx(IconButton, {
			size: "small",
			"aria-label": "Decrease"
		}),
		children: /* @__PURE__ */ jsx(KeyboardArrowDownIcon, {
			fontSize: "small",
			sx: { transform: "translateY(-2px)" }
		})
	})]
});
const Field$8 = ({ column, otherProps, formik, field, ...props }) => {
	const { min, max, readOnly, precision } = column;
	const theme = useTheme();
	const resolvedMin = useMemo(() => resolveValue({
		value: min,
		state: formik.values
	}), [min, formik.values]);
	const resolvedMax = useMemo(() => resolveValue({
		value: max,
		state: formik.values
	}), [max, formik.values]);
	const formikFieldValue = useMemo(() => {
		const value = formik.values[field];
		return value === "" || value == null ? null : value;
	}, [formik.values[field]]);
	const [inputValue, setInputValue] = useState(formikFieldValue);
	const debouncedValue = useDebounce(inputValue, 400);
	useEffect(() => {
		if (debouncedValue !== formikFieldValue) formik.setFieldValue(field, debouncedValue);
	}, [debouncedValue]);
	useEffect(() => {
		setInputValue(formikFieldValue);
	}, [formikFieldValue]);
	const handleValueChange = (value) => {
		setInputValue(value);
	};
	const handleBlur = (event) => {
		formik.setFieldTouched(field, true);
		if (typeof props.onBlur === "function") props.onBlur(event);
	};
	const id = `number-field-${field}-${useId()}`;
	const variant = column.variant || "standard";
	const InputComponent = inputComponentMap[variant];
	const numberFormat = useMemo(() => {
		if (precision !== void 0) return { maximumFractionDigits: precision };
	}, [precision]);
	return /* @__PURE__ */ jsxs(NumberField.Root, {
		value: inputValue,
		onValueChange: handleValueChange,
		min: resolvedMin,
		max: resolvedMax,
		disabled: readOnly,
		format: numberFormat,
		render: (baseProps) => /* @__PURE__ */ jsx(FormControl, {
			fullWidth: true,
			ref: baseProps.ref,
			error: formik.touched[field] && Boolean(formik.errors[field]),
			sx: readOnly ? { backgroundColor: theme.palette?.action?.disabled } : void 0,
			children: baseProps.children
		}),
		children: [/* @__PURE__ */ jsx(NumberField.Input, { render: (inputProps, state) => /* @__PURE__ */ jsx(InputComponent, {
			id,
			inputRef: inputProps.ref,
			value: state.inputValue,
			onChange: inputProps.onChange,
			onBlur: (e) => {
				inputProps.onBlur(e);
				handleBlur(e);
			},
			inputProps: {
				...inputProps,
				"aria-describedby": formik.touched[field] && formik.errors[field] ? `${id}-error` : void 0
			},
			endAdornment: /* @__PURE__ */ jsx(NumberFieldAdornment, {}),
			sx: { pr: 0 },
			...otherProps
		}) }), formik.touched[field] && formik.errors[field] && /* @__PURE__ */ jsxs(FormHelperText, {
			id: `${id}-error`,
			error: true,
			children: [
				" ",
				formik.errors[field],
				" "
			]
		})]
	});
};

// src/lib/components/Form/fields/password.js
const handleMouseDownPassword = (event) => {
	event.preventDefault();
};
const Field$7 = ({ otherProps, ...props }) => {
	const [showPassword, setShowPassword] = React$1.useState(false);
	const handleClickShowPassword = () => setShowPassword((show) => !show);
	const { readOnly = false, disabled = false } = props.column || {};
	otherProps = {
		type: showPassword ? "text" : "password",
		InputProps: {
			readOnly,
			disabled,
			endAdornment: /* @__PURE__ */ jsx(InputAdornment, {
				position: "end",
				children: /* @__PURE__ */ jsx(IconButton, {
					"aria-label": "toggle password visibility",
					onClick: handleClickShowPassword,
					onMouseDown: handleMouseDownPassword,
					edge: "end",
					disabled,
					readOnly,
					size: "large",
					children: showPassword ? /* @__PURE__ */ jsx(VisibilityOffIcon, {}) : /* @__PURE__ */ jsx(VisibilityIcon, {})
				})
			})
		},
		...otherProps
	};
	return /* @__PURE__ */ jsx(Field$9, {
		otherProps,
		...props
	});
};

// src/lib/components/Form/fields/date.js
const EMPTY_FIELD_CONFIGS$4 = {};
const Field$6 = ({ column, field, formik, otherProps, fieldConfigs = EMPTY_FIELD_CONFIGS$4, mode }) => {
	const { systemDateTimeFormat, stateData } = useStateContext();
	const fieldValue = formik.values[field];
	const dateValue = useMemo(() => fieldValue ? dayjs(fieldValue) : null, [fieldValue]);
	const fieldError = formik.touched[field] && formik.errors[field];
	const minFieldValue = column.minField ? formik.values[column.minField] : null;
	const maxFieldValue = column.maxField ? formik.values[column.maxField] : null;
	const rangeDays = Number(column.maxRangeDays);
	const maxRangeDays = column.maxRangeDays != null && Number.isFinite(rangeDays) ? rangeDays : null;
	const minDate = column.min || minFieldValue;
	const maxDate = column.max || (maxRangeDays == null ? maxFieldValue : null);
	const rangeLimitDate = minFieldValue && maxRangeDays != null ? dayjs(minFieldValue).add(maxRangeDays, "day") : null;
	const handleChange = (value) => {
		const adjustedDate = value?.isValid() ? value.hour(12) : null;
		formik.setFieldValue(field, adjustedDate?.toISOString() ?? null);
		if (column.maxField && maxRangeDays != null) formik.setFieldValue(column.maxField, adjustedDate?.add(maxRangeDays, "day").toISOString() ?? null);
	};
	return /* @__PURE__ */ jsx(DatePicker, {
		...otherProps,
		readOnly: column.readOnly === true,
		format: systemDateTimeFormat(true, false, stateData.dateTime),
		name: field,
		value: dateValue,
		onChange: handleChange,
		onBlur: formik.handleBlur,
		minDate: minDate ? dayjs(minDate) : null,
		maxDate: maxDate ? dayjs(maxDate) : null,
		shouldDisableDate: rangeLimitDate ? (day) => day.isAfter(rangeLimitDate, "day") : void 0,
		disabled: mode !== "copy" && fieldConfigs.disabled,
		slotProps: { textField: {
			fullWidth: true,
			variant: "standard",
			...fieldError && {
				error: true,
				helperText: fieldError
			}
		} }
	}, field);
};

// src/lib/components/Form/fields/dateTime.js
dayjs.extend(utc);
const EMPTY_FIELD_CONFIGS$3 = {};
const Field$5 = ({ column, field, formik, otherProps, fieldConfigs = EMPTY_FIELD_CONFIGS$3 }) => {
	const isReadOnly = column?.readOnly === true || Boolean(fieldConfigs.readOnly);
	const { systemDateTimeFormat, stateData } = useStateContext();
	const fieldValue = formik.values[field];
	const dateTimeValue = useMemo(() => {
		if (!fieldValue) return null;
		return dayjs(fieldValue);
	}, [fieldValue]);
	return /* @__PURE__ */ jsx(DateTimePicker, {
		...otherProps,
		variant: "standard",
		readOnly: isReadOnly,
		fullWidth: true,
		format: systemDateTimeFormat(false, false, stateData.dateTime),
		name: field,
		value: dateTimeValue,
		onChange: (value) => {
			if (!value?.isValid()) formik.setFieldValue(field, null);
			else if (column.localize) formik.setFieldValue(field, value.toISOString());
			else formik.setFieldValue(field, value.utcOffset(0, true).toISOString());
		},
		onBlur: formik.handleBlur,
		helperText: formik.touched[field] && formik.errors[field],
		minDateTime: column.min ? dayjs(column.min) : null,
		maxDateTime: column.max ? dayjs(column.max) : null,
		slotProps: { textField: {
			fullWidth: true,
			helperText: formik.errors[field],
			variant: "standard"
		} }
	}, field);
};

// src/lib/components/Form/fields/time.js
dayjs.extend(utcPlugin);
const Field$4 = ({ column, field, formik, otherProps }) => {
	let inputValue = formik.values[field];
	if (!column.localize && inputValue) inputValue = dayjs.utc(inputValue).utcOffset(dayjs().utcOffset(), true).format();
	return /* @__PURE__ */ jsx(TimePicker, {
		...otherProps,
		variant: "standard",
		readOnly: column.readOnly === true,
		fullWidth: true,
		name: field,
		value: inputValue ? dayjs(inputValue) : null,
		onChange: (value) => {
			if (!column.localize) value = value && value.isValid() ? value.format("YYYY-MM-DDTHH:mm:ss") + ".000Z" : null;
			return formik.setFieldValue(field, value);
		},
		onBlur: formik.handleBlur,
		helperText: formik.touched[field] && formik.errors[field],
		slotProps: { textField: {
			fullWidth: true,
			helperText: formik.errors[field],
			variant: "standard"
		} }
	}, field);
};

// src/lib/components/Form/fields/select.js
const EMPTY_FIELD_CONFIGS$2 = {};
const SelectField = React$1.memo(({ column, field, formik, lookups, dependsOn = [], model, tTranslate, tOpts, fieldConfigs = EMPTY_FIELD_CONFIGS$2, ...otherProps }) => {
	const isReadOnly = column.readOnly === true || Boolean(fieldConfigs.readOnly);
	const userSelected = React$1.useRef(false);
	const [userHasSelected, setUserHasSelected] = React$1.useState(false);
	const { placeHolder } = column;
	const { options } = useCascadingLookup({
		column,
		formik,
		lookups,
		dependsOn,
		userSelected,
		model
	});
	const theme = useTheme();
	const inputValue = useMemo(() => {
		let value = formik.values[field];
		if (!value && !userHasSelected && column.defaultValue !== void 0) {
			const userDefault = column.defaultValue;
			if (userDefault !== void 0 && userDefault !== null && userDefault !== "") {
				if (options && options.length) {
					const defaultOption = options.find((o) => String(o.value) === String(userDefault));
					if (defaultOption) {
						value = defaultOption.value;
						formik.setFieldValue(field, defaultOption.value);
					}
				}
			}
		}
		if (options?.length && !value && !column.multiSelect && "IsDefault" in options[0]) {
			const isDefaultOption = options.find((e) => e.IsDefault);
			if (isDefaultOption) {
				value = isDefaultOption.value;
				formik.setFieldValue(field, isDefaultOption.value);
			}
		}
		if (column.multiSelect) {
			if (!value || value.length === 0) value = [];
			else if (!Array.isArray(value)) value = value.split(",").map((e) => parseInt(e));
		}
		return value;
	}, [
		formik,
		field,
		column.defaultValue,
		column.multiSelect,
		options,
		userHasSelected
	]);
	const handleChange = useCallback((event) => {
		formik.handleChange(event);
		if (typeof column.onChange === "function") column.onChange({
			formik,
			value: event.target.value,
			options,
			event,
			t: tTranslate,
			tOpts
		});
		userSelected.current = true;
		setUserHasSelected(true);
	}, [
		formik,
		column,
		options,
		tTranslate,
		tOpts
	]);
	const hasValue = useMemo(() => {
		if (column.multiSelect) return Array.isArray(inputValue) && inputValue.length > 0;
		return inputValue !== "" && inputValue !== null && inputValue !== void 0 && Array.isArray(options) && options.some((o) => String(o.value) === String(inputValue));
	}, [
		inputValue,
		column.multiSelect,
		options
	]);
	const disabledOptionValues = useMemo(() => {
		return Array.isArray(fieldConfigs.disabledOptions) ? new Set(fieldConfigs.disabledOptions.map((v) => String(v))) : null;
	}, [fieldConfigs.disabledOptions]);
	const clearSelection = useCallback((e) => {
		e.stopPropagation();
		const newValue = column.multiSelect ? [] : "";
		formik.setFieldValue(field, newValue);
		if (typeof column.onChange === "function") column.onChange({
			formik,
			value: newValue,
			options,
			event: e,
			t: tTranslate,
			tOpts
		});
		userSelected.current = true;
		setUserHasSelected(true);
	}, [
		column,
		formik,
		field,
		options,
		tTranslate,
		tOpts
	]);
	return /* @__PURE__ */ jsxs(FormControl$1, {
		fullWidth: true,
		error: formik.touched[field] && formik.errors[field],
		variant: "standard",
		children: [
			/* @__PURE__ */ jsx(InputLabel$1, { children: placeHolder ? placeHolder : "" }),
			/* @__PURE__ */ jsxs(Box$1, {
				sx: { position: "relative" },
				children: [/* @__PURE__ */ jsx(Select$1, {
					IconComponent: KeyboardArrowDownIcon,
					...otherProps,
					name: field,
					multiple: column.multiSelect === true,
					readOnly: isReadOnly,
					value: column.multiSelect ? Array.isArray(inputValue) ? inputValue : [] : `${inputValue ?? ""}`,
					onChange: handleChange,
					onBlur: formik.handleBlur,
					sx: {
						width: "100%",
						backgroundColor: isReadOnly ? theme.palette?.action?.disabled : ""
					},
					children: Array.isArray(options) && options.map((option) => /* @__PURE__ */ jsx(MenuItem$1, {
						value: option.value,
						disabled: option.isDisabled || Boolean(disabledOptionValues?.has(String(option.value))),
						children: option.label
					}, option.value))
				}), hasValue && !isReadOnly && /* @__PURE__ */ jsx(IconButton, {
					size: "small",
					onClick: clearSelection,
					tabIndex: -1,
					sx: {
						position: "absolute",
						right: 24,
						top: "50%",
						transform: "translateY(-50%)",
						p: "2px"
					},
					"aria-label": tTranslate("Clear selection", tOpts),
					children: /* @__PURE__ */ jsx(ClearIcon, { fontSize: "small" })
				})]
			}),
			/* @__PURE__ */ jsx(FormHelperText, { children: formik.touched[field] && formik.errors[field] })
		]
	}, field);
});

// src/lib/components/Form/fields/grid-transfer.js
const DivSpacing = styled$1("div")({
	marginTop: "10px",
	marginBottom: "10px",
	fontSize: "20px"
});
const TransferField = ({ component, name, formik, field, column, tTranslate = (key) => key, tOpts }) => {
	const { value } = formik.getFieldProps(name || field);
	const { setFieldValue } = formik;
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
		/* @__PURE__ */ jsx(DivSpacing, { children: `${tTranslate("Available", tOpts)} ${tTranslate(column.label, tOpts)}` }),
		/* @__PURE__ */ jsx(Component, {
			selected: value,
			available: true,
			onAssignChange,
			disableCellRedirect: column.disableCellRedirect,
			readOnly: column.readOnly,
			showPageTitle: false
		}),
		/* @__PURE__ */ jsx(DivSpacing, { children: `${tTranslate("Assigned", tOpts)} ${tTranslate(column.label, tOpts)}` }),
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
const EMPTY_FIELD_CONFIGS$1 = {};
const Field$3 = ({ field, formik, orientation = "row", label, lookups, fieldConfigs = EMPTY_FIELD_CONFIGS$1, mode, tTranslate, tOpts, ...otherProps }) => {
	const handleChange = (event) => {
		if (isDisabled) return;
		formik.setFieldValue(field, event.target.value);
	};
	const options = lookups ? lookups[otherProps.column.lookup] : [];
	const theme = useTheme();
	const isError = formik.touched[field] && Boolean(formik.errors[field]);
	const isDisabled = otherProps.column.readOnly || mode !== "copy" && fieldConfigs.disabled;
	const disableForCurrentValue = Boolean(otherProps?.column?.disableForValues?.includes?.(formik.values[field]));
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(FormControl, {
		component: "fieldset",
		error: isError,
		children: /* @__PURE__ */ jsx(RadioGroup, {
			row: orientation === "row",
			"aria-label": label,
			name: field,
			value: formik.values[field] ?? "",
			onChange: handleChange,
			children: options?.map((option) => /* @__PURE__ */ jsx(FormControlLabel, {
				value: option.value,
				control: /* @__PURE__ */ jsx(Radio, {}),
				label: tTranslate(option.label, tOpts),
				disabled: isDisabled || disableForCurrentValue
			}, option.value))
		})
	}), isError && /* @__PURE__ */ jsx(FormHelperText, {
		style: { color: theme.palette.error.main },
		children: formik.errors[field]
	})] });
};

// src/lib/components/Form/fields/autocomplete.js
const consts$2 = { limitTags: 5 };
const Field$2 = React.memo(({ column, field, formik, lookups, dependsOn = [], fieldConfigs = {}, mode, model, ...otherProps }) => {
	const { options } = useCascadingLookup({
		column,
		formik,
		lookups,
		dependsOn,
		model,
		isAutoComplete: true
	});
	let inputValue = formik.values[field] || [];
	if (!Array.isArray(inputValue)) inputValue = inputValue.split(", ").map(Number);
	const selectedValues = new Set(inputValue);
	const filteredCombos = options.filter((option) => selectedValues.has(option.value)) || [];
	const isDisabled = column.readOnly || mode !== "copy" && fieldConfigs.disabled;
	const handleAutoCompleteChange = (_, newValue) => {
		if (isDisabled) return;
		let toSave = newValue?.map((val) => val.value) || [];
		if (column.dataFormat !== "array") toSave = toSave.length ? toSave.join(", ") : "";
		formik.setFieldValue(field, toSave);
	};
	return /* @__PURE__ */ jsxs(FormControl$1, {
		fullWidth: true,
		variant: "standard",
		error: formik.touched[field] && Boolean(formik.errors[field]),
		children: [/* @__PURE__ */ jsx(Autocomplete$1, {
			...otherProps,
			multiple: true,
			id: field,
			limitTags: column.limitTags || consts$2.limitTags,
			options: options || [],
			getOptionLabel: (option) => option.label || "",
			defaultValue: filteredCombos,
			renderInput: (params) => /* @__PURE__ */ jsx(TextField, {
				...params,
				variant: "standard"
			}),
			onChange: handleAutoCompleteChange,
			value: filteredCombos,
			size: "small",
			disabled: isDisabled
		}), formik.touched[field] && formik.errors[field] && /* @__PURE__ */ jsx(FormHelperText, { children: formik.errors[field] })]
	}, field);
});

// src/lib/components/Form/fields/CustomRenderCell.js
const brandBackgroundColor = "#182eb5";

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
const CustomAvator = styled(Avatar)(({ isSelected }) => ({
	width: 34,
	height: 34,
	padding: 1,
	margin: 1,
	backgroundColor: isSelected ? brandBackgroundColor : "#ffffff",
	border: `1px solid ${grey[500]}`,
	color: isSelected ? "white" : "black"
}));
const DayAvatar = ({ day, onClick, isSelected, disabled }) => {
	return /* @__PURE__ */ jsx(CustomAvator, {
		onClick: disabled ? void 0 : () => onClick(day.value),
		"aria-disabled": disabled,
		isSelected,
		style: { margin: "4px" },
		children: day.display
	}, day.value);
};
const DaySelection = ({ name, field, formik, expired, column }) => {
	const isDisabled = Boolean(expired || column.readOnly);
	const { setFieldValue } = formik;
	const { value } = formik.getFieldProps(name || field);
	const isWeekend = "1000001";
	const isWeekdays = "0111110";
	const defaultVal = "0".repeat(7);
	const selectedDays = value || defaultVal;
	const radioValue = useMemo(() => {
		if (!value) return "";
		if (value === isWeekend) return isWeekend;
		if (value === isWeekdays) return isWeekdays;
		return "Custom";
	}, [value]);
	const [presetSelected, setPresetSelected] = useState(false);
	const onAssignChange = useCallback((newValue) => {
		if (isDisabled) return;
		if (Array.isArray(newValue)) {
			let finalValue = defaultVal;
			for (const val of newValue) finalValue = finalValue.substring(0, val) + "1" + finalValue.substring(val + 1);
			setFieldValue(name || field, finalValue);
			setPresetSelected(true);
		} else {
			const baseValue = presetSelected ? defaultVal : selectedDays;
			const finalValue = baseValue.slice(0, newValue) + (baseValue[newValue] === "1" ? "0" : "1") + baseValue.slice(newValue + 1);
			setFieldValue(name || field, finalValue);
			setPresetSelected(false);
		}
	}, [
		isDisabled,
		presetSelected,
		defaultVal,
		selectedDays,
		name,
		field,
		setFieldValue
	]);
	const theme = useTheme();
	const isError = formik.touched[field] && Boolean(formik.errors[field]);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(FormControl, {
		component: "fieldset",
		error: isError,
		children: /* @__PURE__ */ jsxs(RadioGroup, {
			row: true,
			name: name || field,
			value: radioValue,
			onChange: (event) => {
				if (isDisabled) return;
				const val = event.target.value;
				if (val !== "Custom") {
					setFieldValue(name || field, val);
					setPresetSelected(true);
				} else {
					setFieldValue(name || field, defaultVal);
					setPresetSelected(false);
				}
			},
			children: [
				/* @__PURE__ */ jsx(FormControlLabel, {
					value: isWeekend,
					control: /* @__PURE__ */ jsx(Radio, {}),
					label: "Weekends (Sat - Sun)",
					disabled: isDisabled,
					onClick: () => onAssignChange([0, 6])
				}),
				/* @__PURE__ */ jsx(FormControlLabel, {
					value: isWeekdays,
					control: /* @__PURE__ */ jsx(Radio, {}),
					label: "Weekdays (Mon - Fri)",
					disabled: isDisabled,
					onClick: () => onAssignChange([
						1,
						2,
						3,
						4,
						5
					])
				}),
				/* @__PURE__ */ jsx(FormControlLabel, {
					value: "Custom",
					control: /* @__PURE__ */ jsx(Radio, {}),
					label: "Specific days",
					disabled: isDisabled
				}),
				days.map((day, index) => /* @__PURE__ */ jsx(DayAvatar, {
					day,
					onClick: () => onAssignChange(index),
					isSelected: radioValue === "Custom" && selectedDays[index] === "1",
					disabled: isDisabled
				}, day.value))
			]
		})
	}), isError && /* @__PURE__ */ jsx(FormHelperText, {
		style: { color: theme.palette.error.main },
		children: formik.errors[field]
	})] });
};

// src/lib/components/Form/context.js
const ActiveStepContext = createContext({
	activeStep: 0,
	setActiveStep: () => {}
});

// src/lib/components/Form/fields/chipInput.js
const EMPTY_FIELD_CONFIGS = {};
const Field$1 = ({ isAdd, column, field, formik, otherProps, fieldConfigs = EMPTY_FIELD_CONFIGS }) => {
	const theme = useTheme();
	const fieldValue = formik.values[field];
	const inputValue = React.useMemo(() => {
		const value = fieldValue || [];
		return Array.isArray(value) ? value : value.split(",").map((item) => item.trim());
	}, [fieldValue]);
	const isDisabled = React.useMemo(() => {
		if (column.readOnly) return true;
		if (typeof fieldConfigs.disabled !== "undefined") return fieldConfigs.disabled;
		if (typeof column.disabled === "function") return column.disabled({
			isAdd,
			formik
		});
		return Boolean(column.disabled);
	}, [
		fieldConfigs.disabled,
		column,
		isAdd,
		formik
	]);
	const fixedOptions = React.useMemo(() => column.hasDefault && !isAdd ? [inputValue[0]] : [], [
		column,
		isAdd,
		inputValue
	]);
	const fixedOptionValues = new Set(fixedOptions);
	const [inputText, setInputText] = React.useState("");
	const handleAutoCompleteChange = useCallback((e, newValue, action, item = {}) => {
		if (isDisabled) return;
		const lastElement = newValue.pop()?.trim();
		if (!newValue.includes(lastElement)) newValue.push(lastElement);
		if (column.max && newValue.length > column.max) {
			newValue.pop();
			return;
		}
		if (fixedOptions && fixedOptions.includes(item.option) && action === "removeOption") newValue = [item.option];
		if (column.dataFormat !== "array") newValue = newValue.length ? newValue.join(",") : "";
		formik.setFieldValue(field, newValue);
	}, [
		isDisabled,
		formik,
		field,
		column,
		fixedOptions
	]);
	const handleInputBlur = useCallback((e) => {
		if (isDisabled) return;
		const typedValue = e.target.value?.trim();
		if (typedValue) handleAutoCompleteChange(e, [...inputValue, typedValue], "createOption");
		setInputText("");
	}, [
		isDisabled,
		handleAutoCompleteChange,
		inputValue
	]);
	return /* @__PURE__ */ jsxs(FormControl$1, {
		fullWidth: true,
		variant: "standard",
		error: formik.touched[field] && Boolean(formik.errors[field]),
		children: [/* @__PURE__ */ jsx(Autocomplete$1, {
			...otherProps,
			multiple: true,
			id: field,
			freeSolo: true,
			value: inputValue,
			inputValue: inputText,
			onInputChange: (e, newInputValue) => setInputText(newInputValue),
			options: [],
			renderInput: (params) => /* @__PURE__ */ jsx(TextField, {
				...params,
				variant: "standard",
				InputProps: {
					...params.InputProps,
					sx: {
						...params.InputProps?.sx,
						...isDisabled && { backgroundColor: theme.palette?.action?.disabled }
					}
				},
				onBlur: (e) => {
					params.inputProps?.onBlur?.(e);
					handleInputBlur(e);
				}
			}),
			onChange: handleAutoCompleteChange,
			size: "small",
			renderTags: (tagValue, getTagProps) => tagValue.map((option, index) => {
				const { key, ...tagProps } = getTagProps({ index });
				return /* @__PURE__ */ jsx(Chip$1, {
					label: option,
					...tagProps,
					disabled: fixedOptionValues.has(option)
				}, key);
			}),
			disabled: isDisabled
		}), formik.touched[field] && formik.errors[field] && /* @__PURE__ */ jsx(FormHelperText, { children: formik.errors[field] })]
	}, field);
};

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
* @param {Object} props.formik - The Formik instance for managing form state.
* @param {Object} props.lookups - The lookup data for populating tree items.
* @param {Array<Object>} props.data - Additional data for the tree.
* @param {Object} props.otherProps - Other props for customization.
* @param {Object} props.model - The model configuration.
* @param {Object} props.fieldConfigs - Configuration for the field, including disabled state.
* @param {string} props.mode - The mode of the form, such as 'edit' or 'copy'.
* @returns {JSX.Element} The rendered tree view component.
*/
function treeCheckBox({ column, field, formik, lookups, fieldConfigs, mode }) {
	const options = lookups ? lookups[column.lookup] : [];
	const tree = buildTree(options);
	const inputValue = formik.values[field]?.length ? formik.values[field].split(", ") : [];
	const isDisabled = column.readOnly || mode !== "copy" && fieldConfigs?.disabled;
	const handleChange = (_, newValue) => {
		if (isDisabled) return;
		formik.setFieldValue(field, newValue?.join(", ") || "");
	};
	return /* @__PURE__ */ jsx(Box, {
		sx: { minHeight: 350 },
		children: /* @__PURE__ */ jsx(SimpleTreeView, {
			selectedItems: inputValue,
			onSelectedItemsChange: handleChange,
			multiSelect: true,
			checkboxSelection: true,
			children: tree.map((node) => /* @__PURE__ */ jsx(TreeItem, {
				itemId: node.value,
				label: node.label,
				disabled: isDisabled,
				children: node.children.map((child) => /* @__PURE__ */ jsx(TreeItem, {
					itemId: child.value,
					label: child.label,
					disabled: isDisabled
				}, child.value))
			}, node.value))
		})
	});
}

// src/lib/components/Form/fields/fileUpload.js
const consts$1 = { maxLength: 500 };
const { errorMapping } = utils;
const MB = 1048576;
function FileUpload({ column, field, formik }) {
	const inputValue = formik.values[field] || "";
	const { getApiEndpoint } = useStateContext();
	const { maxSize, formats, readOnly } = column;
	const uploadApi = getApiEndpoint("upload");
	const mediaApi = getApiEndpoint("media");
	const url = getApiEndpoint();
	const [formState, setFormState] = useState({
		isExternal: "no",
		selectedFile: null
	});
	const [loading, setLoading] = useState(false);
	const snackbar = useSnackbar();
	const { getParams, useParams } = useRouter();
	const { associationId } = useParams() || getParams;
	const id = associationId?.split("-")[0] || 1;
	const handleRadioChange = (event) => {
		if (readOnly) return;
		const isExternal = event.target.value;
		setFormState({
			...formState,
			isExternal,
			selectedFile: null
		});
		formik.setFieldValue(field, formik.values[field]);
	};
	const handleInputChange = (e) => {
		if (readOnly) return;
		formik.setFieldValue(field, e.target.value);
	};
	const handleFileChange = (event) => {
		if (readOnly) return;
		const selectedFile = event.target.files[0];
		if (!selectedFile) return;
		if (maxSize && selectedFile.size > maxSize * MB) {
			snackbar.showError(`File size exceeds the maximum limit of ${maxSize} MB.`);
			return;
		}
		if (Array.isArray(formats) && !formats.includes(selectedFile.type)) {
			snackbar.showError(`Invalid file format. Allowed formats: ${formats.join(", ")}.`);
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
			formData.append("DocumentGroupId", formik.values.DocumentGroupId);
			formData.append("AssociationId", id);
			const data = (await transport({
				method: "POST",
				url: uploadApi,
				data: formData,
				headers: { "Content-Type": "multipart/form-data" },
				credentials: "include"
			})).data || {};
			if (!data.success) {
				snackbar.showError(data.message || "Upload failed");
				return;
			}
			const fileUrl = mediaApi + "/" + data.filePath;
			formik.setFieldValue(field, fileUrl);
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
	const isLengthExceeded = formik.values[field]?.length > (column.max || consts$1.maxLength);
	const colorScheme = isLengthExceeded ? "red" : "";
	return /* @__PURE__ */ jsxs(Box$1, { children: [
		/* @__PURE__ */ jsxs(Box$1, {
			sx: {
				display: "flex",
				alignItems: "center",
				marginBottom: 2
			},
			children: [/* @__PURE__ */ jsx(Typography$1, {
				variant: "body1",
				sx: {
					width: "150px",
					marginRight: 2
				},
				children: "External Link?"
			}), /* @__PURE__ */ jsxs(RadioGroup, {
				row: true,
				value: formState.isExternal,
				onChange: handleRadioChange,
				"aria-label": "is-external-link",
				name: "is-external-link",
				children: [/* @__PURE__ */ jsx(FormControlLabel, {
					value: "yes",
					control: /* @__PURE__ */ jsx(Radio, {}),
					label: "Yes",
					disabled: readOnly
				}), /* @__PURE__ */ jsx(FormControlLabel, {
					value: "no",
					control: /* @__PURE__ */ jsx(Radio, {}),
					label: "No",
					disabled: readOnly
				})]
			})]
		}),
		/* @__PURE__ */ jsxs(Box$1, {
			sx: {
				display: "flex",
				alignItems: "center",
				marginBottom: 2
			},
			children: [/* @__PURE__ */ jsx(Typography$1, {
				variant: "body1",
				sx: {
					width: "150px",
					marginRight: 2
				},
				children: "Document Link"
			}), /* @__PURE__ */ jsxs(Box$1, {
				sx: {
					flex: 1,
					display: "flex",
					flexDirection: "column"
				},
				children: [formState.isExternal === "yes" ? /* @__PURE__ */ jsx(TextField$1, {
					fullWidth: true,
					value: inputValue,
					sx: { "& .MuiOutlinedInput-root": {
						"& fieldset": { borderColor: colorScheme },
						"&.Mui-focused fieldset": { borderColor: colorScheme },
						"&:hover fieldset": { borderColor: colorScheme }
					} },
					onChange: handleInputChange,
					InputProps: { readOnly },
					placeholder: "Enter external link"
				}) : /* @__PURE__ */ jsx(TextField$1, {
					fullWidth: true,
					value: inputValue,
					placeholder: "Link autopopulated once uploaded",
					InputProps: { readOnly: true }
				}), isLengthExceeded && /* @__PURE__ */ jsxs(Typography$1, {
					sx: { color: "red" },
					children: [
						"Maximum allowed length for the document link is ",
						column.max,
						" characters."
					]
				})]
			})]
		}),
		formState.isExternal === "no" && /* @__PURE__ */ jsxs(Box$1, {
			sx: {
				display: "flex",
				alignItems: "center",
				gap: 2
			},
			children: [
				/* @__PURE__ */ jsxs(Button$1, {
					variant: "outlined",
					component: "label",
					disabled: readOnly || loading,
					children: ["Choose File", /* @__PURE__ */ jsx("input", {
						type: "file",
						hidden: true,
						"aria-label": "Choose file",
						disabled: readOnly,
						onChange: handleFileChange
					})]
				}),
				formState.selectedFile && /* @__PURE__ */ jsx(Tooltip, {
					title: formState.selectedFile.name,
					arrow: true,
					children: /* @__PURE__ */ jsx(Typography$1, {
						variant: "body2",
						children: formState.selectedFile.name.length > 20 ? `${formState.selectedFile.name.substring(0, 20)}...` : formState.selectedFile.name
					})
				}),
				/* @__PURE__ */ jsx(Button$1, {
					variant: "contained",
					color: "primary",
					onClick: handleFileUpload,
					disabled: readOnly || !formState.selectedFile || loading,
					children: loading ? /* @__PURE__ */ jsx(CircularProgress, {
						size: 24,
						color: "inherit"
					}) : "Upload File"
				})
			]
		})
	] });
}

// src/lib/components/Form/fields/filePicker.js
const CANVAS_PREVIEW_MAX_SIZE = 400;
/**
* Defers the actual upload to whenever the surrounding Form is submitted: stores the
* raw File object in the formik field value so it travels through the normal save
* request as a multipart part (see httpRequest.js getFormData), instead of uploading
* immediately like fields/fileUpload.js does for the single-document-link use case.
*/
function FilePicker({ column, field, formik, tOpts, tTranslate = (key) => key }) {
	const value = formik.values[field];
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
		formik,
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
		formik.setFieldValue(field, file);
		setSelectedName(file.name);
		event.target.value = "";
	};
	const displayName = selectedName || (typeof value === "string" ? value : "");
	return /* @__PURE__ */ jsxs(Box$1, {
		sx: {
			display: "flex",
			alignItems: "center",
			gap: 2
		},
		children: [
			/* @__PURE__ */ jsxs(Button$1, {
				variant: "outlined",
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
			displayName && /* @__PURE__ */ jsx(Typography$1, {
				variant: "body2",
				children: displayName
			}),
			hasPreview && /* @__PURE__ */ jsx(IconButton, {
				className: "button-outline",
				"aria-label": tTranslate("Preview file", tOpts),
				onClick: () => setPreviewOpen(true),
				children: /* @__PURE__ */ jsx(PageviewIcon, {})
			}),
			previewUnsupported && !hasPreview && /* @__PURE__ */ jsx(Typography$1, {
				variant: "caption",
				color: "text.secondary",
				children: tTranslate("Preview unavailable for this file", tOpts)
			}),
			/* @__PURE__ */ jsx(Dialog$1, {
				open: previewOpen && hasPreview,
				onClose: () => setPreviewOpen(false),
				maxWidth: "md",
				keepMounted: true,
				children: /* @__PURE__ */ jsx(DialogContent$1, { children: isSelectedImage ? /* @__PURE__ */ jsx("canvas", {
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
				}) })
			})
		]
	});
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
const Field = ({ column, field, formik }) => {
	const [state, setState] = React.useState(() => parseJson(formik.values[field]));
	const debouncedState = useDebounce(state, 300);
	const fieldValue = formik.values[field];
	React.useEffect(() => {
		if (column.readOnly) return;
		const nextValue = JSON.stringify(debouncedState);
		if (fieldValue !== nextValue) formik.setFieldValue(field, nextValue);
	}, [
		column.readOnly,
		debouncedState,
		field,
		formik,
		fieldValue
	]);
	const [previousValue, setPreviousValue] = React.useState(fieldValue);
	if (previousValue !== fieldValue) {
		setPreviousValue(fieldValue);
		setState(parseJson(fieldValue));
	}
	const handleChange = (key, value) => {
		if (column.readOnly) return;
		const updatedState = {
			...state,
			[key]: value
		};
		setState(updatedState);
	};
	return /* @__PURE__ */ jsx(FormControl$1, {
		fullWidth: true,
		variant: "standard",
		error: formik.touched[field] && Boolean(formik.errors[field]),
		style: { marginBottom: "1rem" },
		children: Object.keys(state).map((key) => /* @__PURE__ */ jsxs("div", {
			style: {
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				marginBottom: "0.5rem"
			},
			children: [/* @__PURE__ */ jsxs(Typography, {
				variant: "body1",
				sx: {
					width: "180px",
					marginRight: 2
				},
				children: [key, ":"]
			}), /* @__PURE__ */ jsx(Input$1, {
				id: key,
				name: key,
				value: state[key],
				onChange: (e) => handleChange(key, e.target.value),
				readOnly: column.readOnly,
				fullWidth: true,
				style: { flex: 2 }
			})]
		}, key))
	}, field);
};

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
	"boolean": Field$10,
	"select": SelectField,
	"string": Field$9,
	"number": Field$8,
	"password": Field$7,
	"date": Field$6,
	"dateTime": Field$5,
	"time": Field$4,
	"oneToMany": TransferField,
	"childGrid": ChildGridField,
	"radio": Field$3,
	"autocomplete": Field$2,
	"dayRadio": DaySelection,
	"email": Field$9,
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
const ImportantSpan = styled$2("span")({ color: "red !important" });
const RenderSteps = ({ tabColumns, model, formik, data, onChange, combos, lookups, fieldConfigs, mode, handleSubmit, canSubmit }) => {
	const [skipped, setSkipped] = React.useState(/* @__PURE__ */ new Set());
	const { tOpts, tTranslate } = useModelTranslation(model);
	const { activeStep, setActiveStep } = use(ActiveStepContext);
	const skipSteps = {};
	for (let index = 0, len = model.columns.length; index < len; index++) {
		const { field, skip } = model.columns[index];
		if (skip) skipSteps[skip.step] = formik.values[field];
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
			const errors = await formik.validateForm();
			if (stepFields.some((field) => errors[field])) {
				formik.setTouched({
					...formik.touched,
					...Object.fromEntries(stepFields.map((field) => [field, true]))
				}, false);
				return;
			}
		}
		setSkipped((prevSkipped) => new Set(prevSkipped).add(activeStep));
		if (isFinish) {
			if (canSubmit) handleSubmit();
		} else setActiveStep(nextStep);
	};
	const handleBack = () => {
		let prevStep = activeStep - 1;
		while (skipSteps[prevStep] && prevStep > 0) prevStep--;
		setActiveStep(prevStep);
	};
	if (!tabColumns?.length) return null;
	const currentStep = tabColumns[activeStep];
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Stepper, {
		activeStep,
		sx: { marginBottom: "20px" },
		children: tabColumns.map(({ title, key }, index) => {
			return /* @__PURE__ */ jsx(Step, {
				completed: isStepSkipped(index),
				children: /* @__PURE__ */ jsx(StepLabel, { children: /* @__PURE__ */ jsx(Typography$1, {
					sx: { fontSize: "20px" },
					children: tTranslate(title, tOpts)
				}) })
			}, key);
		})
	}), /* @__PURE__ */ jsxs(React.Fragment, { children: [/* @__PURE__ */ jsx(RenderColumns, {
		formElements: currentStep.items,
		model,
		formik,
		data,
		onChange,
		combos,
		lookups,
		fieldConfigs,
		mode
	}), /* @__PURE__ */ jsxs(Box, {
		sx: {
			display: "flex",
			flexDirection: "row",
			pt: 2,
			mr: 2
		},
		children: [activeStep !== 0 ? /* @__PURE__ */ jsx(Button, {
			color: "inherit",
			disabled: formik.isValidating,
			onClick: handleBack,
			variant: "contained",
			sx: { mr: 2 },
			children: tTranslate("Back", tOpts)
		}) : null, /* @__PURE__ */ jsx(Button, {
			onClick: handleNext,
			variant: "contained",
			disabled: formik.isValidating || isLastStep() && !canSubmit,
			children: isLastStep() ? tTranslate("Finish", tOpts) : tTranslate("Next", tOpts)
		})]
	})] })] });
};
const RenderGroups = ({ tabColumns, model, formik, data, onChange, combos, lookups, fieldConfigs, mode, isAdd }) => {
	const { tOpts, tTranslate } = useModelTranslation(model);
	if (!tabColumns?.length) return null;
	return /* @__PURE__ */ jsx(Fragment, { children: tabColumns.map(({ key, title, items }, index) => /* @__PURE__ */ jsxs(Box, {
		sx: {
			position: "relative",
			border: "1px solid",
			borderColor: "divider",
			borderRadius: 2,
			px: 3,
			pt: 3,
			pb: 2,
			mt: index === 0 ? 0 : sectionMarginTop
		},
		children: [/* @__PURE__ */ jsx(Typography$1, {
			component: "h3",
			variant: "h6",
			sx: {
				position: "absolute",
				top: "-0.75em",
				left: 16,
				fontSize: "18px",
				fontWeight: "bold",
				lineHeight: 1.5,
				bgcolor: "background.paper",
				px: "6px"
			},
			children: tTranslate(title, tOpts)
		}), /* @__PURE__ */ jsx(RenderColumns, {
			isAdd,
			formElements: items,
			model,
			formik,
			data,
			onChange,
			combos,
			lookups,
			fieldConfigs,
			mode
		})]
	}, key)) });
};
const RenderColumns = ({ formElements, model, formik, data, onChange, combos, lookups, fieldConfigs, mode, isAdd }) => {
	const { tOpts, tTranslate } = useModelTranslation(model);
	if (!formElements?.length) return null;
	return /* @__PURE__ */ jsx(Fragment, { children: formElements.map(({ Component, column, field, label, otherProps }, key) => {
		const isGridComponent = typeof column.relation === "function";
		const fieldConfig = fieldConfigs?.[field] ?? {};
		const resolvedColumn = {
			...column,
			readOnly: Boolean((typeof column.readOnly === "function" ? column.readOnly({ formik }) : column.readOnly) || fieldConfig.readOnly)
		};
		if (fieldConfig.hidden) return null;
		const displayLabel = fieldConfig.label ?? (column.label || field);
		const value = formik.values[field];
		const externalIcon = typeof column.externalIcon === "function" ? column.externalIcon({
			formik,
			value
		}) : null;
		return /* @__PURE__ */ jsxs(Grid$1, {
			container: true,
			spacing: 2,
			sx: {
				marginTop: "1rem",
				marginBottom: "1rem"
			},
			alignItems: isGridComponent ? "flex-start" : "center",
			children: [column?.showLabel !== false ? /* @__PURE__ */ jsx(Grid$1, {
				size: { xs: 3 },
				sx: gridContainerStyle,
				children: /* @__PURE__ */ jsxs(Typography$1, {
					sx: {
						fontSize: "16px",
						fontWeight: "bold"
					},
					className: "form-label",
					children: [
						tTranslate(displayLabel, tOpts),
						": ",
						column.required && /* @__PURE__ */ jsx(ImportantSpan, { children: "*" })
					]
				})
			}) : null, /* @__PURE__ */ jsx(Grid$1, {
				size: { xs: isGridComponent ? 12 : 9 },
				sx: gridContainerStyle,
				children: /* @__PURE__ */ jsxs(Box, {
					sx: {
						display: "flex",
						alignItems: "center",
						gap: 2
					},
					children: [/* @__PURE__ */ jsx(Box, {
						sx: {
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
							formik,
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
const FormLayout = ({ model, formik, data, combos, onChange, lookups, id: displayId, fieldConfigs, mode, handleSubmit, readOnly = false, canSubmit = !readOnly }) => {
	const isAdd = utils.emptyIdValues.includes(displayId);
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
	return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(RenderColumns, {
		isAdd,
		formElements,
		model,
		formik,
		data,
		onChange,
		combos,
		lookups,
		fieldConfigs,
		mode
	}), /* @__PURE__ */ jsxs("div", {
		style: { marginTop: showTabs ? sectionMarginTop : 0 },
		children: [showTabs && /* @__PURE__ */ jsx(RenderSteps, {
			tabColumns,
			model,
			formik,
			data,
			onChange,
			combos,
			lookups,
			fieldConfigs,
			mode,
			handleSubmit,
			canSubmit
		}), showGrouped && /* @__PURE__ */ jsx(RenderGroups, {
			isAdd,
			tabColumns,
			model,
			formik,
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
* @param {Object} [params.sx] - MUI sx prop forwarded to the child grid
*/
const ChildGrid = memo(({ relation, parentFilters, extraParams, parent, where, models, readOnly, disableCellRedirect, onCellClick, gridStyle, showHeaderFilters, sx }) => {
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
		sx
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
		children: isActive && /* @__PURE__ */ jsx(Box, {
			sx: fillHeight ? {
				flex: 1,
				minHeight: 0,
				display: "flex",
				flexDirection: "column"
			} : { p: 3 },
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
* Relations component using MUI Tabs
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
* @param {Object} [props.sx] - MUI sx prop forwarded to every child grid
* @param {Function} [props.tTranslate] - Translation function used for tab labels
* @param {Object} [props.tOpts] - Options passed to tTranslate
*/
const Relations = React$1.memo(({ relations, parent, where = EMPTY_WHERE$1, models, relationFilters, readOnly, disableCellRedirect, onCellClick, childGridStyle, showChildHeaderFilters, extraParams, sx, tTranslate = (key) => key, tOpts = {} }) => {
	const [tabIndex, setTabIndex] = useState(0);
	const handleChange = (_, newValue) => {
		setTabIndex(newValue);
	};
	const fillHeight = !!childGridStyle;
	return /* @__PURE__ */ jsxs(Box, {
		sx: {
			width: "100%",
			minWidth: 0,
			...fillHeight && {
				display: "flex",
				flexDirection: "column",
				height: "100%",
				minHeight: 0
			}
		},
		children: [/* @__PURE__ */ jsx(Box, {
			sx: {
				borderBottom: 1,
				borderColor: "divider",
				minWidth: 0
			},
			children: /* @__PURE__ */ jsx(Tabs, {
				value: tabIndex,
				onChange: handleChange,
				"aria-label": "relations tabs",
				variant: "scrollable",
				scrollButtons: "auto",
				allowScrollButtonsMobile: true,
				children: relations.map((relation, idx) => {
					const modelConfigOfChildGrid = models.find(({ name }) => name === relation) || {};
					const label = modelConfigOfChildGrid.listTitle || modelConfigOfChildGrid.title || relation;
					return /* @__PURE__ */ jsx(Tab, {
						label: tTranslate(label, tOpts),
						...a11yProps(idx)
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
				sx
			}, relation)
		}, relation))]
	});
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
	loadIdIndex: 1,
	editIdIndex: 0
};
const Form = ({ model, api, models, relationFilters = DEFAULT_RELATION_FILTERS, permissions = DEFAULT_PERMISSIONS, Layout = FormLayout, baseSaveData = DEFAULT_BASE_SAVE_DATA, sx, readOnly, beforeSubmit, deletePromptText, detailPanelId = null, onCancel, onSaveSuccess }) => {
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
	const loadRecord = useCallback(async () => {
		setIsLoading(true);
		try {
			const data = await getRecord({
				api: formApi,
				model,
				id: idToLoad
			});
			setActiveRecord(data);
		} catch (error) {
			errorOnLoad(error);
		} finally {
			setIsLoading(false);
		}
	}, [
		formApi,
		model,
		idToLoad,
		idWithOptions
	]);
	useEffect(() => {
		loadRecord();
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
	const formik = useFormik({
		enableReinitialize: true,
		initialValues,
		validationSchema,
		validateOnBlur: model?.validateOnBlur ?? false,
		onSubmit: async (values, { resetForm }) => {
			if (!access.canSave) return;
			Object.keys(values).forEach((key) => {
				if (typeof values[key] === consts.string) values[key] = values[key].trim();
			});
			return saveRecord({
				id,
				api: gridApi,
				values,
				model
			}).then((success) => {
				if (!success) return;
				if (model.reloadOnSave) return window.location.reload();
				if (typeof onSaveSuccess === consts.function) onSaveSuccess();
				const message = success.info ? success.info : `Record ${id === 0 ? "Added" : "Updated"} Successfully.`;
				snackbar.showMessage(tTranslate(message, tOpts));
				/**
				* Handle navigation after form operations
				* By default, the form navigates back to the grid after save/cancel operations.
				* This behavior can be controlled by setting navigateBack "false" / false in model config which disables navigation completely.
				*/
				if (navigateBack !== false) handleNavigation();
				else resetForm({ values });
			}).catch((err) => {
				snackbar.showErrorCode(ERROR_CODES.AN_ERROR_OCCURRED, tTranslate(err?.message, tOpts));
				if (model.reloadOnSave) resetForm();
			});
		}
	});
	const handleDiscardChanges = useCallback(() => {
		setIsDiscardDialogOpen(false);
		if (typeof onCancel === consts.function) onCancel();
		if (navigateBack !== false) handleNavigation();
		else formik.resetForm();
	}, [
		formik,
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
		if (formik.dirty && access.canSave) setIsDiscardDialogOpen(true);
		else {
			if (typeof onCancel === consts.function) onCancel();
			if (navigateBack !== false) handleNavigation();
		}
		event.preventDefault();
	}, [
		formik.dirty,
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
	const handleSubmit = useCallback(async (e) => {
		if (e) e.preventDefault();
		if (!access.canSave) return;
		formik.setSubmitting(true);
		try {
			if (typeof beforeSubmit === consts.function) await beforeSubmit({
				formik,
				model
			});
			const errors = await formik.validateForm();
			if (Object.keys(errors).length > 0) formik.setTouched(Object.keys(errors).reduce((acc, key) => {
				acc[key] = true;
				return acc;
			}, {}), false);
			else await formik.submitForm();
			const fieldName = model.columns.find((col) => errors[col.field])?.field || Object.keys(errors)[0];
			const errorMessage = errors[fieldName];
			if (errorMessage) snackbar.showError(errorMessage, null, "error");
			const fieldConfig = model.columns.find((column) => column.field === fieldName) || {};
			if (fieldConfig.tab) setActiveStep(Object.keys(model.tabs).indexOf(fieldConfig.tab));
		} finally {
			formik.setSubmitting(false);
		}
	}, [
		access.canSave,
		beforeSubmit,
		formik,
		model,
		snackbar,
		setActiveStep
	]);
	const breadcrumbs = [{ text: tTranslate(formTitle, tOpts) }, { text: id === "0" ? tTranslate("New", tOpts) : tTranslate("Update", tOpts) }];
	const showRelations = Number(id) !== 0 && Boolean(relations.length);
	const deleteRecordName = model.linkColumn ? data[model.linkColumn] : void 0;
	const { showPageTitle = true } = model;
	const showCopyButton = showFormActions && access.canCopy;
	const showDeleteButton = showFormActions && access.canDelete;
	const hasFormHeaderActions = showCopyButton || showDeleteButton;
	return /* @__PURE__ */ jsxs(Fragment, { children: [showPageTitle && /* @__PURE__ */ jsx(PageTitle_default, {
		navigate,
		title: formTitle,
		showBreadcrumbs: !hideBreadcrumb,
		breadcrumbs,
		model,
		enableBackButton: navigateBack !== void 0
	}), /* @__PURE__ */ jsx(ActiveStepContext.Provider, {
		value: activeStepContextValue,
		children: /* @__PURE__ */ jsxs(Paper, {
			sx: {
				padding: 2,
				...sx
			},
			children: [
				isLoading ? /* @__PURE__ */ jsx(Box, {
					sx: {
						display: "flex",
						justifyContent: "center",
						py: 4
					},
					children: /* @__PURE__ */ jsx(CircularProgress$1, {})
				}) : /* @__PURE__ */ jsxs("form", {
					onSubmit: handleSubmit,
					noValidate: true,
					inert: formik.isSubmitting,
					"aria-busy": formik.isSubmitting,
					children: [/* @__PURE__ */ jsxs(Stack$1, {
						direction: "row",
						spacing: 2,
						justifyContent: "flex-end",
						alignItems: "center",
						mb: 1,
						children: [
							showCopyButton && /* @__PURE__ */ jsx(Button, {
								variant: "contained",
								color: "primary",
								disabled: formik.isSubmitting,
								onClick: handleCopy,
								children: tTranslate("Copy", tOpts)
							}),
							showDeleteButton && /* @__PURE__ */ jsx(Button, {
								variant: "contained",
								color: "error",
								disabled: formik.isSubmitting,
								sx: {
									bgcolor: "error.dark",
									"&:hover": { bgcolor: "error.dark" }
								},
								onClick: () => setIsDeleting(true),
								children: tTranslate("Delete", tOpts)
							}),
							showFormActions && hasFormHeaderActions && /* @__PURE__ */ jsx(Divider$1, {
								orientation: "vertical",
								flexItem: true
							}),
							access.canSave && /* @__PURE__ */ jsx(Button, {
								variant: "contained",
								type: "submit",
								color: "success",
								disabled: formik.isSubmitting,
								loading: formik.isSubmitting,
								children: tTranslate("Save", tOpts)
							}),
							/* @__PURE__ */ jsx(Button, {
								variant: "contained",
								type: "button",
								color: "error",
								disabled: formik.isSubmitting,
								onClick: handleFormCancel,
								children: tTranslate("Cancel", tOpts)
							})
						]
					}), /* @__PURE__ */ jsx(Layout, {
						model,
						formik,
						data,
						fieldConfigs,
						onChange: handleChange,
						lookups,
						id,
						handleSubmit,
						mode,
						readOnly: access.fieldsReadOnly || formik.isSubmitting,
						canSubmit: access.canSave && !formik.isSubmitting
					})]
				}),
				errorMessage && /* @__PURE__ */ jsxs(DialogComponent, {
					open: !!errorMessage,
					onConfirm: clearError,
					onCancel: clearError,
					title: "Info",
					hideCancelButton: true,
					children: [" ", errorMessage]
				}),
				/* @__PURE__ */ jsx(DialogComponent, {
					open: isDiscardDialogOpen,
					onConfirm: handleDiscardChanges,
					onCancel: () => setIsDiscardDialogOpen(false),
					title: tTranslate("Changes not saved", tOpts),
					okText: tTranslate("Discard", tOpts),
					cancelText: tTranslate("Continue", tOpts),
					children: tTranslate("Would you like to continue to edit or discard changes?", tOpts)
				}),
				/* @__PURE__ */ jsx(DialogComponent, {
					open: isDeleting,
					onConfirm: handleDelete,
					onCancel: () => {
						setIsDeleting(false);
						setDeleteError(null);
					},
					title: deleteError ? tTranslate("Error Deleting Record", tOpts) : tTranslate("Confirm Delete", tOpts),
					children: deletePromptText ? deletePromptText : /* @__PURE__ */ jsxs(Fragment, { children: [
						tTranslate("Are you sure you want to delete", tOpts),
						" ",
						deleteRecordName && /* @__PURE__ */ jsx(Tooltip$1, {
							title: deleteRecordName,
							arrow: true,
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
* @param {Object} [props.sx] - MUI sx prop forwarded to every child grid
* @param {boolean} [props.collapsed] - Set by GridBase once the splitter is dragged down to the tab strip; drops the panels
* @param {Function} [props.onExpandRequest] - Called when a tab is picked while collapsed, so the caller can reopen the panel
* @param {React.ReactNode} [props.emptyMessage] - Shown in place of the child grids when no row is selected
* @param {Function} [props.tTranslate] - Translation function used for tab labels
* @param {Object} [props.tOpts] - Options passed to tTranslate
*/
const ChildGridTabs = React$1.memo(({ relations, models, parent, relationFilters, where = EMPTY_WHERE, readOnly, disableCellRedirect, onCellClick, childGridStyle, showChildHeaderFilters, extraParams, sx, collapsed = false, onExpandRequest, emptyMessage, tTranslate = (key) => key, tOpts = {} }) => {
	const [tabIndex, setTabIndex] = useState(0);
	const handleChange = (_, newValue) => {
		setTabIndex(newValue);
		if (collapsed) onExpandRequest?.();
	};
	const showPanels = !collapsed && !!parent;
	const fillHeight = !!childGridStyle && showPanels;
	return /* @__PURE__ */ jsxs(Box, {
		sx: {
			width: "100%",
			minWidth: 0,
			...fillHeight && {
				display: "flex",
				flexDirection: "column",
				height: "100%",
				minHeight: 0
			}
		},
		children: [/* @__PURE__ */ jsx(Box, {
			sx: {
				borderBottom: 1,
				borderColor: "divider",
				minWidth: 0,
				display: "flex",
				alignItems: "center",
				flexShrink: 0
			},
			children: /* @__PURE__ */ jsx(Tabs, {
				value: tabIndex,
				onChange: handleChange,
				"aria-label": "child grid tabs",
				variant: "scrollable",
				scrollButtons: "auto",
				allowScrollButtonsMobile: true,
				sx: {
					flex: 1,
					minWidth: 0
				},
				children: relations.map((relation, idx) => {
					const childModel = models.find(({ name }) => name === relation) || {};
					const label = childModel.listTitle || childModel.title || relation;
					return /* @__PURE__ */ jsx(Tab, {
						label: tTranslate(label, tOpts),
						...a11yProps(idx)
					}, relation);
				})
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
				sx
			})
		}, relation)) : !collapsed && /* @__PURE__ */ jsx(Box, {
			sx: { p: 3 },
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
const emptyToNullTransform = (value, originalValue) => {
	if (originalValue === "" || originalValue === null) return null;
	return value;
};
const isValidNumericValue = (value) => value !== void 0 && value !== "" && !isNaN(Number(value));
const applyRequired = (config, label, shouldTrim = false, t) => {
	if (shouldTrim && typeof config.trim === "function") return config.trim().required(resolveValidationMessage("required", { label }, t));
	return config.required(resolveValidationMessage("required", { label }, t));
};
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
			return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(GridBase, {
				model: this,
				...props,
				customStyle,
				showRowsSelected
			}), /* @__PURE__ */ jsx(Divider, {
				orientation: "horizontal",
				sx: { mt: 2 }
			})] });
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
		const compareValidator = regexConfig.compareValidatorRegex.exec(validate);
		const notEqualValidator = regexConfig.notEqualValidatorRegex.exec(validate);
		if (compareValidator) {
			const compareFieldName = compareValidator[1];
			const compareField = columnByField.get(compareFieldName);
			return config.oneOf([yup.ref(compareFieldName)], resolveValidationMessage("mustMatch", {
				label: formLabel,
				compareLabel: tTranslate(compareField?.label || compareFieldName, tOpts)
			}, t));
		}
		if (notEqualValidator) {
			const [, compareFieldName, compareLabelOverride] = notEqualValidator;
			const compareLabel = tTranslate(compareLabelOverride || columnByField.get(compareFieldName)?.label || compareFieldName, tOpts);
			const treatZeroAsEmpty = typeof column.treatZeroAsEmpty === "boolean" ? column.treatZeroAsEmpty : !!column.lookup;
			return config.test("not-equal", resolveValidationMessage("notEqual", {
				label: formLabel,
				compareLabel
			}, t), function(value) {
				const compareValue = this.parent?.[compareFieldName];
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
			let config;
			switch (type) {
				case "string":
					config = yup.string().nullable().trim().label(formLabel);
					if (isValidNumericValue(min)) config = config.min(Number(min), resolveValidationMessage("minChars", {
						label: formLabel,
						min
					}, t));
					if (isValidNumericValue(max)) config = config.max(Number(max), resolveValidationMessage("maxChars", {
						label: formLabel,
						max
					}, t));
					break;
				case "boolean":
					config = yup.bool().nullable().transform(emptyToNullTransform).label(formLabel);
					break;
				case "radio":
				case "dayRadio":
					config = yup.mixed().label(formLabel).nullable();
					break;
				case "date":
					config = yup.date().nullable().transform(emptyToNullTransform).label(formLabel);
					break;
				case "dateTime":
					config = yup.date().nullable().transform(emptyToNullTransform).label(formLabel);
					break;
				case "select":
					config = yup.string().transform((value, originalValue) => {
						if (originalValue === 0 || originalValue === "0") return "";
						return value;
					}).trim().label(formLabel);
					if (!required) config = config.nullable();
					break;
				case "autocomplete":
					config = yup.string().trim().label(formLabel);
					if (!required) config = config.nullable();
					break;
				case "password":
					config = yup.string().label(formLabel).test("ignore-asterisks", resolveValidationMessage("passwordInvalid", { label: formLabel }, t), (value) => {
						if (value === "******") return true;
						const minlength = Number(min) || 8;
						const maxlength = Number(max) || 50;
						const regex = column.regex || regexConfig.password;
						return yup.string().min(minlength, resolveValidationMessage("minChars", {
							label: formLabel,
							min: minlength
						}, t)).max(maxlength, resolveValidationMessage("maxChars", {
							label: formLabel,
							max: maxlength
						}, t)).matches(regex, resolveValidationMessage("passwordPolicy", { label: formLabel }, t)).isValidSync(value);
					});
					break;
				case "email":
					config = yup.string().trim().matches(column.regex || regexConfig.email, resolveValidationMessage("emailInvalid", { label: formLabel }, t));
					break;
				case "number":
					config = yup.number().nullable().transform(emptyToNullTransform).label(formLabel);
					if (isValidNumericValue(min)) config = config.min(Number(min), resolveValidationMessage("minNumber", {
						label: formLabel,
						min
					}, t));
					if (isValidNumericValue(max)) config = config.max(Number(max), resolveValidationMessage("maxNumber", {
						label: formLabel,
						max
					}, t));
					break;
				case "fileUpload":
					config = yup.string().trim().label(formLabel);
					break;
				default: config = yup.mixed().nullable().label(formLabel);
			}
			if (required) {
				if (type === "string") config = applyRequired(config, formLabel, true, t);
				else if (type === "radio" || type === "dayRadio") config = config.required(resolveValidationMessage("requiredSelectOption", { label: formLabel }, t));
				else if (type === "date" || type === "dateTime") config = config.required(resolveValidationMessage("required", { label: formLabel }, t));
				else if (type === "select" || type === "autocomplete") config = config.required(resolveValidationMessage("requiredSelect", { label: formLabel }, t));
				else if (type === "number") config = config.required(resolveValidationMessage("requiredNumber", { label: formLabel }, t));
				else config = applyRequired(config, formLabel, false, t);
			}
			if (requiredIfNew && (!id || id === "")) config = applyRequired(config, formLabel, type === "string", t);
			config = this.applyColumnValidation(config, {
				column,
				columnByField,
				formLabel,
				id,
				resolveValidationMessage,
				t,
				tOpts,
				tTranslate,
				yup
			});
			validationConfig[field] = config;
		}
		return yup.object({
			...validationConfig,
			...this.validationSchema
		});
	}
};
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

export { AppError, DialogComponent, ERROR_CODES, ERROR_MESSAGES, GridBase, HelpModal, MuiTypography, PageTitle_default as PageTitle, Relations, RouterProvider, SnackbarContext, SnackbarProvider, StateProvider, UiModel, createPasskey, crudHelper, daDKGrid, deDEGrid, describeCurrentDevice, elGRGrid, esESGrid, frFRGrid, getPasskeyAssertion, getPasskeyDeviceSupport, request as httpRequest, isPasskeyAutofillAvailable, isPasskeyCancelled, isPasskeySupported, itITGrid, locales, passkeySetupHint, ptPT_default as ptPT, renderers, resolveErrorMessage, trTRGrid, useMobile, useModelTranslation, useRouter, useSnackbar, useStateContext, withMultiValueTagInput };
//# sourceMappingURL=index.js.map