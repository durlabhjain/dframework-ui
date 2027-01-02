import dayjs from 'dayjs';
import { mapLookupItem, getSelectionSchema } from '../../optional/selection';
import GridBase from './index';
import { z } from 'zod';
import { Divider } from '@mantine/core';
import Form from '../Form/Form';
import ChildGridTabs from './ChildGridTabs';
import utils from '../utils';

// The builders a column rule can use as context.z. Passing `z` itself would bundle every Zod language.
const columnSchemas = {
	any: z.any, array: z.array, boolean: z.boolean, coerce: z.coerce, custom: z.custom, date: z.date, enum: z.enum,
	literal: z.literal, number: z.number, object: z.object, preprocess: z.preprocess, record: z.record, string: z.string,
	union: z.union, unknown: z.unknown
};

const regexConfig = {
	password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,50}$/,
	nonAlphaNumeric: /[^a-zA-Z0-9]/g,
	compareValidatorRegex: /^compare:(.+)$/,
	notEqualValidatorRegex: /^notEqual:([^:]+)(?::(.+))?$/,
	email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
};

const validationMessageTemplates = {
	required: '${label}: required',
	requiredSelectOption: '${label}: select at least one option',
	requiredSelect: '${label}: required',
	minChars: '${label}: minimum ${min} characters',
	maxChars: '${label}: maximum ${max} characters',
	passwordInvalid: '${label}: invalid password',
	passwordPolicy: '${label}: must contain lowercase, uppercase, digit, and special character',
	emailInvalid: '${label}: invalid email format',
	requiredNumber: '${label}: required',
	minNumber: '${label}: minimum value is ${min}',
	maxNumber: '${label}: maximum value is ${max}',
	mustMatch: '${label}: must match ${compareLabel}',
	notEqual: '${label}: must not be the same as ${compareLabel}'
};

const defaultValidationTranslationKeyPrefix = 'validation';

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
	const translated = typeof t === 'function'
		? t(key, { defaultValue: template })
		: template;
	return utils.replaceTags(translated, params);
};

const isValidNumericValue = (value) => value !== undefined && value !== '' && !isNaN(Number(value));

const customStyle = {};
const showRowsSelected = true;
const defaultValueConfigs = {
	"string": "",
	"boolean": false,
	"radio": false,
	"oneToMany": ""
};

class UiModel {

	static mapLookupItem = mapLookupItem;

	static defaultPermissions = {
		add: true,
		edit: true,
		delete: true
	};

