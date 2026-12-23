import { Button, Text } from '@mantine/core';
import { IconPlus as AddIcon, IconMinus as RemoveIcon } from '@tabler/icons-react';
import GridPreferences from './GridPreference';
import ToolbarFilter from './ToolbarFilter';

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
    } = props;

    const addText = model.customAddText || (model.title ? `Add ${model.title}` : 'Add');

    // Get columns that should have toolbar filters
    const toolbarFilterColumns = gridColumns?.filter(col => col.toolbarFilter) || [];
    const lookupData = data?.lookups || {};
    const records = data?.records || [];

    return (
        <>
            {/* The record actions sit opposite the grid's own controls in one bar, so they take the
                same corner. Mantine's default radius is smaller than the one those controls use. */}
            <div
                data-grid-actions=""
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '5px 10px'
                }}
            >
                <div>
                    {model.gridSubTitle && <Text fw={500} component="h3" ta="center" ml={8}> {tTranslate(model.gridSubTitle, tOpts)}</Text>}
                    {currentPreference && model.showPreferenceInHeader && <Text className="preference-name-text" fw={500} component="h6" ta="center" ml={8} >{tTranslate('Applied Preference', tOpts)}: {currentPreference}</Text>}
                    {(isReadOnly || (!canAdd && !forAssignment)) && <Text fw={500} component="h3" ta="center" ml={8} > {!canAdd || isReadOnly ? "" : model.title}</Text>}
                    {!forAssignment && canAdd && !isReadOnly && <Button m={6} leftSection={!showAddIcon ? null : <AddIcon size={16} />} onClick={onAdd} size="sm" variant="filled" >{tTranslate(addText, tOpts)}</Button>}
                    {Boolean(props.headerActions) && props.headerActions}
                    {(selectionApi.length && records.length) ? (
                        <Button m={6}
                            onClick={selectAll}
                            size="sm"
                            variant="filled"
                        >
                            {rowSelectionModel.ids.size === records.length ? tTranslate("Deselect All", tOpts) : tTranslate("Select All", tOpts)}
                        </Button>) :
                        <></>
                    }
                    {available && <Button m={6} disabled={!canAdd || isReadOnly} leftSection={!showAddIcon ? null : <AddIcon size={16} />} onClick={onAssign} size="sm" variant="filled"  >{tTranslate("Assign", tOpts)}</Button>}
                    {assigned && <Button m={6} disabled={!canDelete || isReadOnly} leftSection={!showAddIcon ? null : <RemoveIcon size={16} />} onClick={onUnassign} size="sm" variant="filled"  >{tTranslate("Remove", tOpts)}</Button>}
                </div>
                <div data-grid-toolbar="" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                    {props.renderGridControls()}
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
                </div>
            </div >
            <div data-grid-toolbar="" style={{ display: 'flex', justifyContent: 'flex-start', padding: toolbarFilterColumns.length > 0 ? '0 10px 0 10px' : 0 }}>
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
            </div>
          </>  
    );
};

export default CustomToolbar;
