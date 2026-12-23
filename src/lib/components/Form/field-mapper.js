import { Box, Grid, Button, Text } from '@mantine/core';
import { IconCheck as CheckIcon } from '@tabler/icons-react';
import { useMediaQuery } from '@mantine/hooks';
import * as React from 'react';
import { use } from 'react';
import BooleanField from './fields/boolean';
import StringField from './fields/string';
import NumberField from './fields/number';
import DateField from './fields/date';
import DateTimeField from './fields/dateTime';
import TimeField from './fields/time';
import SelectField from './fields/select';
import GridTransfer from './fields/grid-transfer';
import RadioField from './fields/radio';
import AutocompleteField from './fields/autocomplete';
import DaySelection from './fields/dayRadio';
import { ActiveStepContext } from './context';
import ChipInput from './fields/chipInput';
import TreeCheckbox from './fields/treeCheckBox';
import FileUpload from './fields/fileUpload';
import FilePicker from './fields/filePicker';
import JSONInput from './fields/jsonInput';
import utils from '../utils';
import { useModelTranslation } from '../../hooks/useModelTranslation';
import RemoteSelectField from './fields/remoteSelectField';

const ChildGridField = ({ column }) => {
    const Component = column.relation;
    if (!Component) return null;
    return <Component disableCellRedirect={column.disableCellRedirect} readOnly={column.readOnly} showPageTitle={false} />;
};

const fieldMappers = {
    "boolean": BooleanField,
    "select": SelectField,
    "string": StringField,
    "number": NumberField,
    "password": StringField,
    "date": DateField,
    "dateTime": DateTimeField,
    "time": TimeField,
    "oneToMany": GridTransfer,
    "childGrid": ChildGridField,
    "radio": RadioField,
    "autocomplete": AutocompleteField,
    "dayRadio": DaySelection,
    "email": StringField,
    "chipInput": ChipInput,
    "treeCheckbox": TreeCheckbox,
    "fileUpload": FileUpload,
    "filePicker": FilePicker,
    "json": JSONInput,
    "remoteSelect": RemoteSelectField
};

const gridContainerStyle = { paddingTop: "2.5px", paddingBottom: "2.5px" };
const sectionMarginTop = '20px';
const minimumStepperSections = 2;
// Auto-stepped forms put step titles under their markers at the smaller size, so long ones stay on
// one row instead of wrapping or spilling past the edge. Explicit steppers keep their look.
const stepLabelFontSize = { compact: '14px', default: '20px' };
// Approximate rendered height of one label-and-input row, measured on a long grouped form.
const rowHeight = 65;

const ImportantSpan = ({ children }) => <span style={{ color: "var(--mantine-color-red-7)" }}>{children}</span>;

// A step's marker: a filled disc carrying the step number, a tick once the step is behind the
// reader. A bare number read as body text rather than as a position in a sequence.
const stepMarkerSize = 26;
const StepMarker = ({ index, current, done }) => (
    <Box component="span" aria-hidden="true" style={{
        width: stepMarkerSize, height: stepMarkerSize, borderRadius: '50%', flexShrink: 0,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 'var(--mantine-font-size-sm)', fontWeight: 700, lineHeight: 1,
        background: current || done ? 'var(--df-primary)' : 'var(--mantine-color-gray-5)',
        color: 'var(--mantine-color-white)'
    }}>
        {done ? <CheckIcon size={16} stroke={3} /> : index + 1}
    </Box>
);

// The rule tying each marker to the one before it, so the row reads as a sequence of steps rather
// than as separate discs. It is drawn inside the step it leads into and spans the space behind it:
// over the marker in a compact step, whose label sits underneath, and across the whole gap to the
// previous step's title in a row, where a fixed-length dash left most of that gap empty.
const stepGap = 16;
const StepConnector = ({ compact, done }) => (
    <Box component="span" aria-hidden="true" style={{
        height: 2, borderRadius: 2,
        ...(compact
            ? {
                position: 'absolute', top: stepMarkerSize / 2 - 1,
                left: `calc(-50% - ${stepGap - stepMarkerSize / 2}px)`,
                width: `calc(100% + ${stepGap - stepMarkerSize}px)`
            }
            : { flex: '1 1 auto', minWidth: stepGap }),
        background: done ? 'var(--df-primary)' : 'var(--mantine-color-gray-4)'
    }} />
);

