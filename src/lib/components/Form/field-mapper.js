import * as React from 'react';
import { use } from 'react';
import Box from '@mui/material/Box';
import BooleanField from './fields/boolean';
import StringField from './fields/string';
import NumberField from './fields/number';
import DateField from './fields/date';
import DateTimeField from './fields/dateTime';
import TimeField from './fields/time';
import SelectField from './fields/select';
import GridTransfer from './fields/grid-transfer';
import Grid from '@mui/material/Grid';
import RadioField from './fields/radio';
import AutocompleteField from './fields/autocomplete';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Button from '@mui/material/Button';
import useMediaQuery from '@mui/material/useMediaQuery';
import DaySelection from './fields/dayRadio';
import { Typography } from '@mui/material';
import { ActiveStepContext } from './context';
import styled from '@emotion/styled';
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

const ImportantSpan = styled('span')({
  color: 'red !important',
});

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
            if (canSubmit) handleSubmit();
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
            <Stepper
                activeStep={activeStep}
                alternativeLabel={compact}
                sx={compact ? { marginBottom: '20px', overflowX: 'auto', pb: 1 } : { marginBottom: '20px' }}
            >
                {tabColumns.map(({ title, key }, index) => {
                    return (
                        <Step key={key} completed={isStepSkipped(index)}>
                            <StepLabel>
                                <Typography sx={{ fontSize: compact ? stepLabelFontSize.compact : stepLabelFontSize.default }}>{tTranslate(title, tOpts)}</Typography>
                            </StepLabel>
                        </Step>
                    );
                })}
            </Stepper>
            <React.Fragment>
                <RenderColumns formElements={currentStep.items} model={model} form={form} data={data} onChange={onChange} combos={combos} lookups={lookups} fieldConfigs={fieldConfigs} mode={mode} />
                <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2, mr: 2 }}>
                    {activeStep !== 0 ? <Button color="inherit" disabled={form.isValidating} onClick={handleBack} variant="contained" sx={{ mr: 2 }}>{tTranslate('Back', tOpts)}</Button> : null}
                    <Button onClick={handleNext} variant="contained" disabled={form.isValidating || (isLastStep() && !canSubmit)}>{isLastStep() ? tTranslate('Finish', tOpts) : tTranslate('Next', tOpts)}</Button>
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
                    sx={{
                        position: 'relative',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 2,
                        px: 3,
                        pt: 3,
                        pb: 2,
                        mt: index === 0 ? 0 : sectionMarginTop,
                    }}
                >
                    <Typography
                        component="h3"
                        variant="h6"
                        sx={{
                            position: 'absolute',
                            top: '-0.75em',
                            left: 16,
                            fontSize: '18px',
                            fontWeight: 'bold',
                            lineHeight: 1.5,
                            bgcolor: 'background.paper',
                            px: '6px',
                        }}
                    >
                        {tTranslate(title, tOpts)}
                    </Typography>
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
                        disabled: typeof column.disabled === 'function' ? column.disabled(form) : column.disabled,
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
                        <Grid container spacing={2} key={key} sx={{ marginTop: "1rem", marginBottom: "1rem" }} alignItems={isGridComponent ? "flex-start" : "center"}>
                            {column?.showLabel !== false ?
                                <Grid size={{ xs: 12, sm: 3 }} sx={gridContainerStyle}>
                                    <Typography sx={{ fontSize: "16px", fontWeight: "bold" }} className="form-label">{tTranslate(displayLabel, tOpts)}: {column.required && <ImportantSpan>*</ImportantSpan>}</Typography>
                                </Grid>
                                : null
                            }
                            <Grid size={{ xs: 12, sm: isGridComponent ? 12 : 9 }} sx={gridContainerStyle}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <Component isAdd={isAdd} model={model} fieldConfigs={fieldConfig} mode={mode} column={resolvedColumn} field={field} label={label} form={form} data={data} onChange={onChange} combos={combos} lookups={lookups} tTranslate={tTranslate} tOpts={tOpts} {...otherProps} />
                                    </Box>
                                    {externalIcon}
                                </Box>
                            </Grid>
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
    const tallerThanScreen = useMediaQuery(`(max-height: ${estimatedHeight}px)`, { noSsr: true });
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