	constructor(modelConfig) {
		const { title = "" } = modelConfig;
		let { api, idProperty = api + 'Id' } = modelConfig;
		const module = "module" in modelConfig ? modelConfig.module : title.replace(/[^\w\s]/gi, "");
		if (!api) {
			api = `${title.replaceAll(regexConfig.nonAlphaNumeric, '-').toLowerCase()}`;
			idProperty = title.replaceAll(' ', '') + 'Id';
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

	// `relations.items` lists the child grids shown as tabs below a selected row (Grid/index.js's
	// ChildGrids). Each entry is either a bare model, or an override object `{ model, name, hideColumns,
	// joinColumn, joinColumnAsParam, relationsParam, disableRelations, readOnly }`.
	_resolveRelationItems() {
		const { relations } = this;
		if (!relations || Array.isArray(relations) || !relations.items) return [];
		const sharedHideColumns = relations.hideColumns || [];
		return relations.items.map(item => this._resolveRelationItem(item, sharedHideColumns));
	}

	_resolveRelationItem(item, sharedHideColumns) {
		const { model, name, hideColumns = [], joinColumn, joinColumnAsParam, relationsParam, disableRelations = true, readOnly = true } = 'model' in item ? item : { model: item };
		const hiddenFields = new Set([...sharedHideColumns, ...hideColumns]);
		const needsColumnOverride = hiddenFields.size > 0 || readOnly;

		const overrides = {
			...(name && { name }),
			// readOnly also turns off columns flagged link: true - with Add/Edit/Delete disabled below,
			// such a column would still render as a dead edit-navigation link.
			...(needsColumnOverride && {
				columns: model.columns
					.reduce((columns, col) => {
                        if (!hiddenFields.has(col.field)) {
                            columns.push(readOnly && col.link === true ? { ...col, link: false } : col);
                        }
                        return columns;
                    }, [])
			}),
			...(joinColumn && { joinColumn }),
			...(joinColumnAsParam !== undefined && { joinColumnAsParam }),
			...(relationsParam && { relationsParam }),
			// A relation model (e.g. Asset) may itself declare relations.items for its own use as a
			// top-level grid. disableRelations stops those from being carried into this parent's tab,
			// where they'd render as an unwanted extra level of nested child grids.
			...(disableRelations && { relationItems: [] }),
			// readOnly makes this relation's child grid fully read-only (GridBase's isReadOnly already
			// hides the whole actions column - Edit/Copy/Delete/History/customActions - once
			// model.readOnly is true), drops linkColumn so its name column no longer acts as an
			// edit-navigation link, and hides header filters since there's nothing to edit into a
			// filtered view.
			...(readOnly && { readOnly: true, linkColumn: undefined, showHeaderFilters: false })
		};

		if (!Object.keys(overrides).length) return model;
		return Object.assign(Object.create(Object.getPrototypeOf(model)), model, overrides);
	}

	_applyColumnDefaults() {
		for (const col of this.columns) {
			if (!col.type) {
				col.type = 'string';
			}
		}
	}

	_getColumnVisibilityModel() {
		const columnVisibilityModel = {};
		for (const col of this.columns) {
			if (col.hide === true) {
				columnVisibilityModel[col.id || col.field] = false;
			}
		}
		return columnVisibilityModel;
	}

	_getDefaultValues(defaultValues) {
		for (const col of this.columns) {
			const name = col.field || col.id;
			defaultValues[name] = col.defaultValue === undefined ? (defaultValueConfigs[col.type] || "") : col.defaultValue;
		}
		return defaultValues;
	}

	applyBuiltInValidation(config, validationContext) {
		const { column, columnByField, formLabel, t, tTranslate, tOpts } = validationContext;
		const { validate } = column;
		if (typeof validate !== 'string') {
			return config;
		}
		if (validate === 'selection' && (column.type === 'select' || column.type === 'remoteSelect')) {
			return getSelectionSchema(validationContext);
		}
		const compareValidator = regexConfig.compareValidatorRegex.exec(validate);
		const notEqualValidator = regexConfig.notEqualValidatorRegex.exec(validate);
		if (compareValidator) {
			const compareFieldName = compareValidator[1];
			const compareField = columnByField.get(compareFieldName);
			return validationContext.check(
				resolveValidationMessage('mustMatch', { label: formLabel, compareLabel: tTranslate(compareField?.label || compareFieldName, tOpts) }, t),
				(value, record) => value === record[compareFieldName]
			);
		}
		if (notEqualValidator) {
			const [, compareFieldName, compareLabelOverride] = notEqualValidator;
			const compareLabel = tTranslate(compareLabelOverride || columnByField.get(compareFieldName)?.label || compareFieldName, tOpts);
			const treatZeroAsEmpty = typeof column.treatZeroAsEmpty === 'boolean' ? column.treatZeroAsEmpty : !!column.lookup;
			return validationContext.check(
				resolveValidationMessage('notEqual', { label: formLabel, compareLabel }, t),
				(value, record) => {
					const compareValue = record[compareFieldName];
					const isEmpty = (v) => v === undefined || v === null || v === '' || (treatZeroAsEmpty && (v === 0 || v === '0'));
					if (isEmpty(value) || isEmpty(compareValue)) return true;
					return String(value) !== String(compareValue);
				}
			);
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

		if (typeof validate === 'function') {
			nextConfig = validate.call(this, nextConfig, validationContext);
		} else {
			nextConfig = this.applyBuiltInValidation(nextConfig, validationContext);
		}

		return this.applyCustomValidation(nextConfig, validationContext);
	}

	getValidationSchema({ id, tTranslate = (key) => key, tOpts = {} } = {}) {
		const { columns } = this;
		const t = tOpts?.t;
		const validationConfig = {};
		const rules = [];
		const columnByField = new Map(columns.flatMap(col => {
			const entries = [[col.field, col]];
			if (col.formField) entries.push([col.formField, col]);
			return entries;
		}));
		if (this.title && this.idProperty && !columnByField.has(this.idProperty)) {
			columnByField.set(this.idProperty, { field: this.idProperty, label: this.title });
		}
		for (const column of columns) {
			const { field, label, header, type = 'string', requiredIfNew = false, required = false, min = '', max = '' } = column;
			const formLabel = tTranslate(label || header || field, tOpts);
			if (!formLabel) {
				continue;
			}
			if (label === null || label === '') continue; // Skip fields that should not be validated in form mode
			const message = rule => resolveValidationMessage(rule, { label: formLabel, min, max }, t);
			const mandatory = required || (requiredIfNew && (!id || id === '0'));
			const empty = value => value == null || (typeof value === 'string' && !value.trim())
				|| (Array.isArray(value) && !value.length)
				|| (type === 'select' && column.treatZeroAsEmpty !== false && (value === 0 || value === '0'));
			const requiredRule = { radio: 'requiredSelectOption', dayRadio: 'requiredSelectOption',
				select: 'requiredSelect', autocomplete: 'requiredSelect', number: 'requiredNumber' }[type] || 'required';
			// Optional so a record without this key is not failed by zod's own untranslated key check.
			let config = z.unknown().optional().refine(value => !mandatory || !empty(value), message(requiredRule));
			// zod drops the issues of an absent optional key, so a missing mandatory key is reported with the record rules.
			if (mandatory) rules.push({ field, message: message(requiredRule), predicate: (_value, record) => field in record });
			// These types reject a blank value even when the column is not required; only a missing key passes.
			const absent = value => value === undefined;
			if (type === 'number' || type === 'string') {
				const numeric = type === 'number';
				const size = value => numeric ? Number(value) : String(value).trim().length;
				if (numeric) config = config.refine(value => empty(value) || Number.isFinite(size(value)), message('requiredNumber'));
				if (isValidNumericValue(min)) config = config.refine(value => (numeric ? empty(value) : value == null) || size(value) >= Number(min), message(numeric ? 'minNumber' : 'minChars'));
				if (isValidNumericValue(max)) config = config.refine(value => empty(value) || size(value) <= Number(max), message(numeric ? 'maxNumber' : 'maxChars'));
			} else if (type === 'date' || type === 'dateTime') {
				config = config.refine(value => empty(value) || dayjs(value).isValid(), message('required'));
			} else if (type === 'password') {
				// '******' is the placeholder for a saved password that was not changed.
				config = config.refine(value => absent(value) || value === '******' ||
					(typeof value === 'string' && value.length >= (Number(min) || 8) && value.length <= (Number(max) || 50)
						&& (column.regex || regexConfig.password).test(value)), message('passwordInvalid'));
			} else if (type === 'email') {
				config = config.refine(value => absent(value) || (value !== null && (column.regex || regexConfig.email).test(String(value).trim())), message('emailInvalid'));
			} else if (type === 'fileUpload') {
				config = config.refine(value => value !== null, message('required'));
			} else if (type === 'boolean') {
				config = config.refine(value => empty(value) || /^(true|false|0|1)$/i.test(String(value)), message('required'));
			} else if (type === 'select' && !column.multiSelect) {
				config = config.transform(value => value == null ? value : String(value).trim());
			}
			config = this.applyColumnValidation(config, {
				column,
				columnByField,
				formLabel,
				id,
				resolveValidationMessage,
				t,
				tOpts,
				tTranslate,
				z: columnSchemas,
				check(message, predicate) {
					rules.push({ field, message, predicate });
					return config;
				}
			});

			validationConfig[field] = config;
		}

		return z.looseObject({ ...validationConfig, ...this.validationSchema }).superRefine((record, context) => {
			for (const { field, message, predicate } of rules) {
				if (Object.hasOwn(this.validationSchema ?? {}, field)) continue;
				const result = predicate(record[field], record);
				if (result !== true) context.addIssue({ code: 'custom', path: [field], message: typeof result === 'string' ? result : message });
			}
		});
	}

	Form = ({ ...props }) => {
		return <Form model={this} Layout={this.Layout} {...props} />;
	};

	Grid = ({ ...props }) => {
		return <GridBase model={this} showRowsSelected={showRowsSelected} {...props} />;
	};
	ChildGrid = (props) => {
		return <>
			<GridBase model={this} {...props} customStyle={customStyle} showRowsSelected={showRowsSelected} />
			<Divider mt="md" />
		</>;
	};

	// Renders this model's declared relations.items (resolved into this.relationItems) as the child
	// grid tabs shown below the parent grid. Form pages use Form/relations' Relations instead.
	ChildGrids = (props) => {
		if (!this.relationItems?.length) return null;
		const relations = this.relationItems.map(childModel => childModel.name);
		return <ChildGridTabs relations={relations} models={this.relationItems} {...props} />;
	};
}

export {
	UiModel
};