const RenderSteps = ({ tabColumns, model, form, data, onChange, combos, lookups, fieldConfigs, mode, handleSubmit, canSubmit, compact = false }) => {
    const [skipped, setSkipped] = React.useState(new Set());
    const { tOpts, tTranslate } = useModelTranslation(model);

    const { activeStep, setActiveStep } = use(ActiveStepContext);

    const skipSteps = {};
    for (let index = 0, len = model.columns.length; index < len; index++) {
        const { field, skip } = model.columns[index];
        if (skip) {
            skipSteps[skip.step] = form.values[field];
        }
    }

    const isStepSkipped = (step) => {
        return skipped.has(step) || skipSteps[step];
    };

    const isLastStep = () => {
        for (let nextStep = activeStep + 1; nextStep < tabColumns.length; nextStep++) {
            if (!skipSteps[nextStep]) {
                return false;
            }
        }
        return true;
    };
    const handleNext = async () => {
        let nextStep = activeStep + 1;
        while (skipSteps[nextStep]) {
            nextStep++;
        }
        const isFinish = nextStep >= tabColumns.length || isLastStep();

        // Next validates the step being left; Finish defers to handleSubmit, which validates all steps.
        if (!isFinish && canSubmit) {
            const stepFields = tabColumns[activeStep].items.map(({ field }) => field);
            const errors = await form.validateForm();
            if (stepFields.some((field) => errors[field])) {
                form.setTouched({ ...form.touched, ...Object.fromEntries(stepFields.map((field) => [field, true])) }, false);
                return;
            }
        }

        setSkipped((prevSkipped) => new Set(prevSkipped).add(activeStep));

        if (isFinish) {
            // Finish ends the form, so it saves and returns to the list.
            if (canSubmit) handleSubmit(null, { close: true });
        } else {
            setActiveStep(nextStep);
        }
    };

    const handleBack = () => {
        let prevStep = activeStep - 1;

        while (skipSteps[prevStep] && prevStep > 0) {
            prevStep--;
        }
        setActiveStep(prevStep);
    };

    if (!tabColumns?.length) {
        return null;
    }

    const currentStep = tabColumns[activeStep];
    return (
        <>
            <ol data-compact={compact || undefined} style={{ display: 'flex', overflowX: 'auto', gap: stepGap, padding: 0, marginBottom: 20 }}>
                {tabColumns.map(({ title, key }, index) => (
                    <li key={key} aria-current={index === activeStep ? 'step' : undefined}
                        style={{
                            display: 'flex', flexDirection: compact ? 'column' : 'row', alignItems: 'center', gap: 6, position: 'relative',
                            // A row's first step is as wide as its title; the rest share the space, and each one's
                            // share is taken up by the rule running into it.
                            flex: compact || index > 0 ? 1 : '0 0 auto'
                        }}>
                        {index > 0 && <StepConnector compact={compact} done={index <= activeStep} />}
                        <StepMarker index={index} current={index === activeStep} done={index !== activeStep && (index < activeStep || isStepSkipped(index))} />
                        <Text component="span" fz={compact ? stepLabelFontSize.compact : stepLabelFontSize.default}>{tTranslate(title, tOpts)}</Text>
                    </li>
                ))}
            </ol>
            <React.Fragment>
                <RenderColumns formElements={currentStep.items} model={model} form={form} data={data} onChange={onChange} combos={combos} lookups={lookups} fieldConfigs={fieldConfigs} mode={mode} />
                <Box style={{ display: 'flex', flexDirection: 'row', paddingTop: 16, marginRight: 16 }}>
                    {activeStep !== 0 ? <Button color="gray" radius="md" disabled={form.isValidating} onClick={handleBack} variant="filled" mr={16}>{tTranslate('Back', tOpts)}</Button> : null}
                    <Button onClick={handleNext} variant="filled" radius="md" disabled={form.isValidating || (isLastStep() && !canSubmit)}>{isLastStep() ? tTranslate('Finish', tOpts) : tTranslate('Next', tOpts)}</Button>
                </Box>
            </React.Fragment>
        </>
    );
};

