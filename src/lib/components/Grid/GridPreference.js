import { StandaloneGrid } from './TanStackGrid';
import { useMemo, useRef, useState } from 'react';
import { Button, Checkbox, Group, Stack, Textarea, TextInput } from '@mantine/core';
import { IconX, IconTrash, IconEdit, IconDeviceFloppy, IconSettings, IconRefresh, IconPlus } from '@tabler/icons-react';
import ActionMenu from '../ActionMenu';
import AppModal from '../AppModal';
import { useModelForm } from '../../hooks/useModelForm';
import { z } from 'zod';
import { useSnackbar } from '../SnackBar';
import request, { DATA_PARSERS } from './httpRequest';
import { parsePreferenceState } from './useGridPreferences';
import { useStateContext } from '../useRouter/StateProvider';
import { DialogComponent } from '../Dialog';

const actionTypes = {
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
    prefName: '',
    prefDesc: '',
    isDefault: false
};

const paginationModel = { pageSize: 50, page: 0 };

const pageSizeOptions = [5, 10, 20, 50, 100];

const GridPreferences = ({ renderer: Renderer = StandaloneGrid, gridRef, preferenceKey, preferences, reloadPreferences, onPreferenceChange, onResetToDefault, currentPreference, hasRestoredListState, t, tOpts }) => {
    const { getApiEndpoint } = useStateContext();
    const preferenceApi = getApiEndpoint("GridPreferenceManager");
    const apiRef = useRef(null);
    const snackbar = useSnackbar();
    const [dialogState, setDialogState] = useState(DIALOG_TYPES.NONE);
    const [openPreferenceExistsModal, setOpenPreferenceExistsModal] = useState(false);
    const [openConfirmDeleteDialog, setOpenConfirmDeleteDialog] = useState({});

    const gridColumns = useMemo(() => [
        { field: "prefName", type: 'string', width: 300, headerName: t("Preference Name", tOpts), sortable: false, filterable: false },
        { field: "prefDesc", type: 'string', width: 300, headerName: t("Preference Description", tOpts), sortable: false, filterable: false },
        { field: "isDefault", type: "boolean", width: 100, headerName: t("Default", tOpts), sortable: false, filterable: false },
        { field: 'editAction', type: 'actions', headerName: '', width: 20, getActions: () => [{ key: 1, icon: <IconEdit size={16} />, 'data-action': actionTypes.Edit, label: t("Edit", tOpts) }] },
        { field: 'deleteAction', type: 'actions', headerName: '', width: 20, getActions: () => [{ key: 2, icon: <IconTrash size={16} />, 'data-action': actionTypes.Delete, label: t("Delete", tOpts) }] }
    ], [t, tOpts]);

    const validationSchema = useMemo(() =>
        z.object({
            prefName: z.string().trim().min(1, t('Preference Name is Required', tOpts)).max(20, t('Maximum Length is ', tOpts) + '20'),
            prefDesc: z.string().max(100, t('Maximum Length is ', tOpts) + '100').nullish()
        }), [t, tOpts]);

    const handleDialogClose = () => {
        setDialogState(DIALOG_TYPES.NONE);
    };

    const resetToDefault = () => {
        onResetToDefault();
    };

    const applyPreference = (preference) => {
        if (!preference?.prefValue) {
            snackbar.showMessage(t('Failed to load preference.', tOpts));
            return false;
        }

        try {
            onPreferenceChange(preference.prefName, parsePreferenceState(preference.prefValue));
        } catch {
            snackbar.showMessage(t('Failed to parse preference data.', tOpts));
            return false;
        }

        return true;
    };

    const savePreference = async (values) => {
        const prefName = values.prefName.trim();
        const caseInsensitivePrefName = prefName.toLocaleLowerCase();

        if (preferences.find(ele => ele.prefName.toLocaleLowerCase() === caseInsensitivePrefName && ele.prefId !== values.prefId)) {
            setOpenPreferenceExistsModal(true);
            return;
        }

        const response = await request({ 
            url: preferenceApi, 
            params: {
                action: 'save',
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
            if (dialogState === DIALOG_TYPES.EDIT && preferences.find(pref => pref.prefId === values.prefId)?.prefName === currentPreference) {
                onPreferenceChange(prefName);
            }
            await reloadPreferences();
            return;
        }

        snackbar.showMessage(t('Error saving preference: ', tOpts) + (response?.message || t('Unknown error', tOpts)));
    };

    const deletePreference = async () => {
        const response = await request({ 
            url: preferenceApi, 
            params: {
                action: 'delete',
                id: preferenceKey,
                prefIdArray: openConfirmDeleteDialog.prefId
            },
            dataParser: DATA_PARSERS.json 
        });

        if (response === true || response?.success === true) {
            snackbar.showMessage(t('Preference deleted successfully.', tOpts));
            if (openConfirmDeleteDialog.preferenceName === currentPreference) onPreferenceChange(null);
            await reloadPreferences();
            setOpenConfirmDeleteDialog({});
            return;
        }

        snackbar.showMessage(t('Error deleting preference: ', tOpts) + (response?.message || t('Unknown error', tOpts)));
    };

    const onCellClick = (cellParams) => {
        const action = cellParams.field === 'editAction' ? actionTypes.Edit : cellParams.field === 'deleteAction' ? actionTypes.Delete : null;
        if (cellParams.id === 0 && action) {
            snackbar.showMessage(t(`Default preference cannot be ${action === actionTypes.Edit ? 'edited' : 'deleted'}`, tOpts));
            return;
        }
        if (action === actionTypes.Edit) {
            setDialogState(DIALOG_TYPES.EDIT);
            form.resetForm({ values: { ...initialValues, ...cellParams.row } });
        }
        if (action === actionTypes.Delete) {
            setOpenConfirmDeleteDialog({
                prefId: cellParams.row.prefId,
                preferenceName: cellParams.row.prefName
            });
        }
    };

    const openDialog = (type) => {
        setDialogState(type);
        if (type === DIALOG_TYPES.ADD) {
            form.resetForm({ values: initialValues });
        }
    };

    const form = useModelForm({
        initialValues,
        validationSchema,
        onSubmit: savePreference,
        validateOnBlur: true
    });

    // Memoize locale text used by the DataGrid to avoid recreating the object on every render
    const localeText = useMemo(() => ({
        noRowsLabel: t("No rows", tOpts),
        columnMenuManageColumns: t('Manage columns', tOpts),
        columnMenuHideColumn: t('Hide column', tOpts),
        pinToLeft: t('Pin to left', tOpts),
        pinToRight: t('Pin to right', tOpts),
        columnMenuLabel: t('Menu', tOpts),
        filterPanelRemoveAll: t('Remove all', tOpts),
        columnsPanelTextFieldLabel: t('Find column', tOpts),
        columnsPanelTextFieldPlaceholder: t('Column title', tOpts),
        columnsPanelShowAllButton: t('Show all', tOpts),
        columnsPanelHideAllButton: t('Hide all', tOpts),
        booleanCellTrueLabel: t('Yes', tOpts),
        toolbarColumnsLabel: t('Select columns', tOpts),
        toolbarExportLabel: t('Export', tOpts),
        booleanCellFalseLabel: t('No', tOpts),
        paginationRowsPerPage: t('Rows per page', tOpts),
        paginationDisplayedRows: ({ from, to, count }) => `${from}–${to} ${t('of', tOpts)} ${count}`,
        toolbarQuickFilterLabel: t('Search', tOpts),
        columnsManagementSearchTitle: t('Search', tOpts),
        columnsManagementNoColumns: t('No columns', tOpts)
    }), [t, tOpts]);

    const isManageDialog = dialogState === DIALOG_TYPES.MANAGE;
    const isFormDialog = dialogState === DIALOG_TYPES.ADD || dialogState === DIALOG_TYPES.EDIT;
    // There is nothing to reset on a plain first load - the grid is already showing model defaults - so the entry only appears once a preference is applied or a restored snapshot is in effect.
    const canResetToDefault = !!currentPreference || hasRestoredListState;

    const options = [
        { key: 'add', icon: <IconPlus size={16} />, label: t('Add Preference', tOpts), onClick: () => openDialog(DIALOG_TYPES.ADD) },
        { key: 'manage', icon: <IconSettings size={16} />, label: t('Manage Preferences', tOpts), onClick: () => openDialog(DIALOG_TYPES.MANAGE) },
        canResetToDefault && { key: 'reset', icon: <IconRefresh size={16} />, label: t('Reset to Default', tOpts), onClick: resetToDefault },
        ...(preferences ?? []).map(item => ({
            key: 'pref-' + item.prefId,
            label: <span title={t(item.prefDesc, tOpts)} style={{ fontWeight: currentPreference === item.prefName ? 700 : 400 }}>{item.prefName}</span>,
            onClick: () => applyPreference(item)
        }))
    ];

    return (
        <>
            <ActionMenu options={options} trigger={
                <Button disabled={preferences === null} title={t('Preference', tOpts)} variant="subtle" size="xs"
                    leftSection={<IconSettings size={16} />}>
                    {t('Preferences', tOpts)} {currentPreference && '(' + currentPreference + ')'}
                </Button>
            } />
            <AppModal open={dialogState !== DIALOG_TYPES.NONE} onClose={handleDialogClose} withCloseButton={false}
                title={dialogState + ' ' + t(isManageDialog ? 'Preferences' : 'Preference', tOpts)} size={isManageDialog ? 900 : 600}>
                {isFormDialog && <form onSubmit={form.handleSubmit}>
                    <Stack>
                        <TextInput name="prefName" label={t('Preference Name', tOpts)} withAsterisk data-autofocus
                            value={form.values.prefName} onChange={form.handleChange} error={form.errors.prefName} />
                        <Textarea name="prefDesc" label={t('Preference Description', tOpts)} rows={2}
                            value={form.values.prefDesc ?? ''} onChange={form.handleChange} error={form.errors.prefDesc} />
                        <Checkbox name="isDefault" checked={form.values.isDefault} label={t('Default', tOpts)} onChange={form.handleChange} />
                        <Group justify="end">
                            <Button type="submit" leftSection={<IconDeviceFloppy size={16} />}>{t('Save', tOpts)}</Button>
                            <Button variant="default" onClick={handleDialogClose}>{t('Cancel', tOpts)}</Button>
                        </Group>
                    </Stack>
                </form>}
                {isManageDialog && <>
                    <Renderer onCellClick={onCellClick} columns={gridColumns} rows={preferences} getRowId={row => row.prefId}
                        pageSizeOptions={pageSizeOptions} pagination apiRef={apiRef} disableRowSelectionOnClick
                        initialState={{ pagination: { paginationModel } }} localeText={localeText} />
                    <Group justify="end" mt="md">
                        <Button variant="default" leftSection={<IconX size={16} />} onClick={handleDialogClose}>{t('Close', tOpts)}</Button>
                    </Group>
                </>}
            </AppModal>
            <DialogComponent
                open={openPreferenceExistsModal}
                onConfirm={() => setOpenPreferenceExistsModal(false)}
                title=""
                okText={t('Ok', tOpts)}
                cancelText=""
            >
                "{form.values.prefName.trim()}": {t('name already in use, please use another name.', tOpts)}
            </DialogComponent>
            <DialogComponent
                open={!!openConfirmDeleteDialog.preferenceName}
                onConfirm={deletePreference}
                onCancel={() => setOpenConfirmDeleteDialog({})}
                title={t('Confirm delete', tOpts)}
                yesNo={true}
            >
                {t('Are you sure you wish to delete', tOpts)} "{openConfirmDeleteDialog.preferenceName}"?
            </DialogComponent>
        </>
    );
};

export default GridPreferences;
