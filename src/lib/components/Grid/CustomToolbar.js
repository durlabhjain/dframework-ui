import Button from '@mui/material/Button';
import {
    Toolbar,
    ColumnsPanelTrigger,
    FilterPanelTrigger
} from '@mui/x-data-grid-premium';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import Typography from '@mui/material/Typography';
import { Badge, Box } from "@mui/material";
import FilterListOffIcon from '@mui/icons-material/FilterListOff';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';
import FilterListIcon from '@mui/icons-material/FilterList';
import { styled } from '@mui/material/styles';
import GridPreferences from './GridPreference';
import ToolbarFilter from './ToolbarFilter';
import { CustomExportButton } from './helper';

const ButtonWithMargin = styled(Button)({
    margin: '6px'
});

const GridToolBar = styled(Toolbar)({
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
    flexWrap: 'nowrap',
    whiteSpace: 'nowrap',
    minHeight: 'auto',
    borderBottom: 'none'
});

const hasNonEmptyValue = (value) =>
    value !== null &&
    value !== undefined &&
    value !== '' &&
    !(Array.isArray(value) && value.length === 0);

const filterValidItems = (items = []) =>
    items.filter((item) =>
        ['isEmpty', 'isNotEmpty'].includes(item.operator) || hasNonEmptyValue(item.value)
    );

const CustomToolbar = function (props) {
    const {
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
        tTranslate,
        tOpts,
        filterModel,
        setFilterModel,
        onPreferenceChange,
        onResetToDefault,
        toolbarItems,
        gridColumns,
        customExportOptions,
        isStaticDataMode
    } = props;

    const ToolbarContainer = props.renderGridControls ? Box : GridToolBar;
    const addText = model.customAddText || (model.title ? `Add ${model.title}` : 'Add');

    const activeFilterCount = filterValidItems(filterModel?.items || []).length || 0;
    // Get columns that should have toolbar filters
    const toolbarFilterColumns = gridColumns?.filter(col => col.toolbarFilter) || [];
    const lookupData = data?.lookups || {};
    const records = data?.records || [];

    return (
        <>
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '5px 10px'
                }}
            >
                <div>
                    {model.gridSubTitle && <Typography variant="h6" component="h3" textAlign="center" sx={{ ml: 1 }}> {tTranslate(model.gridSubTitle, tOpts)}</Typography>}
                    {currentPreference && model.showPreferenceInHeader && <Typography className="preference-name-text" variant="h6" component="h6" textAlign="center" sx={{ ml: 1 }} >{tTranslate('Applied Preference', tOpts)}: {currentPreference}</Typography>}
                    {(isReadOnly || (!canAdd && !forAssignment)) && <Typography variant="h6" component="h3" textAlign="center" sx={{ ml: 1 }} > {!canAdd || isReadOnly ? "" : model.title}</Typography>}
                    {!forAssignment && canAdd && !isReadOnly && <ButtonWithMargin startIcon={!showAddIcon ? null : <AddIcon />} onClick={onAdd} size="medium" variant="contained" >{tTranslate(addText, tOpts)}</ButtonWithMargin>}
                    {Boolean(props.headerActions) && props.headerActions}
                    {(selectionApi.length && records.length) ? (
                        <ButtonWithMargin
                            onClick={selectAll}
                            size="medium"
                            variant="contained"
                        >
                            {rowSelectionModel.ids.size === records.length ? tTranslate("Deselect All", tOpts) : tTranslate("Select All", tOpts)}
                        </ButtonWithMargin>) :
                        <></>
                    }
                    {available && <ButtonWithMargin disabled={!canAdd || isReadOnly} startIcon={!showAddIcon ? null : <AddIcon />} onClick={onAssign} size="medium" variant="contained"  >{tTranslate("Assign", tOpts)}</ButtonWithMargin>}
                    {assigned && <ButtonWithMargin disabled={!canDelete || isReadOnly} startIcon={!showAddIcon ? null : <RemoveIcon />} onClick={onUnassign} size="medium" variant="contained"  >{tTranslate("Remove", tOpts)}</ButtonWithMargin>}
                </div>
                <ToolbarContainer sx={props.renderGridControls ? { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 } : undefined}>
                    {props.renderGridControls ? props.renderGridControls() : <>
                        {effectivePermissions.showColumnsOrder && (
                            <ColumnsPanelTrigger
                                render={(triggerProps) => (
                                    <Button
                                        {...triggerProps}
                                        startIcon={<ViewColumnIcon />}
                                        size="small"
                                        variant="text"
                                    >
                                        {tTranslate("COLUMNS", tOpts)}
                                    </Button>
                                )}
                            />
                        )}
                        {effectivePermissions.filter && (<>
                            <FilterPanelTrigger
                                render={(triggerProps) => (
                                    <Button
                                        {...triggerProps}
                                        startIcon={
                                            <Badge badgeContent={activeFilterCount} color="primary">
                                                <FilterListIcon />
                                            </Badge>
                                        }
                                        size="small"
                                        variant="text"
                                    >
                                        {tTranslate("FILTERS", tOpts)}
                                    </Button>
                                )}
                            />
                            <Button startIcon={<FilterListOffIcon />} onClick={clearFilters} size="small">{tTranslate("CLEAR FILTER", tOpts)}</Button>
                        </>)}

                        {effectivePermissions.export && (
                            <CustomExportButton handleExport={handleExport} showPivotExportBtn={model.pivotApi} exportFormats={model.exportFormats || {}} customExportOptions={customExportOptions} tTranslate={tTranslate} tOpts={tOpts} isStaticDataMode={isStaticDataMode} />
                        )}
                    </>}
                    {toolbarItems}
                    {preferenceKey &&
                        <GridPreferences
                            key={preferenceKey}
                            renderer={props.preferenceRenderer}
                            gridRef={apiRef}
                            preferenceKey={preferenceKey}
                            onPreferenceChange={onPreferenceChange}
                            onResetToDefault={onResetToDefault}
                            currentPreference={currentPreference}
                            hasRestoredListState={hasRestoredListState}
                            preferences={preferences}
                            reloadPreferences={reloadPreferences}
                            t={tTranslate}
                            tOpts={tOpts}
                        />
                    }
                </ToolbarContainer>
            </div >
            <Box sx={{ display: 'flex', justifyContent: 'flex-start', padding: toolbarFilterColumns.length > 0 ? '0 10px 0 10px' : 0 }}>
                {toolbarFilterColumns.length > 0 && (
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        {toolbarFilterColumns.map((column) => (
                            <ToolbarFilter
                                key={column.field}
                                column={column}
                                filterModel={filterModel}
                                setFilterModel={setFilterModel}
                                lookupData={lookupData}
                                tTranslate={tTranslate}
                                tOpts={tOpts}
                            />
                        ))}
                    </div>
                )}
            </Box>
          </>  
    );
};

export default CustomToolbar;