const RenderGroups = ({ tabColumns, model, form, data, onChange, combos, lookups, fieldConfigs, mode, isAdd }) => {
    const { tOpts, tTranslate } = useModelTranslation(model);
    if (!tabColumns?.length) {
        return null;
    }
    return (
        <>
            {tabColumns.map(({ key, title, items }, index) => (
                <Box
                    key={key}
                    style={{
                        position: 'relative',
                        border: '1px solid',
                        borderColor: 'var(--mantine-color-default-border)',
                        borderRadius: 'var(--mantine-radius-md)',
                        paddingInline: 24,
                        paddingTop: 24,
                        paddingBottom: 16,
                        marginTop: index === 0 ? 0 : sectionMarginTop,
                    }}
                >
                    <Text
                        component="h3"
                        fw={600}
                        style={{
                            position: 'absolute',
                            top: '-0.75em',
                            left: 16,
                            fontSize: 'var(--mantine-font-size-lg)',
                            fontWeight: 'bold',
                            lineHeight: 1.5,
                            backgroundColor: 'var(--mantine-color-body)',
                            paddingInline: '6px',
                        }}
                    >
                        {tTranslate(title, tOpts)}
                    </Text>
                    <RenderColumns isAdd={isAdd} formElements={items} model={model} form={form} data={data} onChange={onChange} combos={combos} lookups={lookups} fieldConfigs={fieldConfigs} mode={mode} />
                </Box>
            ))}
        </>
    );
};

const RenderColumns = ({ formElements, model, form, data, onChange, combos, lookups, fieldConfigs, mode, isAdd }) => {
    const { tOpts, tTranslate } = useModelTranslation(model);
    if (!formElements?.length) {
        return null;
    }
    return (
        <>
            {
                formElements.map(({ Component, column, field, label, otherProps }, key) => {
                    const isGridComponent = typeof column.relation === 'function';
                    const fieldConfig = fieldConfigs?.[field] ?? {};
                    const resolvedColumn = {
                        ...column,
                        // One argument serves every documented call shape: it is the form itself
                        // (values, errors, ...) and also carries { form, formik, isAdd }.
                        disabled: typeof column.disabled === 'function' ? column.disabled({ ...form, form, formik: form, isAdd }) : column.disabled,
                        accessibleLabel: tTranslate(fieldConfig.label ?? (column.label || field), tOpts),
                        readOnly: Boolean((typeof column.readOnly === 'function' ? column.readOnly({ form }) : column.readOnly) || fieldConfig.readOnly)
                    };
                    // fieldConfig.hidden: dynamically hide this field (e.g. via model.applyFieldConfig)
                    if (fieldConfig.hidden) return null;
                    // fieldConfig.label: runtime label override (e.g. rename based on record data)
                    const displayLabel = fieldConfig.label ?? (column.label || field);
                    const value = form.values[field];
                    // column.externalIcon: ({ form, value }) => JSX | null — lets a column render
                    // a self-contained widget (icon, click handling, any dialog state it needs) next
                    // to its input, e.g. a preview icon that opens a read-only viewer on click.
                    const externalIcon = typeof column.externalIcon === 'function' ? column.externalIcon({ form, value }) : null;
                    return (
                        <Grid gap={16} key={key} style={{ marginTop: "1rem", marginBottom: "1rem" }} align={isGridComponent ? "flex-start" : "center"}>
                            {column?.showLabel !== false ?
                                <Grid.Col span={{ base: 12, xs: 3 }} style={gridContainerStyle}>
                                    <Text style={{ fontSize: 'var(--mantine-font-size-md)', fontWeight: "bold" }} className="form-label">{tTranslate(displayLabel, tOpts)}: {column.required && <ImportantSpan>*</ImportantSpan>}</Text>
                                </Grid.Col>
                                : null
                            }
                            <Grid.Col span={{ base: 12, xs: isGridComponent ? 12 : 9 }} style={gridContainerStyle}>
                                <Box style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                    <Box style={{ flex: 1, minWidth: 0 }}>
                                        <Component isAdd={isAdd} model={model} fieldConfigs={fieldConfig} mode={mode} column={resolvedColumn} field={field} label={label} form={form} data={data} onChange={onChange} combos={combos} lookups={lookups} tTranslate={tTranslate} tOpts={tOpts} {...otherProps} />
                                    </Box>
                                    {externalIcon}
                                </Box>
                            </Grid.Col>
                        </Grid >
                    );
                })
            }
        </>
    );
};

