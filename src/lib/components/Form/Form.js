import { useFormik } from "formik";
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  getRecord,
  saveRecord,
  deleteRecord
} from "../Grid/crud-helper";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Divider from "@mui/material/Divider";
import Tooltip from "@mui/material/Tooltip";
import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";
import FormLayout from "./field-mapper";
import { useSnackbar } from "../SnackBar";
import { DialogComponent } from "../Dialog";
import { useStateContext, useRouter } from "../useRouter/StateProvider";
import { LIST_STATE_PARAM, currentSearchParams } from "../Grid/listState";
import PageTitle from "../PageTitle";
import utils from "../utils";
import { getModelPermissions, getRecordAccess } from "../permissions";
import Relations from "./relations";
import { useModelTranslation } from "../../hooks/useModelTranslation";
import { ERROR_CODES } from "../../errors";
import { ActiveStepContext } from "./context";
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

const Form = ({
  model,
  api,
  models,
  relationFilters = DEFAULT_RELATION_FILTERS,
  permissions = DEFAULT_PERMISSIONS,
  Layout = FormLayout,
  baseSaveData = DEFAULT_BASE_SAVE_DATA,
  sx,
  readOnly,
  beforeSubmit,
  deletePromptText,
  detailPanelId = null, // Grid Row Detail Panel Id
  onCancel,
  onSaveSuccess
}) => {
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
    if (typeof parsedData === consts.object && parsedData !== null) {
      baseSaveData = { ...baseSaveData, ...parsedData };
    }
  }
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState({});
  const [lookups, setLookups] = useState({});
  const [isDeleting, setIsDeleting] = useState(false);
  const snackbar = useSnackbar();
  const [activeStep, setActiveStep] = useState(0);
  const activeStepContextValue = useMemo(() => ({ activeStep, setActiveStep }), [activeStep, setActiveStep]);
  const [isDiscardDialogOpen, setIsDiscardDialogOpen] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const userData = stateData.userData || {};
  const fieldConfigs = typeof model.applyFieldConfig === consts.function
    ? model.applyFieldConfig({ data, lookups, userData })
    : defaultFieldConfigs;
  const gridApi = buildUrl(model.api);
  // Determine mode from URL pattern: "0-{id}" indicates copy mode
  const mode = idWithOptions.includes('-') && idWithOptions.split('-')[0] === '0' ? 'copy' : '';
  const modelPermissions = getModelPermissions({ userData, model, permissions });
  const isNew = utils.emptyIdValues.includes(id);
  const access = getRecordAccess({
    permissions: modelPermissions, record: data, isNew, mode,
    readOnly: Boolean(readOnly || model.readOnly || searchParams.has('showRelation'))
  });
  const { hideBreadcrumb = false, navigateBack, actions: actionsMode = 'grid' } = model;
  const showFormActions = actionsMode === 'form' || actionsMode === 'both';
  // A detail panel has no list route of its own and navigateBack false keeps the form
  // open by design, so neither can offer "Save & Close".
  const canClose = navigateBack !== false && !detailPanelId;
  // Carries the clicked button's intent into formik's submit handler, which takes no arguments.
  const closeAfterSave = useRef(false);

  const handleNavigation = useCallback(() => {
    let navigatePath;
    switch (typeof navigateBack) {
      case consts.function:
        navigatePath = navigateBack({ params, searchParams: currentSearchParams(), data });
        break;
      case consts.number:
      case consts.string:
        navigatePath = navigateBack;
        break;
      default: {
        navigatePath = pathname.substring(0, pathname.lastIndexOf("/"));
        // Carries the list's ?ls= snapshot id back so the grid restores its filters/sort/
        // page/grouping/selection instead of resetting - see Grid/listState.js.
        const listStateId = currentSearchParams().get(LIST_STATE_PARAM);
        if (listStateId) {
          navigatePath += `?${LIST_STATE_PARAM}=${encodeURIComponent(listStateId)}`;
        }
        break;
      }
    }
    navigate(navigatePath);
  }, [navigateBack, navigate, params, data, pathname]);

  // Moves the route from the add URL onto the saved record so its tabs and child grids,
  // which need a real id, open without leaving the form.
  const navigateToRecord = useCallback((recordId) => {
    const basePath = pathname.substring(0, pathname.lastIndexOf("/") + 1);
    const listStateId = currentSearchParams().get(LIST_STATE_PARAM);
    const listState = listStateId ? `?${LIST_STATE_PARAM}=${encodeURIComponent(listStateId)}` : "";
    navigate(`${basePath}${recordId}${listState}`);
  }, [pathname, navigate]);

  // Id of the record a save created. Models whose API answers differently override it
  // with getSavedRecordId(response).
  const savedRecordId = useCallback((response) => {
    if (typeof model.getSavedRecordId === consts.function) {
      return model.getSavedRecordId(response);
    }
    const record = response?.data || response?.record || response;
    if (!record || typeof record !== consts.object) return null;
    return record[model.idProperty] ?? record.Id ?? record.id ?? null;
  }, [model]);

  const initialValues = useMemo(() => isNew
    ? { ...model.initialValues, ...data, ...baseSaveData }
    // oxlint-disable-next-line react/exhaustive-deps -- id kept as a dep so a route change forces recompute even though isNew already derives from it
    : { ...baseSaveData, ...model.initialValues, ...data }, [model.initialValues, data, id, baseSaveData, isNew]);

  const formApi = api || gridApi;
  const idToLoad = useMemo(() => {
    if (detailPanelId) {
      return detailPanelId;
    }
    const options = idWithOptions.split("-");
    return options.length > 1 ? options[consts.loadIdIndex] : id;
  }, [detailPanelId, idWithOptions, id]);
  const loadRecord = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getRecord({
        api: formApi,
        model,
        id: idToLoad,
      });
      setActiveRecord(data);
    } catch (error) {
      errorOnLoad(error);
    } finally {
      setIsLoading(false);
    }
    // oxlint-disable-next-line react/exhaustive-deps -- errorOnLoad/setActiveRecord deliberately excluded: including them recreates loadRecord on every load (both depend transitively on `data`), retriggering the load effect and causing an infinite reload loop. idWithOptions is included on top of idToLoad so switching between edit and copy of the same record (idToLoad stays the same, only the "0-" prefix changes) still rebuilds the closure that isCopy is computed from.
  }, [formApi, model, idToLoad, idWithOptions]);
  
  useEffect(() => {
    loadRecord();
  }, [id, idToLoad, model, formApi, loadRecord]);

  const validationSchema = useMemo(
    () => model.getValidationSchema({ id, tTranslate, tOpts }),
    // oxlint-disable-next-line react/exhaustive-deps -- translate isn't read directly but its change must trigger recompute
    [id, model, translate, tOpts, tTranslate]
  );

  const formik = useFormik({
    enableReinitialize: true,
    initialValues,
    validationSchema: validationSchema,
    validateOnBlur: model?.validateOnBlur ?? false,
    onSubmit: async (values, { resetForm }) => {
      if (!access.canSave) return;
      Object.keys(values).forEach(key => {
        if (typeof values[key] === consts.string) {
          values[key] = values[key].trim();
        }
      });
      // Keep fields mounted while saving so their grids and lookups do not reload.
      return saveRecord({
        id,
        api: gridApi,
        values: values,
        model
      })
        .then((success) => {
          if (!success) return;
          if (model.reloadOnSave) {
            return window.location.reload();
          }
          if (typeof onSaveSuccess === consts.function) {
            onSaveSuccess();
          }
          const message = success.info ? success.info : `Record ${id === 0 ? "Added" : "Updated"} Successfully.`;
          snackbar.showMessage(tTranslate(message, tOpts));
          // Only "Save & Close" returns to the list; navigateBack false (or a detail panel)
          // keeps the form open for every save.
          if (closeAfterSave.current && canClose) {
            handleNavigation();
            return;
          }
          resetForm({ values });
          // Without pointing the add route at the saved id the record stays "new": its
          // tabs remain hidden and the next save would insert a second record.
          if (isNew && canClose) {
            const recordId = savedRecordId(success);
            if (recordId) navigateToRecord(recordId);
          }
        })
        .catch((err) => {
          snackbar.showErrorCode(
            ERROR_CODES.AN_ERROR_OCCURRED,
            tTranslate(err?.message, tOpts)
          );
          if (model.reloadOnSave) {
            resetForm();
          }
        });
    }
  });

  const handleDiscardChanges = useCallback(() => {
    setIsDiscardDialogOpen(false);
    if (typeof onCancel === consts.function) {
      onCancel();
    }
    // Reset only when the form stays open. Resetting before navigating pushes the
    // original values back into still-mounted fields, reloading their grids and
    // lookups for a form that is about to unmount.
    if (navigateBack !== false) {
      handleNavigation();
    } else {
      formik.resetForm();
    }
  }, [formik, onCancel, navigateBack, handleNavigation]);

  const errorOnLoad = useCallback((error) => {
    setIsLoading(false);
    snackbar.showErrorCode(ERROR_CODES.LOAD_FAILED, tTranslate(error?.message, tOpts));
    handleNavigation();
  }, [snackbar, handleNavigation, tTranslate, tOpts]);

  const setActiveRecord = function ({ id, record, lookups }) {
    const isCopy = idWithOptions.indexOf("-") > -1;
    const isNew = !id || id === "0";
    const pageTitle = isNew ? consts.create : isCopy ? consts.copy : consts.edit;
    const linkColumn = isNew ? "" : record[model.linkColumn];
    const breadcrumbs = [{ text: model.breadCrumbs }, { text: pageTitle }];
    if (isCopy) {
      record[model.linkColumn] = "";
    }
    model.columns.forEach((item) => {
      if (item.skipCopy && isCopy) {
        record[item.field] = "";
      }
    });
    setData(record);
    setLookups(lookups);
    setIsLoading(false);
    if (linkColumn !== "") {
      breadcrumbs.push({ text: linkColumn });
    }
    setPageTitle({
      showBreadcrumbs: true,
      breadcrumbs: breadcrumbs
    });
  };
  const handleFormCancel = useCallback((event) => {
    if (formik.dirty && access.canSave) {
      setIsDiscardDialogOpen(true);
    } else {
      if (typeof onCancel === consts.function) {
        onCancel();
      }
      if (navigateBack !== false) handleNavigation();
    }
    event.preventDefault();
  }, [formik.dirty, access.canSave, onCancel, navigateBack, handleNavigation]);
  const handleDelete = useCallback(async () => {
    if (!access.canDelete) return;
    try {
      setIsDeleting(true);
      const response = await deleteRecord({
        id,
        api: api || model.api,
        model
      });
      if (response === true) {
        snackbar.showMessage(tTranslate("Record Deleted Successfully.", tOpts));
        if (navigateBack !== false) handleNavigation();
      }
    } catch (error) {
      snackbar.showErrorCode(ERROR_CODES.DELETE_FAILED, tTranslate(error?.message, tOpts));
    } finally {
      setIsDeleting(false);
    }
  }, [access.canDelete, id, api, model, snackbar, navigateBack, handleNavigation, tTranslate, tOpts]);
  const handleCopy = useCallback(() => {
    if (!access.canCopy) return;
    const basePath = pathname.substring(0, pathname.lastIndexOf("/") + 1);
    navigate(`${basePath}0-${id}`);
  }, [access.canCopy, pathname, id, navigate]);
  const clearError = () => {
    setErrorMessage(null)
    setIsDeleting(false);
  };
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: value });
  }, [data]);

  const handleSubmit = useCallback(async (e, { close = false } = {}) => {
    if (e) e.preventDefault();
    if (!access.canSave) return;
    closeAfterSave.current = close;
    formik.setSubmitting(true);
    try {
      if (typeof beforeSubmit === consts.function) {
        await beforeSubmit({ formik , model });
      }
      const errors = await formik.validateForm();
      if (Object.keys(errors).length > 0) {
        formik.setTouched(Object.keys(errors).reduce((acc, key) => {
          acc[key] = true;
          return acc;
        }, {}), false);
      } else {
        await formik.submitForm();
      }
      const fieldName = model.columns.find((col) => errors[col.field])?.field || Object.keys(errors)[0];
      const errorMessage = errors[fieldName];
      if (errorMessage) {
        snackbar.showError(errorMessage, null, "error");
      }
      const fieldConfig = model.columns.find(
        (column) => column.field === fieldName
      ) || {};
      if (fieldConfig.tab) {
        setActiveStep(Object.keys(model.tabs).indexOf(fieldConfig.tab));
      }
    } finally {
      formik.setSubmitting(false);
    }
  }, [access.canSave, beforeSubmit, formik, model, snackbar, setActiveStep]);

  const breadcrumbs = [
    { text: tTranslate(formTitle, tOpts) },
    { text: id === "0" ? tTranslate("New", tOpts) : tTranslate("Update", tOpts) }
  ];
  const showRelations = Number(id) !== 0 && Boolean(relations.length);
  const deleteRecordName = model.linkColumn ? data[model.linkColumn] : undefined;
  const { showPageTitle = true } = model;
  // Sticky by default so the actions stay reachable on a long form; stickyActionsTop is the
  // offset a consuming app needs when its own header is fixed over the page.
  const { stickyActions = true, stickyActionsTop = 0 } = model.formConfig || {};
  const actionsSx = stickyActions
    ? {
      position: "sticky",
      top: stickyActionsTop,
      zIndex: 2,
      bgcolor: "background.paper",
      py: 1,
      mb: 1,
      borderBottom: "1px solid",
      borderColor: "divider"
    }
    : { mb: 1 };
  const showCopyButton = showFormActions && access.canCopy;
  const showDeleteButton = showFormActions && access.canDelete;
  const hasFormHeaderActions = showCopyButton || showDeleteButton;
  return (
    <>
      {showPageTitle && (
        <PageTitle
          navigate={navigate}
          title={formTitle}
          showBreadcrumbs={!hideBreadcrumb}
          breadcrumbs={breadcrumbs}
          model={model}
          enableBackButton={navigateBack !== undefined}
        />
      )}
      <ActiveStepContext.Provider value={activeStepContextValue}>
        <Paper sx={{ padding: 2, ...sx }}>
          {isLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
          <form onSubmit={handleSubmit} noValidate inert={formik.isSubmitting} aria-busy={formik.isSubmitting}>
            <Stack
              direction="row"
              spacing={2}
              justifyContent="flex-end"
              alignItems="center"
              sx={actionsSx}
            >
              {showCopyButton && (
                <Button
                  variant="contained"
                  color="primary"
                  disabled={formik.isSubmitting}
                  onClick={handleCopy}
                >{tTranslate("Copy", tOpts)}</Button>
              )}
              {showDeleteButton && (
                <Button
                  variant="contained"
                  color="error"
                  disabled={formik.isSubmitting}
                  sx={{ bgcolor: 'error.dark', '&:hover': { bgcolor: 'error.dark' } }}
                  onClick={() => setIsDeleting(true)}
                >{tTranslate("Delete", tOpts)}</Button>
              )}
              {showFormActions && hasFormHeaderActions && (
                <Divider orientation="vertical" flexItem />
              )}
              {access.canSave && (
                <Button
                  // One green, two endings: Save & Close carries the fill, so Save is the
                  // lower-emphasis outline - unless it is the only save button on the form.
                  variant={canClose ? "outlined" : "contained"}
                  type="submit"
                  color="success"
                  disabled={formik.isSubmitting}
                  loading={formik.isSubmitting}
                >{tTranslate("Save", tOpts)}</Button>
              )}
              {access.canSave && canClose && (
                <Button
                  variant="contained"
                  type="button"
                  color="success"
                  disabled={formik.isSubmitting}
                  loading={formik.isSubmitting}
                  onClick={(event) => handleSubmit(event, { close: true })}
                >{tTranslate("Save & Close", tOpts)}</Button>
              )}
              <Button
                variant="contained"
                type="button"
                color="error"
                disabled={formik.isSubmitting}
                onClick={handleFormCancel}
              >{tTranslate("Cancel", tOpts)}</Button>
            </Stack>
            <Layout
              model={model}
              formik={formik}
              data={data}
              fieldConfigs={fieldConfigs}
              onChange={handleChange}
              lookups={lookups}
              id={id}
              handleSubmit={handleSubmit}
              mode={mode}
              readOnly={access.fieldsReadOnly || formik.isSubmitting}
              canSubmit={access.canSave && !formik.isSubmitting}
            />
          </form>
          )}
          {errorMessage && (
            <DialogComponent
              open={!!errorMessage}
              onConfirm={clearError}
              onCancel={clearError}
              title="Info"
              hideCancelButton={true}
            >
              {" "}
              {errorMessage}
            </DialogComponent>
          )}
          <DialogComponent
            open={isDiscardDialogOpen}
            onConfirm={handleDiscardChanges}
            onCancel={() => setIsDiscardDialogOpen(false)}
            title={tTranslate("Changes not saved", tOpts)}
            okText={tTranslate("Discard", tOpts)}
            cancelText={tTranslate("Continue", tOpts)}
          >
            {tTranslate("Would you like to continue to edit or discard changes?", tOpts)}
          </DialogComponent>
          <DialogComponent
            open={isDeleting}
            onConfirm={handleDelete}
            onCancel={() => {
              setIsDeleting(false);
              setDeleteError(null);
            }}
            title={deleteError ? tTranslate("Error Deleting Record", tOpts) : tTranslate("Confirm Delete", tOpts)}
          >{deletePromptText ? deletePromptText : (
            <>
              {tTranslate("Are you sure you want to delete", tOpts)}{" "}
              {deleteRecordName && (
                <Tooltip title={deleteRecordName} arrow>
                  <span>{String(deleteRecordName).length > 30 ? `${String(deleteRecordName).slice(0, 30)}...` : deleteRecordName}</span>
                </Tooltip>
              )}
              ?
            </>
          )}</DialogComponent>
          {showRelations ? (
            <Relations
              readOnly={access.relationsReadOnly}
              models={models}
              relationFilters={relationFilters}
              relations={relations}
              parent={model.name || model.title || ""}
              tTranslate={tTranslate}
              tOpts={tOpts}
            />
          ) : null}
        </Paper>
      </ActiveStepContext.Provider>
    </>
  );
};
export default Form;