const getFormConfig = function ({ columns, tabs = {}, id, searchParams, readOnly = false }) {
    const formElements = [], tabColumns = {};
    for (const tab in tabs) {
        tabColumns[tab] = [];
    }
    for (const column of columns) {
        const fieldType = column.type;
        if (column.label === null) { /* If the field should not be shown in form mode, specify label as null */
            continue;
        }
        const { field, label, tab } = column;
        const otherProps = {};
        if (column.options) {
            otherProps.options = column.options;
        }
        if (column.dependsOn) {
            otherProps.dependsOn = column.dependsOn;
        }
        const Component = fieldMappers[fieldType];
        if (!Component || (column.hideInAddGrid && id === '0')) {
            continue;
        }

        const target = tab && tabs[tab] ? tabColumns[tab] : formElements;
        target.push({ Component, field, label, column: { ...column, readOnly: readOnly || searchParams.has('showRelation') || column.readOnly }, otherProps });
    }
    const tabsData = [];
    for (const tabColumn in tabColumns) {
        tabsData.push({ key: tabColumn, title: tabs[tabColumn], items: tabColumns[tabColumn] });
    }
    return { formElements, tabColumns: tabsData };
};

const FormLayout = ({ model, form, data, combos, onChange, lookups, id: displayId, fieldConfigs, mode, handleSubmit, readOnly = false, canSubmit = !readOnly }) => {
    const isAdd = utils.emptyIdValues.includes(displayId);
    const { autoStep = false } = model.formConfig || {};
    const { formElements, tabColumns, showTabs, showGrouped } = React.useMemo(() => {
        const tabbedMode = model.formConfig?.showTabbed;
        const showTabs = tabbedMode === true;
        const showGrouped = tabbedMode === 'group' || (tabbedMode !== true && tabbedMode !== 'group' && model.formConfig?.showGrouped === true);
        const searchParams = new URLSearchParams(window.location.search);
        const tabs = showTabs || showGrouped ? model.tabs : {};
        const { formElements, tabColumns } = getFormConfig({ columns: model.columns, tabs, id: displayId, searchParams, readOnly });
        const hasTabColumns = tabColumns.length > 0;
        const showTabbedLayout = showTabs && hasTabColumns;
        const showGroupedLayout = !showTabbedLayout && showGrouped && hasTabColumns;
        return { formElements, tabColumns, showTabs: showTabbedLayout, showGrouped: showGroupedLayout };
    }, [model, displayId, readOnly]);
    // With autoStep, a grouped form taller than the screen is stepped, so the user moves between
    // sections instead of scrolling the whole thing. Off by default: grouped forms stay stacked.
    const estimatedHeight = Math.max(1, (formElements.length + tabColumns.reduce((rows, { items }) => rows + items.length, 0)) * rowHeight);
    const tallerThanScreen = useMediaQuery(`(max-height: ${estimatedHeight}px)`, undefined, { getInitialValueInEffect: false });
    const stepGroups = showGrouped && autoStep && tallerThanScreen && tabColumns.length >= minimumStepperSections;
    const renderSteps = showTabs || stepGroups;
    const renderGroups = showGrouped && !stepGroups;
    return (
        <div>
            <RenderColumns isAdd={isAdd} formElements={formElements} model={model} form={form} data={data} onChange={onChange} combos={combos} lookups={lookups} fieldConfigs={fieldConfigs} mode={mode} />
            <div style={{ marginTop: renderSteps ? sectionMarginTop : 0 }}>
                {renderSteps && <RenderSteps tabColumns={tabColumns} model={model} form={form} data={data} onChange={onChange} combos={combos} lookups={lookups} fieldConfigs={fieldConfigs} mode={mode} handleSubmit={handleSubmit} canSubmit={canSubmit} compact={stepGroups} />}
                {renderGroups && <RenderGroups isAdd={isAdd} tabColumns={tabColumns} model={model} form={form} data={data} onChange={onChange} combos={combos} lookups={lookups} fieldConfigs={fieldConfigs} mode={mode} />}
            </div>
        </div>
    );
};

export default FormLayout;
