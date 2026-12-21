import {
    DataGridPremium,
    GRID_CHECKBOX_SELECTION_COL_DEF,
    GridActionsCellItem,
    useGridApiRef,
    useGridApiContext,
    useGridSelector,
    gridRowSelectionStateSelector,
    getGridNumericOperators,
    getGridSingleSelectOperators,
    getGridStringOperators,
    getGridBooleanOperators,
    GridFilterInputMultipleValue
} from '@mui/x-data-grid-premium';
import DeleteIcon from '@mui/icons-material/Delete';
import CopyIcon from '@mui/icons-material/FileCopy';
import ArticleIcon from '@mui/icons-material/Article';
import EditIcon from '@mui/icons-material/Edit';
import { createContext, useContext, useMemo, useEffect, memo, useRef, useState, useCallback, useLayoutEffect } from 'react';
import { useSnackbar } from '../SnackBar/index';
import { DialogComponent } from '../Dialog/index';
import { getList, getRecord, deleteRecord, saveRecord } from './crud-helper';
import { LIST_STATE_PARAM, currentSearchParams, generateId, readListState, writeListState, clearListState, stripListStateFromUrl } from './listState';
import { Footer } from './footer';
import template from './template';
import { Tooltip, Box } from "@mui/material";
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import PageTitle from '../PageTitle';
import { useStateContext, useRouter } from '../useRouter/StateProvider';
import LocalizedDatePicker from './LocalizedDatePicker';
import { withIntegerFilterValues } from './integerFilterValue';
import CustomToolbar from './CustomToolbar';
import SplitResizer, { SPLIT_RESIZER_HEIGHT } from './SplitResizer';
import useGridPreferences, { parsePreferenceState } from './useGridPreferences';
import utils from '../utils';
import { getModelPermissions, getRecordAccess } from '../permissions';
import HistoryIcon from '@mui/icons-material/History';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import Checkbox from '@mui/material/Checkbox';
import { useModelTranslation } from '../../hooks/useModelTranslation';
import { convertDefaultSort, areEqual, getDefaultOperator, clampSplitHeight } from './helper';
import { styled } from '@mui/material/styles';
import { ERROR_CODES, SERVER_LIMIT_CODES, resolveLimitMessage } from '../../errors';
import RemoteSelectField from '../Form/fields/remoteSelectField.js';
import { useChangedDeps } from '../../hooks/useChangedDeps';
import useExtraParams from './useExtraParams';
import { ServerGroupingCell } from './serverGrouping';

// MUI's fixed field id for the auto-generated treeData grouping column - not part of x-data-grid-premium's public named exports.
const TREE_DATA_GROUPING_FIELD = '__tree_data_group__';
const defaultPageSize = 50;
const sortRegex = /(\w+)( ASC| DESC)?/i;
const recordCounts = 60_000;
const exportPage = 0;
const exportPageSize = 1_000_000;
const actionTypes = {
    Copy: "Copy",
    Edit: "Edit",
    Delete: "Delete",
    History: "History",
    Download: "Download"
};
const iconMapper = {
    'article': <ArticleIcon />,
    'edit': <EditIcon />,
    'copy': <CopyIcon />,
    'delete': <DeleteIcon />,
    'history': <HistoryIcon />,
    'download': <FileDownloadIcon />,
};

const constants = {
    gridFilterModel: { items: [], logicOperator: 'and', quickFilterValues: Array(0), quickFilterLogicOperator: 'and' },
    permissions: { edit: true, add: true, export: true, delete: true, showColumnsOrder: true, filter: true },
    client: 'client',
    server: 'server',
    object: 'object',
    startDate: 'startDate',
    endDate: 'endDate',
    oneToMany: 'oneToMany',
    lookup: 'lookup',
    Number: 'number',
    string: 'string',
    boolean: 'boolean',
    right: 'right',
    left: 'left',
    dateTime: 'dateTime',
    actions: 'actions',
    function: 'function',
    pageSizeOptions: [5, 10, 20, 50, 100],
    defaultActionWidth: 50
};
// Operators that do not require a value
const NO_VALUE_OPERATORS = ['isEmpty', 'isNotEmpty'];
const EMPTY_IS_ANY_OF_OPERATOR_FILTERS = Object.freeze(['isEmpty', 'isNotEmpty', 'isAnyOf']);
// Paste separators per spec: ",", CR, LF, CRLF - no space, so multi-word values like "New York" survive a paste intact
const PASTE_VALUE_SEPARATOR_REGEX = /\r\n|\r|\n|,/;
// Typing separators: a single-line input can't contain \r/\n, so only what's actually typeable applies here - no space, so multi-word values like "New York" survive intact
const TYPE_VALUE_SEPARATOR_REGEX = /,/;
// Reuses GridFilterInputMultipleValue (chips, styling, locale text) and adds onPaste (reads the clipboard directly, unaffected by the input's own newline-stripping) plus a controlled inputValue/onInputChange for typed separators
const MultiValueTagInput = (props) => {
    const { item, applyValue, slotProps, ...other } = props;
    const [inputValue, setInputValue] = useState('');
    const commitValues = (newValues) => {
        const existingValues = Array.isArray(item.value) ? item.value.map(String) : [];
        const mergedValues = [...existingValues, ...newValues].filter((value, index, array) => array.indexOf(value) === index);
        applyValue({ ...item, value: mergedValues });
    };
    const rootSlotProps = slotProps?.root;
    const handlePaste = (event) => {
        rootSlotProps?.onPaste?.(event);
        if (event.defaultPrevented) return;
        const pastedText = event.clipboardData?.getData?.('text') ?? '';
        const pastedValues = pastedText.split(PASTE_VALUE_SEPARATOR_REGEX).map(value => value.trim()).filter(value => value !== '');
        if (pastedValues.length === 0) return;
        event.preventDefault();
        commitValues(pastedValues);
        setInputValue('');
    };
    const handleInputChange = (event, newInputValue, reason) => {
        if (reason !== 'input') {
            setInputValue(newInputValue);
            return;
        }
        const segments = newInputValue.split(TYPE_VALUE_SEPARATOR_REGEX);
        const completedValues = [];
        for (const segment of segments.slice(0, -1)) {
            const value = segment.trim();
            if (value !== '') completedValues.push(value);
        }
        if (completedValues.length > 0) {
            commitValues(completedValues);
        }
        setInputValue(segments[segments.length - 1].replace(/^\s+/, ''));
    };
    return (
        <GridFilterInputMultipleValue
            {...other}
            item={item}
            applyValue={applyValue}
            inputValue={inputValue}
            onInputChange={handleInputChange}
            slotProps={{ ...slotProps, root: { ...rootSlotProps, onPaste: handlePaste } }}
        />
    );
};
// Replaces the isAnyOf operator's InputComponent with MultiValueTagInput on any GridFilterOperator array (string, or a custom string-like column type)
const withMultiValueTagInput = (operators) => operators.map(op => (op.value === 'isAnyOf' ? { ...op, InputComponent: MultiValueTagInput } : op));
// MUI applies filterOperators[0] as the default operator for new filters, so move startsWith to the front when it's present; otherwise the list is returned unchanged
const getStringOperatorsStartsWithFirst = () => {
    const operators = withMultiValueTagInput(getGridStringOperators());
    const startsWithIndex = operators.findIndex(op => op.value === 'startsWith');
    if (startsWithIndex <= 0) {
        return operators;
    }
    const startsWith = operators[startsWithIndex];
    return [startsWith, ...operators.filter(op => op.value !== 'startsWith')];
};
const DEFAULT_FILTER_OPERATORS_BY_TYPE = {
    string: getStringOperatorsStartsWithFirst,
    number: getGridNumericOperators,
    boolean: getGridBooleanOperators,
    singleSelect: getGridSingleSelectOperators
};
// Column types whose values are numeric, and so can carry a precision
const NUMERIC_COLUMN_TYPES = ['number', 'decimal', 'currency', 'percentage'];
// Operators a column ends up with before any further narrowing: its own, else the default list for its type
export const resolveFilterOperators = ({ overrides, column }) => overrides.filterOperators
    ?? DEFAULT_FILTER_OPERATORS_BY_TYPE[overrides.type ?? column.type ?? 'string']?.()
    ?? getStringOperatorsStartsWithFirst();

// Fills and internally scrolls within a bounded-height flex ancestor; used when model.relations is set.
const CHILD_GRIDS_FILL_STYLE = Object.freeze({ height: '100%', overflowY: 'auto' });
// Default assumes an ~88px app header at the viewport top; override via the childGridsContainerHeight prop or model option.
const CHILD_GRIDS_CONTAINER_HEIGHT = 'calc(100vh - 88px)';
// Floor for the child panel when the splitter is dragged all the way down: one MUI tab strip, so the
// relation tabs stay visible (and draggable back open) at every position.
const CHILD_GRIDS_MIN_HEIGHT = 48;
// Floor for the parent grid when the splitter is dragged all the way up - toolbar plus column headers.
const PARENT_GRID_MIN_HEIGHT = 120;
// What the child panel has to leave behind: the parent grid's floor plus the handle itself.
const CHILD_GRIDS_RESERVED_HEIGHT = PARENT_GRID_MIN_HEIGHT + SPLIT_RESIZER_HEIGHT;
// Starting split, equivalent to the 3:2 flex ratio this layout used before it was draggable.
const CHILD_GRIDS_DEFAULT_HEIGHT = '40%';

// Stable empty references used when localSortAndFilter is enabled to prevent
// fetchData from being recreated (and re-triggering API calls) on sort/filter changes
const EMPTY_SORT_MODEL = Object.freeze([]);
const EMPTY_FILTER_MODEL = Object.freeze({
    items: [],
    logicOperator: 'and',
    quickFilterValues: [],
    quickFilterLogicOperator: 'and'
});
// Stable pagination used when localSortAndFilter is enabled: always request page 0
// with a large pageSize so the backend returns all rows in one call.
const LOCAL_MODE_PAGINATION_MODEL = Object.freeze({ page: 0, pageSize: exportPageSize });
// Stable empty default for model.customActions - a fresh [] every render would bust the gridColumns memo chain and reset MUI's column order on each re-render.
const EMPTY_ACTIONS = Object.freeze([]);


const normalizeStaticData = (staticData) => {
    const records = Array.isArray(staticData)
        ? staticData
        : Array.isArray(staticData?.records)
            ? staticData.records
            : [];
    return {
        records,
        recordCount: Number.isFinite(staticData?.recordCount) ? staticData.recordCount : records.length,
        lookups: (
            staticData &&
            typeof staticData.lookups === 'object' &&
            staticData.lookups !== null &&
            !Array.isArray(staticData.lookups)
        ) ? staticData.lookups : {}
    };
};

// Return only items that are valid for requests (keep no-value operators)
const filterValidItems = (items) => {
    return (items || []).filter(item => {
        if (NO_VALUE_OPERATORS.includes(item.operator)) return true;
        return item.value !== null && item.value !== undefined && item.value !== '';
    });
};

// The request field a sort/filter on `field` should actually use: an explicit dataIndex, else the Elasticsearch `.keyword` sibling for text fields, else the field itself.
const resolveRequestField = (field, column = {}, isElasticScreen) => {
    if (column.dataIndex) return column.dataIndex;
    return (isElasticScreen && column.isKeywordField) ? `${field}.keyword` : field;
};

const auditColumnMappings = [
    { key: 'addCreatedOnColumn', field: 'CreatedOn', type: 'dateTime', header: 'Created On' },
    { key: 'addCreatedByColumn', field: 'CreatedByUser', type: 'string', header: 'Created By' },
    { key: 'addModifiedOnColumn', field: 'ModifiedOn', type: 'dateTime', header: 'Modified On' },
    { key: 'addModifiedByColumn', field: 'ModifiedByUser', type: 'string', header: 'Modified By' }
];
const booleanIconRenderer = (params) => {
    if (params.value) {
        return <CheckIcon style={{ color: 'green' }} />;
    } else {
        return <CloseIcon style={{ color: 'gray' }} />;
    }
};

const gridGroupByColumnName = ['__row_group_by_columns_group__', '__detail_panel_toggle__', TREE_DATA_GROUPING_FIELD];

const DeleteContentText = styled('span')({
    width: '100%',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
});

const CustomCheckBox = ({ params, handleSelectRow, idProperty }) => {
    const apiRef = useGridApiContext();
    const rowId = params.row[idProperty];
    // useGridSelector subscribes to state changes and triggers re-render when selection updates
    const selectionModel = useGridSelector(apiRef, gridRowSelectionStateSelector);
    const isChecked = selectionModel?.ids?.has(rowId) ?? false;

    const handleCheckboxClick = (event) => {
        event.stopPropagation();
        handleSelectRow({ row: params.row });
    };

    return (
        <Checkbox
            onClick={handleCheckboxClick}
            checked={isChecked}
            color="primary"
            value={rowId}
            inputProps={{ 'aria-label': 'checkbox' }}
        />
    );
};

// Renderers opt in at the provider or grid boundary. Keep the Premium path unchanged by default.
export const GridRendererContext = createContext(null);

const GridBase = memo(({
    model,
    columns,
    api,
    defaultSort,
    setActiveRecord,
    parentFilters,
    parent,
    relationName,
    where,
    title,
    showPageTitle,
    permissions,
    selected,
    assigned,
    available,
    disableCellRedirect = false,
    onAssignChange,
    customStyle,
    onCellClick,
    showRowsSelected,
    customFilters,
    onRowDoubleClick,
    onRowClick = () => { },
    gridStyle,
    additionalFilters,
    onCellDoubleClickOverride,
    onAddOverride,
    dynamicColumns,
    toolbarItems,
    readOnly = false,
    onListParamsChange,
    gridRenderer,
    apiRef: propsApiRef,
    baseFilters,
    customExportOptions,
    sx: propsSx,
    gridProps,
    childGridsContainerHeight: propsChildGridsContainerHeight,
    preserveListState: preserveListStateProp,
    extraParamsComparison = 'reference',
    refreshKey,
    ...props
}) => {
    const inheritedRenderer = useContext(GridRendererContext);
    const Renderer = gridRenderer ?? inheritedRenderer ?? DataGridPremium;
    const requestExtraParams = useExtraParams(props.extraParams, extraParamsComparison);
    // Overridable per-call or per-model since consumer chrome above the grid varies.
    const childGridsContainerHeight = propsChildGridsContainerHeight ?? model.childGridsContainerHeight ?? CHILD_GRIDS_CONTAINER_HEIGHT;
    const { onDataLoaded, processRowUpdate: processRowUpdateProp, onRowSelectionModelChange: onRowSelectionModelChangeProp } = props;
    const staticDataSource = props.staticData ?? model.staticData;
    const hasStaticData = Array.isArray(staticDataSource) || Array.isArray(staticDataSource?.records);
    const normalizedStaticData = useMemo(
        () => hasStaticData ? normalizeStaticData(staticDataSource) : null,
        [hasStaticData, staticDataSource]
    );
    // Route-scoped list state (filters/sort/page/grouping/selection) restored after a
    // navigate-to-form-and-back round trip. Off unless the consumer opts in via the
    // preserveListState prop, and never used in modal (setActiveRecord) mode since the
    // grid there never unmounts.
    const preserveListState = !!preserveListStateProp && !setActiveRecord;
    const incomingListStateId = preserveListState ? currentSearchParams().get(LIST_STATE_PARAM) : null;
    const [listStateSnapshot] = useState(() => readListState(incomingListStateId));
    // Reused for every commit during this grid instance's lifetime (seeded from an incoming
    // ?ls=, or minted lazily on first commit) so edits overwrite one sessionStorage entry
    // instead of orphaning a new one per change.
    const listStateIdRef = useRef(incomingListStateId);
    const hasRestoredListState = !!listStateSnapshot?.gridState;
    const [paginationModel, setPaginationModel] = useState(() => listStateSnapshot?.gridState?.pagination?.paginationModel ?? { pageSize: defaultPageSize, page: 0 });
    const [data, setData] = useState(() => normalizedStaticData || { recordCount: 0, records: null, lookups: {} });
    const forAssignment = !!onAssignChange;
    const rowsSelected = showRowsSelected;
    // MUI v8: rowSelectionModel uses object format with type ('include'/'exclude') and ids (Set)
    const [rowSelectionModel, setRowSelectionModel] = useState(() => listStateSnapshot?.rowSelectionModel
        ? { type: listStateSnapshot.rowSelectionModel.type, ids: new Set(listStateSnapshot.rowSelectionModel.ids) }
        : { type: 'include', ids: new Set() });
    const [isDeleting, setIsDeleting] = useState(false);
    const [record, setRecord] = useState(null);
    const visibilityModel = useMemo(() => ({ ...model.columnVisibilityModel }), [model.columnVisibilityModel]);
    const [showAddConfirmation, setShowAddConfirmation] = useState(false);
    const snackbar = useSnackbar();
    const snackbarRef = useRef(snackbar);
    useLayoutEffect(() => { snackbarRef.current = snackbar; }, [snackbar]);
    const onListParamsChangeRef = useRef(onListParamsChange);
    useLayoutEffect(() => { onListParamsChangeRef.current = onListParamsChange; }, [onListParamsChange]);
    // Force client pagination when localSortAndFilter is enabled so that all data is
    // fetched in a single request and MUI DataGrid handles paging/sort/filter locally.
    const paginationMode = (hasStaticData || model.localSortAndFilter) ? constants.client : (model.paginationMode === constants.client ? constants.client : constants.server);
    const { translate, tOpts, tTranslate } = useModelTranslation(model);
    const [errorMessage, setErrorMessage] = useState('');
    const [sortModel, setSortModel] = useState(() => listStateSnapshot?.gridState?.sorting?.sortModel ?? convertDefaultSort(defaultSort || model.defaultSort, constants, sortRegex));
    // defaultFilters may be a function so relative-date filters (e.g. "last 7 days") are computed
    // fresh on mount instead of once when the model module first loaded.
    const resolvedDefaultFilters = typeof model.defaultFilters === 'function' ? model.defaultFilters() : model.defaultFilters;
    const initialFilterModel = { items: [], logicOperator: 'and', quickFilterValues: Array(0), quickFilterLogicOperator: 'and' };
    if (resolvedDefaultFilters) {
        initialFilterModel.items = [];
        resolvedDefaultFilters.forEach((ele) => {
            initialFilterModel.items.push(ele);
        });
    }
    // Reset handlers read the latest relative-date defaults without changing identity.
    const initialFilterModelRef = useRef(initialFilterModel);
    useLayoutEffect(() => { initialFilterModelRef.current = initialFilterModel; });
    const [filterModel, setFilterModel] = useState(() => listStateSnapshot?.gridState?.filter?.filterModel ?? { ...initialFilterModel });
    const [prevCustomFilters, setPrevCustomFilters] = useState(() => hasRestoredListState ? customFilters : {});
    const [prevHasStaticData, setPrevHasStaticData] = useState(hasStaticData);
    const [prevNormalizedStaticData, setPrevNormalizedStaticData] = useState(normalizedStaticData);
    const { navigate, getParams, useParams, pathname } = useRouter();
    const { id: idWithOptions } = useParams() || getParams;
    const id = idWithOptions?.split('-')[0];
    const internalRef = useGridApiRef();
    const apiRef = propsApiRef ?? internalRef;
    const backendApi = api || model.api;
    const isStaticDataWithoutBackendApi = hasStaticData && !backendApi;
    const { idProperty = "id", showHeaderFilters = true, disableRowSelectionOnClick = true, updatePageTitle = true, isElasticScreen = false, navigateBack = false, selectionApi = {}, debounceTimeOut = 300, showFooter = true, disableRowGrouping = true, localSortAndFilter = false, isServerGrouping = false, groupAggregations, actions: actionsMode = 'grid' } = model;
    // A row click on a model with relations declared selects it as the active parent row for the child grids rendered below.
    const hasChildGrids = !!model.relationItems?.length;
    const [selectedChildRow, setSelectedChildRow] = useState(null);
    // The splitter between the parent grid and the child grids: dragging up grows the child panel,
    // dragging down hands that height back to the parent grid so it shows more rows. Height is null
    // until first dragged, so the panel starts on the CSS default rather than a measured pixel value.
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
    // Picking a tab while the panel is dragged shut reopens it at the default split.
    const expandChildGrids = useCallback(() => setChildPanelHeight(null), []);
    // Dragged down to the tab strip: drop the grids themselves so they aren't left rendering into no
    // space, while the tabs above them stay put.
    const childGridsCollapsed = childPanelHeight !== null && childPanelHeight <= CHILD_GRIDS_MIN_HEIGHT;
    const childRelationFilters = useMemo(() => {
        if (!hasChildGrids || !selectedChildRow) return {};
        const parentValue = selectedChildRow[idProperty];
        return Object.fromEntries(model.relationItems.map(childModel => [
            childModel.name,
            [{ field: childModel.joinColumn || idProperty, operator: '=', type: 'number', value: Number(parentValue) }]
        ]));
    }, [hasChildGrids, selectedChildRow, model.relationItems, idProperty]);
    const handleChildRowClick = useCallback((params, event, details) => {
        if (hasChildGrids) {
            setSelectedChildRow(params.row ?? null);
            props.onChildRowSelected?.(params.row ?? null);
        }
        onRowClick(params, event, details);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- props.onChildRowSelected is already tracked below; the plugin can't narrow past the optional-chaining call and asks for the whole props object
    }, [hasChildGrids, onRowClick, props.onChildRowSelected]);
    const getRowClassNameWithChildSelection = useCallback((params) => {
        const consumerClassName = props.getRowClassName ? props.getRowClassName(params) : '';
        if (hasChildGrids && selectedChildRow && params.row[idProperty] === selectedChildRow[idProperty]) {
            return `${consumerClassName} child-grid-selected-row`.trim();
        }
        return consumerClassName;
        // eslint-disable-next-line react-hooks/exhaustive-deps -- props.getRowClassName is already tracked below; the plugin can't narrow past the conditional call and asks for the whole props object
    }, [props.getRowClassName, hasChildGrids, selectedChildRow, idProperty]);
    // When localSortAndFilter is true, sorting and filtering are handled client-side by MUI DataGrid
    // even if paginationMode is server. Sort/filter values are not sent to the API.
    const sortAndFilterMode = (hasStaticData || localSortAndFilter) ? constants.client : paginationMode;
    // Keyed on valid items only, so an operator change on a still-empty item doesn't change the key.
    const filterModelFetchKey = useMemo(
        () => JSON.stringify(filterValidItems(filterModel.items)),
        [filterModel.items]
    );
    // react-doctor-disable-next-line no-usememo-simple-expression -- memoized for referential stability of the deps array below (narrower than filterModel itself), not for compute cost
    const filterModelForFetch = useMemo(
        () => (localSortAndFilter ? EMPTY_FILTER_MODEL : filterModel),
        // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on filterModelFetchKey to stay stable while a filter item has no value yet
        [localSortAndFilter, filterModelFetchKey, filterModel.logicOperator, filterModel.quickFilterValues, filterModel.quickFilterLogicOperator]
    );
    // Use a stable large-page pagination when localSortAndFilter is enabled so that
    // the entire dataset is loaded in one request and user page changes don't re-trigger
    // fetchData (since all rows are already in memory for the DataGrid to page locally).
    const paginationModelForFetch = localSortAndFilter ? LOCAL_MODE_PAGINATION_MODEL : paginationModel;
    // In static mode without API endpoint, force read-only to prevent invalid CRUD requests.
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
    const effectivePermissions = useMemo(() => ({ ...constants.permissions, ...model.permissions, ...permissions }), [model.permissions, permissions]);
    const emptyIsAnyOfOperatorFilters = EMPTY_IS_ANY_OF_OPERATOR_FILTERS;
    const userData = stateData.userData || {};
    const documentField = model.columns.find(ele => ele.type === 'fileUpload')?.field || "";
    const modelPermissions = getModelPermissions({ userData, model, permissions, readOnly: isReadOnly });
    const { canAdd, canEdit, canDelete, canCopy } = modelPermissions;
    const { canOpen: canOpenRecord } = getRecordAccess({ permissions: modelPermissions });
    const { addUrlParamKey, searchParamKey, hideBreadcrumb = false, tableName, showHistory = true, hideBreadcrumbInGrid = false, breadcrumbColor, disablePivoting = false, columnHeaderHeight = 70, disablePagination = false, showToolbar = true } = model;
    const gridTitle = model.gridTitle || model.title;
    const preferenceApi = getApiEndpoint("GridPreferenceManager");
    const preferenceKey = preferenceApi ? (model.preferenceId || model.module?.preferenceId) : null;
    const searchParams = new URLSearchParams(window.location.search);
    const [currentPreference, setCurrentPreference] = useState(() => hasRestoredListState ? listStateSnapshot.currentPreference ?? null : null);
    // State for single expanded detail panel row
    const [rowPanelId, setRowPanelId] = useState(null);
    const detailPanelExpandedRowIds = useMemo(() => new Set(rowPanelId !== null ? [rowPanelId] : []), [rowPanelId]);
    const enableRowDetailPanel = typeof model.getDetailPanelContent === 'function';
    const canOpenFromCell = !isReadOnly && !disableCellRedirect && (enableRowDetailPanel || canOpenRecord);
    const [groupingModel, setGroupingModel] = useState(
        () => listStateSnapshot?.gridState?.rowGrouping?.model ?? (Array.isArray(props.rowGroupingField) ? props.rowGroupingField : [])
    );
    const [prevRowGroupingField, setPrevRowGroupingField] = useState(props.rowGroupingField);
    if (prevRowGroupingField !== props.rowGroupingField) {
        setPrevRowGroupingField(props.rowGroupingField);
        setGroupingModel(Array.isArray(props.rowGroupingField) ? props.rowGroupingField : []);
    }
    // Server-side row grouping (single field): the list API returns a group-summary row (marked by
    // childrenCount) ahead of that group's leaf rows, rendered as a tree via treeData/getTreeDataPath
    // — MUI's own rowGroupingModel feature is reserved for the client-side grouping path below.
    const serverGroupField = isServerGrouping ? groupingModel[0] : undefined;
    const clientRowGroupingEnabled = !isServerGrouping && !disableRowGrouping;
    const gridRows = useMemo(() => {
        const records = data.records || [];
        if (!isServerGrouping) return records;
        // data.records can lag a serverGroupField flip to undefined (stale grouped fetch), so strip any leftover summary rows instead of handing MUI a row with no id.
        if (!serverGroupField) return records.filter(row => row.childrenCount === undefined);
        // Rows with no group value skip grouping entirely (shown as plain top-level rows) rather
        // than being bucketed into a "non-grouped" group.
        return records
            .filter(row => row.childrenCount === undefined || row[serverGroupField] != null)
            .map(row => (row.childrenCount === undefined ? row : {
                ...row,
                [idProperty]: `__group__${row[serverGroupField]}`,
                __isGroupRow: true
            }));
    }, [data.records, isServerGrouping, serverGroupField, idProperty]);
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
        // Capture the model layout before restoring user changes. Controlled models
        // (filters, sort, page, grouping, selection) are initialized separately above.
        const { columns, sorting: _sorting, filter: _filter, pagination: _pagination, rowGrouping: _rowGrouping, ...uncontrolledState } = apiRef.current.exportState();
        // MUI exports dimensions only for resized columns; reset needs every width.
        const dimensions = Object.fromEntries(apiRef.current.getAllColumns().map(({ field, width, minWidth, maxWidth, flex }) =>
            [field, { width, minWidth, maxWidth, flex: flex ?? 0 }]
        ));
        defaultGridStateRef.current = {
            ...uncontrolledState,
            aggregation: uncontrolledState.aggregation ?? { model: {} },
            columns: { ...columns, dimensions },
            sorting: { sortModel: convertDefaultSort(defaultSort || model.defaultSort, constants, sortRegex) },
            filter: { filterModel: { ...initialFilterModel } },
            pagination: { paginationModel: { pageSize: defaultPageSize, page: 0 } },
            rowGrouping: { model: Array.isArray(props.rowGroupingField) ? props.rowGroupingField : [] }
        };
        if (listStateSnapshot?.gridState) {
            const { sorting: _sorting, filter: _filter, pagination: _pagination, rowGrouping: _rowGrouping, ...layout } = listStateSnapshot.gridState;
            apiRef.current.restoreState(layout);
        }
        // Baseline capture and snapshot restoration run once per grid mount.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [apiRef, listStateSnapshot]);

    // Callback when preferences are loaded or changed
    const onPreferenceChange = useCallback((preferenceName, gridState) => {
        if (gridState) {
            const defaults = defaultGridStateRef.current;
            const restoredState = {
                ...defaults,
                ...gridState,
                columns: {
                    ...defaults.columns,
                    ...gridState.columns,
                    dimensions: { ...defaults.columns.dimensions, ...gridState.columns?.dimensions }
                }
            };
            // Grouping rebuilds column definitions; restore the layout again after they settle.
            if (!areEqual(groupingModel, restoredState.rowGrouping.model)) {
                pendingLayoutRef.current = { columns: restoredState.columns, pinnedColumns: restoredState.pinnedColumns };
            }
            // Server grouping has no MUI rowGroupingModel callback.
            setGroupingModel(previous => areEqual(previous, restoredState.rowGrouping.model) ? previous : restoredState.rowGrouping.model);
            apiRef.current.restoreState(restoredState);
        }
        setCurrentPreference(preferenceName);
    }, [apiRef, groupingModel]);

    const { preferences, reloadPreferences } = useGridPreferences({
        url: preferenceApi,
        preferenceKey,
        onError: () => snackbar.showMessage(tTranslate('Failed to load preferences.', tOpts)),
        onInitialize: (loaded) => {
            // The snapshot owns the layout; named preferences only supply its label.
            if (hasRestoredListState || !loaded) {
                if (loaded) setCurrentPreference(loaded.find(pref => pref.prefName === currentPreference)?.prefName ?? null);
                return;
            }
            const preference = loaded.find(pref => pref.isDefault);
            if (!preference) return;
            try {
                if (!preference.prefValue) throw new Error('Missing grid state');
                onPreferenceChange(preference.prefName, parsePreferenceState(preference.prefValue));
            } catch {
                snackbar.showMessage(tTranslate(preference.prefValue ? 'Failed to parse preference data.' : 'Failed to load preference.', tOpts));
            }
        }
    });
    const preferencesReady = !preferenceKey || preferences !== null;

    // Reset both the API-owned layout and React-owned models to model defaults.
    const onResetToDefault = useCallback(() => {
        listStateArmedRef.current = false;
        clearTimeout(listStateCommitTimerRef.current);
        const { columns, pinnedColumns } = defaultGridStateRef.current;
        pendingLayoutRef.current = { columns, pinnedColumns };
        apiRef.current.restoreState(defaultGridStateRef.current);
        setCurrentPreference(null);
        setPaginationModel({ pageSize: defaultPageSize, page: 0 });
        setSortModel(convertDefaultSort(defaultSort || model.defaultSort, constants, sortRegex));
        setFilterModel({ ...initialFilterModelRef.current });
        setGroupingModel(Array.isArray(props.rowGroupingField) ? props.rowGroupingField : []);
        const clearedSelection = { type: 'include', ids: new Set() };
        setRowSelectionModel(clearedSelection);
        onRowSelectionModelChangeProp?.(clearedSelection);

        if (!preserveListState) return;
        if (listStateIdRef.current) {
            clearListState(listStateIdRef.current);
            listStateIdRef.current = null;
        }
        stripListStateFromUrl();
        setTimeout(() => { listStateArmedRef.current = true; }, 0);
    }, [apiRef, preserveListState, defaultSort, model.defaultSort, props.rowGroupingField, onRowSelectionModelChangeProp]);

    // Extract column grouping props from model to override
    const columnGroupingModel = useMemo(() => {
        if (!model.columnGroupingModel) return [];
        return model.columnGroupingModel.map(group => ({
            ...group,
            headerName: group.headerName ? tTranslate(group.headerName, tOpts) : group.headerName
        }));
        // eslint-disable-next-line react-hooks/exhaustive-deps -- translate isn't read directly but its change must trigger recompute
    }, [model.columnGroupingModel, tOpts, translate, tTranslate]);

    const baseDataFromParams = searchParams.has('baseData') && searchParams.get('baseData');
    const baseSaveData = useMemo(() => {
        if (baseDataFromParams) {
            try {
                const parsedData = JSON.parse(baseDataFromParams);
                if (typeof parsedData === constants.object && parsedData !== null) {
                    return parsedData;
                }
            } catch (error) {
                console.error('Failed to parse baseData from URL:', error);
            }
        }
        return {};
    }, [baseDataFromParams]);

    const handleSelectRow = useCallback(({ row }) => {
        const rowId = row[idProperty];
        setRowSelectionModel(prevModel => {
            const newIds = new Set(prevModel?.ids || []);
            if (newIds.has(rowId)) {
                newIds.delete(rowId);
            } else {
                newIds.add(rowId);
            }
            return { type: 'include', ids: newIds };
        });
    }, [idProperty]);

    // Same source-of-truth as the column list stableGridColumns builds below: GridBase can be
    // driven by the columns prop or model.gridColumns instead of model.columns, so the filter
    // input must resolve the column config against whichever one is actually in effect.
    // dynamicColumns is prepended to match stableGridColumns, so remoteSelect columns that
    // only exist in dynamicColumns still resolve their lookup config.
    const baseColumnList = useMemo(() => {
        const list = columns || model.gridColumns || model.columns || [];
        return dynamicColumns ? [...dynamicColumns, ...list] : list;
    }, [columns, model.gridColumns, model.columns, dynamicColumns]);

    const remoteLookupFilterOperators = useMemo(() => getGridSingleSelectOperators().map(op => ({
        ...op,
        InputComponent: ({ item, applyValue }) => {
            const column = baseColumnList.find(c => c.field === item.field) ?? {};
            const isAnyOf = item.operator === 'isAnyOf';
            return (
                <RemoteSelectField
                    column={column}
                    model={model}
                    lookups={{}}
                    filterMode
                    multiSelect={isAnyOf}
                    filterValue={item.value ?? (isAnyOf ? [] : '')}
                    onFilterChange={(val) => applyValue({ ...item, value: val })}
                />
            );
        },
    })), [baseColumnList, model]);

    const currencySymbol = userData?.userData?.CurrencySymbol;
    const gridColumnTypes = useMemo(() => ({
        "radio": {
            "type": "singleSelect",
            "valueOptions": "lookup"
        },
        "date": {
            "valueFormatter": (value) => (
                formatDate({ value, useSystemFormat: true, showOnlyDate: false, state: stateData.dateTime })
            ),
            "filterOperators": LocalizedDatePicker({ columnType: "date" })
        },
        "dateTime": {
            "valueFormatter": (value) => (
                formatDate({ value, useSystemFormat: false, showOnlyDate: false, state: stateData.dateTime })
            ),
            "filterOperators": LocalizedDatePicker({ columnType: "dateTime" })
        },
        "boolean": {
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
        "selection": {
            renderCell: (params) => <CustomCheckBox params={params} handleSelectRow={handleSelectRow} idProperty={idProperty} />
        },
        "percentage": {
            type: "number",
            align: 'right',
            filterOperators: [...getGridNumericOperators()].filter(op => !['!='].includes(op.value)),
            "valueFormatter": ({ value }) => {
                if (value == null) return '';
                const numericValue = Number(value);
                return !isNaN(numericValue) ? `${numericValue.toFixed(1)}%` : '';
            }
        },
        "currency": {
            type: "number",
            align: 'right',
            filterOperators: [...getGridNumericOperators()].filter(op => !['!='].includes(op.value)),
            "valueFormatter": ({ value }) => {
                if (value == null) return '';
                const symbol = currencySymbol || '';
                return symbol ? `${symbol}${value}` : String(value);
            }
        },
        "remoteSelect": {
            "type": "singleSelect",
            filterOperators: remoteLookupFilterOperators
        }
    }), [stateData.dateTime, currencySymbol, handleSelectRow, idProperty, remoteLookupFilterOperators, formatDate]);

    useEffect(() => {
        dataRef.current = data;
        if (typeof onDataLoaded === 'function') {
            onDataLoaded(data);
        }
    }, [data, onDataLoaded]);

    if (hasStaticData !== prevHasStaticData || normalizedStaticData !== prevNormalizedStaticData) {
        setPrevHasStaticData(hasStaticData);
        setPrevNormalizedStaticData(normalizedStaticData);
        if (hasStaticData) {
            setData(normalizedStaticData);
        } else {
            setData((prevData) => ({
                ...prevData,
                records: [],
                recordCount: 0,
                lookups: {}
            }));
        }
    }

    if (prevCustomFilters !== customFilters) {
        setPrevCustomFilters(customFilters);
        if (customFilters && Object.keys(customFilters).length) {
            if (customFilters.clear) {
                setFilterModel({ items: [], logicOperator: "and", quickFilterValues: [], quickFilterLogicOperator: "and" });
            } else {
                const items = Object.entries(customFilters).reduce((acc, [key, value]) => {
                    if (key === constants.startDate || key === constants.endDate) {
                        acc.push(value);
                    } else if (key in customFilters) {
                        acc.push({ field: key, value, operator: "equals", type: "string" });
                    }
                    return acc;
                }, []);
                setFilterModel({ items, logicOperator: "and", quickFilterValues: [], quickFilterLogicOperator: "and" });
            }
        }
    }

    const lookupOptions = useCallback(({ field, lookupMap: lookupMapParam }) => {
        const lookupData = dataRef.current.lookups || {};
        const map = lookupMapParam || {};
        return map[field]?.customLookup || lookupData[map[field]?.lookup] || [];
    }, []);

    const createAction = useCallback(
        ({ key, title, icon, color = "primary", disabled, otherProps }) => (
            <GridActionsCellItem
                key={key}
                icon={<Tooltip title={tTranslate(title, tOpts)}>{iconMapper[icon] || icon || tTranslate(title, tOpts)}</Tooltip>}
                data-action={key}
                label={tTranslate(title, tOpts)}
                color={color}
                disabled={disabled}
                {...otherProps}
            />
        ),
        // eslint-disable-next-line react-hooks/exhaustive-deps -- translate isn't read directly but its change must trigger recompute
        [translate, tOpts, tTranslate]
    );
    const { customActions = EMPTY_ACTIONS } = model;
    const actionConfig = useMemo(() => {
        const actions = [];

        if (!forAssignment && !isReadOnly) {
            actions.push(
                {
                    key: actionTypes.Edit,
                    title: "Edit",
                    icon: 'edit',
                    show: !!canEdit,
                    disabled: row => row.canEdit === false
                },
                {
                    key: actionTypes.Copy,
                    title: "Copy",
                    icon: 'copy',
                    show: canCopy,
                },
                {
                    key: actionTypes.Delete,
                    title: "Delete",
                    icon: 'delete',
                    color: "error",
                    show: !!canDelete,
                },
                {
                    key: actionTypes.History,
                    title: "History",
                    icon: 'history',
                    show: !!showHistory,
                },
                ...customActions
            );
        }

        actions.push({
            key: actionTypes.Download,
            title: "Download document",
            icon: 'download',
            show: documentField.length > 0,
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

    // When actions live in the Form header ('form' mode), Copy/Delete move there and the Edit action is
    // often less necessary (editing is still accessible via double-click / linkColumn navigation) - but
    // History, Download and custom actions have no Form-header equivalent, so they stay in the grid column.
    const gridActionConfig = useMemo(
        () => actionsMode === 'form'
            ? actionConfig.filter(({ key }) => key !== actionTypes.Copy && key !== actionTypes.Delete && key !== actionTypes.Edit)
            : actionConfig,
        [actionConfig, actionsMode]
    );

    const getActions = useCallback(
        ({ row }) =>
            gridActionConfig
                .map(({ key, title, icon, color, disabled, action, ...otherProps }) =>
                    createAction({
                        key,
                        title: title || action, // Fallback to 'action' for backward compatibility if 'title' is not provided
                        icon,
                        color,
                        disabled: disabled?.(row),
                        otherProps
                    })
                ),
        [gridActionConfig, createAction]
    );
    // Derive a stable string from the loaded lookup names. Recomputes whenever the
    // set of lookup keys changes (e.g. after the first data fetch or when new lookups
    // are introduced), causing the gridColumns useMemo below to produce new column
    // object references. MUI DataGrid's GridFilterInputSingleSelect then sees a new
    // resolvedColumn and re-evaluates its memoized currentValueOptions with the fresh
    // lookup data, ensuring header-filter selections are applied correctly.
    const lookupKeys = useMemo(() => {
        const lookups = data?.lookups || {};
        return Object.keys(lookups).sort().join(',');
    }, [data?.lookups]);

    const { stableGridColumns, pinnedColumns, lookupMap } = useMemo(() => {
        const columnList = dynamicColumns ? [...dynamicColumns, ...(columns || model.gridColumns || model.columns || [])] : (columns || model.gridColumns || model.columns || []);
        const pinnedColumns = { left: [GRID_CHECKBOX_SELECTION_COL_DEF.field], right: [] };
        const finalColumns = [];
        const lookupMap = {};
        const updatedColumnType = { ...gridColumnTypes, ...model.gridColumnTypes };
        const groupingSet = new Set(groupingModel);
        for (const column of columnList) {
            if (column.gridLabel === null || (parent && column.lookup === parent) || (column.type === constants.oneToMany && column.countInList === false)) continue;
            const overrides = {};
            if (column.type === constants.oneToMany) {
                overrides.type = 'number';
                overrides.field = column.field.replace(/s$/, 'Count');
            }

            if (updatedColumnType[column.type]) {
                Object.assign(overrides, updatedColumnType[column.type]);
            }
            if (column.filterOperators) {
                overrides.filterOperators = column.filterOperators;
            } else if (!overrides.filterOperators && (overrides.type ?? column.type ?? 'string') === 'string') {
                overrides.filterOperators = getStringOperatorsStartsWithFirst();
            }
            if (column.allowEmpty === false) {
                const baseOperators = resolveFilterOperators({ overrides, column });
                // react-doctor-disable-next-line js-set-map-lookups -- NO_VALUE_OPERATORS is a fixed 2-item constant, not a growing collection; a Set adds hashing overhead for no real gain here
                overrides.filterOperators = baseOperators.filter(op => !NO_VALUE_OPERATORS.includes(op.value));
            }
            // precision: 0 declares a whole-number column (an INT, typically), so no filter value may carry a fraction
            // react-doctor-disable-next-line js-set-map-lookups -- NUMERIC_COLUMN_TYPES is a fixed 4-item constant, not a growing collection; a Set adds hashing overhead for no real gain here
            if (column.precision === 0 && NUMERIC_COLUMN_TYPES.includes(overrides.type ?? column.type)) {
                overrides.filterOperators = withIntegerFilterValues(resolveFilterOperators({ overrides, column }));
            }
            // Common filter operator pattern
            if (overrides.valueOptions === constants.lookup) {
                overrides.valueOptions = (params) => lookupOptions({ ...params, lookupMap });
            }
            // Column-defined renderCell always wins over whatever the column type set
            if (column.renderCell) {
                overrides.renderCell = column.renderCell;
            }
            // Record links must match the click handler; explicit destinations remain independent.
            const opensRecordForm = column.field === model.linkColumn && !column.linkTo;
            if (column.linkTo || (column.link && (!opensRecordForm || canOpenFromCell))) {
                overrides.cellClassName = 'mui-grid-linkColumn';
            }

            if (column.hyperlinkURL && !column.renderCell) {
                const { hyperlinkURL, hyperlinkIndex } = column;
                overrides.renderCell = (params) => {
                    const { value, formattedValue, row } = params;
                    if (value === null || value === undefined || value === '') return value;
                    const urlValue = hyperlinkIndex ? row[hyperlinkIndex] : value;
                    const hyperlink = hyperlinkURL.replace('{0}', encodeURIComponent(String(urlValue)));
                    return <a href={hyperlink} rel="noopener noreferrer" target="_blank">{formattedValue ?? value}</a>;
                };
            }

            if (clientRowGroupingEnabled) {
                overrides.groupable = column.groupable ?? false;
            }
            const finalField = overrides.field ?? column.field;
            overrides.filterable = column.filterable === false ? false : !groupingSet.has(finalField);
            const headerName = tTranslate((typeof column.gridLabel === 'function' ? column.gridLabel({ column, t: tTranslate, tOpts }) : column.gridLabel) || column.label, tOpts);

            finalColumns.push({ ...column, ...overrides, headerName, description: headerName });
            if (column.pinned) {
                pinnedColumns[column.pinned === constants.right ? constants.right : constants.left].push(column.field);
            }
            lookupMap[column.field] = column;
        }
        let auditColumns = model.standard;
        if (auditColumns === true) {
            auditColumns = { addCreatedOnColumn: true, addCreatedByColumn: true, addModifiedOnColumn: true, addModifiedByColumn: true };
        }
        if (auditColumns && typeof auditColumns === constants.object) {
            auditColumnMappings.forEach(({ key, field, type, header }) => {
                if (auditColumns[key] === true) {
                    const column = { field, type, headerName: tTranslate(header, tOpts), width: 200 };
                    // Apply shared grid column type overrides (renderers, valueOptions, etc.)
                    if (updatedColumnType && updatedColumnType[column.type]) {
                        Object.assign(column, updatedColumnType[column.type]);
                    }
                    if (type === constants.dateTime) {
                        column.filterOperators = LocalizedDatePicker({ columnType: 'dateTime' });
                        column.valueFormatter = gridColumnTypes.dateTime.valueFormatter;
                        // Audit date columns localize by default; models can opt out via isAuditColumnLocalized: false
                        column.localize = model.isAuditColumnLocalized ?? true;
                    }
                    finalColumns.push(column);
                }
            });
        }
        if (gridActionConfig.length) {
            finalColumns.push({
                field: 'actions',
                type: 'actions',
                width: (model.actionWidth ?? constants.defaultActionWidth) * gridActionConfig.length,
                hidable: false,
                getActions,
                headerName: tTranslate('Actions', tOpts),
            });

            pinnedColumns.right.push('actions');
        }
        if (enableRowDetailPanel && model.detailPanelTogglePosition === constants.right) pinnedColumns.right.push('__detail_panel_toggle__');
        return { stableGridColumns: finalColumns, pinnedColumns, lookupMap };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- translate isn't read directly but its change must trigger recompute
    }, [columns, model, parent, dynamicColumns, translate, groupingModel, enableRowDetailPanel, gridActionConfig.length, clientRowGroupingEnabled, canOpenFromCell, getActions, gridColumnTypes, lookupOptions, tOpts, tTranslate]);

    // Shallow-copy columns when lookups change so MUI DataGrid's GridFilterInputSingleSelect
    // sees new column object references and re-evaluates its memoized currentValueOptions.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- lookupKeys isn't read directly but its change must trigger new column references
    const gridColumns = useMemo(() => stableGridColumns.map(col => ({ ...col })), [stableGridColumns, lookupKeys]);

    // MUI rebuilds its column state from the `columns` prop on every identity change - and the columns
    // above are re-created as soon as lookups arrive with the first fetch - which resets order and
    // widths to the model's, dropping a restored snapshot, an applied preference or the user's own
    // reorder. Capture in a layout effect before MUI's passive columns effect resets its state,
    // then restore in the effect below. A changed column set (grouping, dynamic columns) is
    // left alone, so new columns keep their natural position.
    const previousGridColumns = useRef(gridColumns);
    useLayoutEffect(() => {
        if (previousGridColumns.current === gridColumns) return;
        const previous = previousGridColumns.current;
        previousGridColumns.current = gridColumns;
        if (previous.length === gridColumns.length && previous.every(({ field }, index) => field === gridColumns[index].field)) {
            const { columns, pinnedColumns } = apiRef.current?.exportState() ?? {};
            // Visibility is left out: MUI carries it across rebuilds, and putting a stale model back
            // would undo a show/hide made in the meantime.
            if (columns) pendingLayoutRef.current = { columns: { orderedFields: columns.orderedFields, dimensions: columns.dimensions }, pinnedColumns };
        }
    }, [apiRef, gridColumns]);

    useEffect(() => {
        if (!pendingLayoutRef.current) return;
        const state = pendingLayoutRef.current;
        pendingLayoutRef.current = null;
        apiRef.current.restoreState(state);
    }, [apiRef, gridColumns]);

    // Shows the grouped column's own name (not MUI's default "Group") and blanks out leaf rows,
    // which would otherwise fall back to showing their own id (their tree path's last segment).
    // renderCell replaces MUI's built-in tree cell, whose count only covers the group's rows on
    // this page, with the summary row's server-side total (see serverGrouping.js).
    const groupingColDef = useMemo(() => {
        if (!serverGroupField) return undefined;
        const groupedColumn = gridColumns.find(col => col.field === serverGroupField);
        return {
            headerName: groupedColumn?.headerName || serverGroupField,
            valueGetter: (value, row) => (row.__isGroupRow ? row[serverGroupField] : ''),
            renderCell: (params) => <ServerGroupingCell {...params} />
        };
    }, [serverGroupField, gridColumns]);
    // Excludes the auto tree/group column from the "manage columns" panel entirely (not merely
    // hidden-but-re-addable) while there's no active group field for it to show.
    const getTogglableColumns = useCallback(
        (cols) => cols.reduce((fields, col) => {
            if (col.field !== TREE_DATA_GROUPING_FIELD || Boolean(serverGroupField)) fields.push(col.field);
            return fields;
        }, []),
        [serverGroupField]
    );

    // Stable slice of column properties that affect the API request only (what buildRequestData reads).
    // Isolates fetchData from render-only changes like headerName, renderCell, filterOperators, etc.
    const [fetchColumns, setFetchColumns] = useState([]);
    // multiplier belongs here: buildRequestData reads it to convert a filter value back to the stored unit.
    const nextFetchColumns = useMemo(() => stableGridColumns.map(({ field, type, lookup, localize, dependsOn, dataIndex, isKeywordField, groupable, multiplier }) => ({ field, type, lookup, localize, dependsOn, dataIndex, isKeywordField, groupable, multiplier })), [stableGridColumns]);
    if (fetchColumns.length !== nextFetchColumns.length || !nextFetchColumns.every((col, i) => areEqual(fetchColumns[i], col))) {
        setFetchColumns(nextFetchColumns);
    }

    // Sort by the grouping field(s) first (desc) so group rows land first, then the current/default sort.
    // groupingModel is seeded from the (possibly page-shared) rowGroupingField prop regardless of
    // whether this grid supports grouping at all, or whether the selected field is even one of this
    // grid's own columns - restricted to both so it never injects an ORDER BY for a field this grid's
    // query doesn't have.
    const activeGroupingFields = useMemo(
        () => ((clientRowGroupingEnabled || serverGroupField) ? groupingModel.filter(field => fetchColumns.some(col => col.field === field)) : []),
        [clientRowGroupingEnabled, serverGroupField, groupingModel, fetchColumns]
    );
    const effectiveSortModel = useMemo(() => {
        if (!activeGroupingFields.length) return sortModel;
        const groupSorts = activeGroupingFields.map(field => {
            const existing = sortModel.find(sort => sort.field === field);
            if (existing) return existing;
            const column = fetchColumns.find(col => col.field === field) || {};
            return { field, sort: 'desc', filterField: resolveRequestField(field, column, isElasticScreen) };
        });
        const groupingFields = new Set(activeGroupingFields);
        const remainingSorts = sortModel.filter(sort => !groupingFields.has(sort.field));
        return [...groupSorts, ...remainingSorts];
    }, [activeGroupingFields, sortModel, fetchColumns, isElasticScreen]);
    // Stable empty reference when localSortAndFilter is on, so fetchData's useCallback/effect don't re-trigger on local sort changes.
    const sortModelForFetch = localSortAndFilter ? EMPTY_SORT_MODEL : effectiveSortModel;

    // Initialize toolbar filters with default values
    const hasInitializedRef = useRef(false);
    useEffect(() => {
        // Only run once on initial mount
        if (hasInitializedRef.current || hasRestoredListState) return;
        const toolbarFilterColumns = gridColumns?.filter(col => col.toolbarFilter?.defaultFilterValue !== undefined) || [];
        if (toolbarFilterColumns.length === 0) return;

        // Check if any toolbar filters already exist in filterModel
        const hasExistingToolbarFilters = filterModel.items.some(item =>
            toolbarFilterColumns.some(col => col.field === item.field)
        );
        if (hasExistingToolbarFilters) {
            hasInitializedRef.current = true;
            return;
        }

        const toolbarFilters = toolbarFilterColumns.flatMap(col => {
            const operator = getDefaultOperator(col.type, col.toolbarFilter?.defaultOperator);
            const normalizedValue = utils.normalizeFilterValue({
                operator,
                value: col.toolbarFilter.defaultFilterValue
            });
            // Skip inserting toolbar filters where normalization produced an empty array,
            // which historically could result from legacy multi-select defaults (''/null).
            // An empty array often behaves like 'match none', so avoid adding it.
            if (Array.isArray(normalizedValue) && normalizedValue.length === 0) return [];
            return [{ field: col.field, operator, value: normalizedValue, type: col.type }];
        });

        if (toolbarFilters.length > 0) {
            setFilterModel(prev => ({
                ...prev,
                items: [...prev.items, ...toolbarFilters]
            }));
        }
        hasInitializedRef.current = true;
    }, [gridColumns, filterModel.items, hasRestoredListState]);


    // Logs which dep caused fetchData to be recreated. Enable with model.debug = true.
    useChangedDeps('fetchData', {
        hasStaticData, preferencesReady, paginationModelForFetch, buildUrl, model, backendApi,
        filterModelForFetch, baseFilters, id, assigned, available, selected,
        extraParams: requestExtraParams, sortModelForFetch, fetchColumns, parentFilters, additionalFilters, refreshKey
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
        if (model.joinColumn && id) {
            joinFilterItems.push({ field: model.joinColumn, operator: "is", type: "number", value: Number(id) });
        }
        if (Array.isArray(parentFilters)) {
            joinFilterItems.push(...parentFilters);
        }

        const mergedBaseFilters = Array.isArray(baseFilters) ? [...baseFilters] : [];
        // joinColumnAsParam sends the join value(s) as flat request params instead of where-clause filters.
        const joinParams = {};
        if (model.joinColumnAsParam) {
            joinFilterItems.forEach(({ field, value }) => { joinParams[field] = value; });
        } else {
            mergedBaseFilters.push(...joinFilterItems);
        }

        if (additionalFilters) {
            filters.items = [...(filters.items || []), ...additionalFilters];
        }

        const mergedExtraParams = {
            ...model.relationsParam,
            ...extraParams,
            ...requestExtraParams,
            ...joinParams,
        };

        if (assigned || available) {
            const selectedValue = Array.isArray(selected) ? selected.join(",") : (selected || '');
            mergedExtraParams[assigned ? "include" : "exclude"] = selectedValue || '0';
        }

        if (isPivotExport) {
            if (model.exportTemplate) {
                mergedExtraParams.template = model.exportTemplate;
            }
            if (model.configFileName) {
                mergedExtraParams.configFileName = model.configFileName;
            }
        }

        if (serverGroupField) {
            mergedExtraParams.rowGroupField = serverGroupField;
            if (groupAggregations && Object.keys(groupAggregations).length) {
                mergedExtraParams.rowGroupAggregations = groupAggregations;
            }
        }

        const isValidFilters = !filters.items.length || filters.items.every(item => "value" in item && item.value !== undefined);
        if (!isValidFilters) return;

        let signal = null;
        let controller = null;
        if (!isExportRequest) {
            if (fetchAbortControllerRef.current) {
                fetchAbortControllerRef.current.abort();
            }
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
        if (typeof onListParamsChangeRef.current === 'function') {
            onListParamsChangeRef.current(listParams);
        }
        apiRef.current.listParams = listParams;
        if (!isExportRequest) setIsLoading(true);
        try {
            let listParameters = { ...listParams, contentType, columns, signal };
            if (typeof model.beforeList === 'function') {
                listParameters = await model.beforeList({ ...listParameters, t: tTranslate, tOpts, exportKey }) || listParameters;
            }
            const result = await getList(listParameters);
            if (!isExportRequest && result !== undefined && fetchAbortControllerRef.current === controller) {
                if (result?.aborted) return;
                setData(result);
            }
        } catch (error) {
            if (error?.aborted || error?.name === 'AbortError' || controller?.signal?.aborted) return;
            const limitCode = SERVER_LIMIT_CODES[error?.code];
            if (limitCode) {
                // Server row limit (#78318): keep the rows already shown and say how to narrow them.
                snackbarRef.current.showMessage(resolveLimitMessage(limitCode, error.limit, translate), null, 'warning');
                return;
            }
            snackbarRef.current.showErrorCode(ERROR_CODES.DATA_LOAD_FAILED, tTranslate(error?.message, tOpts));
            if (!isExportRequest) {
                setData((prevData) => ({ ...prevData, records: [], recordCount: 0 }));
            }
        } finally {
            // react-doctor-disable-next-line no-loading-flag-reset-outside-finally -- Already in finally; a newer request owns its own loading flag.
            if (!isExportRequest && fetchAbortControllerRef.current === controller) setIsLoading(false);
        }
    }, [hasStaticData, preferencesReady, paginationModelForFetch, buildUrl, model, backendApi, filterModelForFetch, baseFilters, id, assigned, available, selected, requestExtraParams, sortModelForFetch, fetchColumns, parentFilters, additionalFilters, tTranslate, tOpts, translate, apiRef, serverGroupField, groupAggregations]);

    const openForm = useCallback(async ({ id, record = {}, mode }) => {
        if (setActiveRecord) {
            if (isStaticDataWithoutBackendApi) {
                snackbar.showErrorCode(ERROR_CODES.API_UNDEFINED);
                return;
            }
            try {
                const baseUrl = buildUrl(backendApi);
                const data = await getRecord({ id, api: baseUrl, model, parentFilters, where });
                setActiveRecord(data);
            } catch (error) {
                snackbar.showErrorCode(ERROR_CODES.LOAD_FAILED, tTranslate(error?.message, tOpts));
            }
            return;
        }
        let path = pathname;
        if (!path.endsWith("/")) {
            path += "/";
        }
        if (relationName) {
            path += `${encodeURIComponent(String(relationName))}/`;
        }
        if (mode === "copy") {
            path += "0-" + id;
        } else {
            path += id;
        }
        if (addUrlParamKey || preserveListState) {
            const currentParams = currentSearchParams();
            if (addUrlParamKey) {
                currentParams.set(addUrlParamKey, record[addUrlParamKey]);
            }
            // Carries the grid's committed ?ls= snapshot id forward; read from the ref, not just
            // the URL, since a just-triggered commitListState navigate may not have landed yet.
            if (preserveListState && listStateIdRef.current) {
                currentParams.set(LIST_STATE_PARAM, listStateIdRef.current);
            } else if (preserveListState) {
                // Reset-to-default clears the ref; drop any stale ?ls= left in the URL so
                // navigation doesn't resurrect an already-cleared snapshot id.
                currentParams.delete(LIST_STATE_PARAM);
            }
            if (addUrlParamKey || currentParams.has(LIST_STATE_PARAM)) {
                path += `?${currentParams.toString()}`;
            }
        }
        navigate(path);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [setActiveRecord, isStaticDataWithoutBackendApi, backendApi, model, parentFilters, where, pathname, relationName, addUrlParamKey, preserveListState, navigate, getRecord, buildUrl, snackbar, tTranslate, tOpts]);

    const handleDownload = useCallback(({ documentLink }) => {
        if (!documentLink) return;
        window.open(documentLink, '_blank', 'noopener,noreferrer');
    }, []);
    const onCellClickHandler = useCallback(async (cellParams, event, details) => {
        let action = (!disableCellRedirect && cellParams.field === model.linkColumn) ? actionTypes.Edit : null;
        if (!action && cellParams.field === constants.actions) {
            action = details?.action;
            if (!action) {
                const el = event.target.closest('button');
                if (el) {
                    action = el.dataset.action;
                }
            }
        }
        const { row: record } = cellParams;
        if (!isReadOnly) {
            if (onCellClick) {
                const result = await onCellClick({ cellParams, event, details });
                if (typeof result !== constants.boolean) {
                    return;
                }
            }
            const columnConfig = lookupMap[cellParams.field] || {};
            if (columnConfig.linkTo) {
                navigate({
                    pathname: template.replaceTags(columnConfig.linkTo, record)
                });
                return;
            }
            switch (action) {
                case actionTypes.Edit: {
                    if (model.getDetailPanelContent) {
                        const rowId = record[idProperty];
                        setRowPanelId(prevId => prevId === rowId ? null : rowId);
                        return;
                    }
                    if (!canOpenRecord) {
                        return;
                    }
                    return openForm({ id: record[idProperty], record });
                }
                case actionTypes.Copy:
                    if (!canCopy) return;
                    return openForm({ id: record[idProperty], mode: 'copy' });
                case actionTypes.Delete:
                    if (!canDelete) return;
                    setIsDeleting(true);
                    setRecord({ name: record[model.linkColumn], id: record[idProperty] });
                    break;
                case actionTypes.History:
                    // navigates to history screen, specifying the tablename, id of record and breadcrumb to render title on history screen.
                    return navigate(`${getApiEndpoint('history')}?tableName=${tableName}&id=${record[idProperty]}&breadCrumb=${searchParamKey ? new URLSearchParams(window.location.search).get(searchParamKey) : gridTitle}`);
                default: {
                    // Check if action matches any customAction and call its onClick if found
                    const foundCustomAction = customActions.find(ca => ca.action === action && typeof ca.onClick === constants.function);
                    if (foundCustomAction) {
                        foundCustomAction.onClick({ row: record, navigate });
                        return;
                    }
                    break;
                }
            }
        }
        if (action === actionTypes.Download) {
            handleDownload({ documentLink: record[documentField] });
        }
        const { row } = cellParams;
        const columnConfig = lookupMap[cellParams.field] || {};
        if (!columnConfig.linkTo) return;
        const historyObject = {
            pathname: template.replaceTags(columnConfig.linkTo, row)
        };
        if (model.addRecordToState) {
            historyObject.state = row;
        }
        navigate(historyObject);
    }, [disableCellRedirect, isReadOnly, canOpenRecord, canCopy, canDelete, onCellClick, lookupMap, model, idProperty, documentField, navigate, customActions, tableName, searchParamKey, gridTitle, getApiEndpoint, handleDownload, openForm]);

    const handleDelete = useCallback(async () => {
        if (!canDelete) return;
        if (isStaticDataWithoutBackendApi) {
            snackbar.showErrorCode(ERROR_CODES.API_UNDEFINED);
            return;
        }
        const baseUrl = buildUrl(backendApi);
        try {
            await deleteRecord({ id: record.id, api: baseUrl, model });
            snackbar.showMessage(tTranslate('Record Deleted Successfully.', tOpts));
            fetchData();
        } catch (error) {
            snackbar.showErrorCode(ERROR_CODES.DELETE_FAILED, tTranslate(error?.message, tOpts));
        } finally {
            setIsDeleting(false);
        }
    }, [canDelete, isStaticDataWithoutBackendApi, backendApi, record?.id, snackbar, model, fetchData, tTranslate, tOpts, buildUrl]);

    const clearError = useCallback(() => {
        setErrorMessage(null);
        setIsDeleting(false);
    }, []);

    const processRowUpdate = useCallback((updatedRow) => {
        if (typeof processRowUpdateProp === "function") {
            const pending = processRowUpdateProp(updatedRow, data);
            if (Renderer !== DataGridPremium && pending?.then) return pending.then(() => updatedRow);
        }
        return updatedRow;
    }, [processRowUpdateProp, data, Renderer]);

    const onCellDoubleClick = useCallback((event) => {
        const { row: record } = event;
        if (typeof onCellDoubleClickOverride === constants.function) {
            onCellDoubleClickOverride(event);
            return;
        }
        if (!isReadOnly && !isDoubleClicked && !disableCellRedirect && canOpenRecord) {
            openForm({ id: record[idProperty], record });
        }
        if (isReadOnly && model.rowRedirectLink) {
            const historyObject = {
                pathname: template.replaceTags(model.rowRedirectLink, record)
            };
            if (model.addRecordToState) {
                historyObject.state = record;
            }
            navigate(historyObject);
        }
        if (typeof onRowDoubleClick === constants.function) {
            onRowDoubleClick(event);
        }
    }, [onCellDoubleClickOverride, isReadOnly, isDoubleClicked, disableCellRedirect, canOpenRecord, openForm, idProperty, model.rowRedirectLink, model.addRecordToState, navigate, onRowDoubleClick]);

    const handleAddRecords = useCallback(async () => {
        if (!canAdd) return;
        if (rowSelectionModel.ids.size < 1) {
            snackbar.showErrorCode(ERROR_CODES.SELECT_AT_LEAST_ONE);
            return;
        }

        const selectedIds = Array.from(rowSelectionModel.ids);
        const recordMap = new Map((data.records || []).map(record => [record[idProperty], record]));
        let selectedRecords = selectedIds.map(id => ({ ...baseSaveData, ...recordMap.get(id) }));

        // If selectionUpdateKeys is defined, filter each record to only those keys
        if (Array.isArray(model.selectionUpdateKeys) && model.selectionUpdateKeys.length) {
            selectedRecords = selectedRecords.map(item =>
                Object.fromEntries(model.selectionUpdateKeys.map(key => [key, item[key]]))
            );
        }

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
                const message = result.info ? result.info : tTranslate('Record Added Successfully.', tOpts);
                snackbar.showMessage(message);
            }
        } catch (err) {
            snackbar.showErrorCode(ERROR_CODES.SAVE_FAILED, err?.message);
        } finally {
            setIsLoading(false);
            setRowSelectionModel({
                type: 'include',
                ids: new Set()
            });
            setShowAddConfirmation(false);
        }
    }, [canAdd, rowSelectionModel.ids, snackbar, data.records, idProperty, baseSaveData, selectionApi, backendApi, model, fetchData, tTranslate, tOpts, buildUrl]);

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
        if (typeof onAddOverride === constants.function) {
            onAddOverride();
        } else {
            openForm({ id: 0 });
        }
    }, [canAdd, selectionApi, snackbar, onAddOverride, openForm, rowSelectionModel.ids.size]);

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
        const selection = selectionModel || apiRef.current?.state?.rowSelection || { type: 'include', ids: new Set() };
        const allRowIds = apiRef.current ? apiRef.current.getAllRowIds() : [];
        if (selection.type === 'include') {
            return Array.from(selection.ids || []);
        }
        // exclude = all rows except excluded
        return allRowIds.filter(id => !(selection.ids || new Set()).has(id));
    }, [apiRef]);

    const handleRowSelectionModelChange = useCallback((selectionModel) => {
        let normalizedModel = selectionModel;
        if (selectionModel.type === 'exclude') {
            const selectedIds = getSelectedRowIds(selectionModel);
            normalizedModel = { type: 'include', ids: new Set(selectedIds) };
        }
        setRowSelectionModel(normalizedModel);
        onRowSelectionModelChangeProp?.(normalizedModel);
    }, [getSelectedRowIds, onRowSelectionModelChangeProp]);
    

    const updateAssignment = useCallback(({ unassign, assign }) => {
        const assignedValues = Array.isArray(selected) ? selected : (selected ? selected.split(',') : []);
        // Assigned ids are strings but row ids are numbers, so key everything as strings -
        // a Set would otherwise keep "12" and 12 as two separate entries
        const ids = new Set(assignedValues.map(String));
        (unassign || []).forEach(id => ids.delete(String(id)));
        (assign || []).forEach(id => ids.add(String(id)));
        const finalValues = [...ids];
        // Nothing changed: skip, else an equal-but-new value reloads both grids
        if (finalValues.join(',') === assignedValues.map(String).join(',')) return;
        onAssignChange(typeof selected === constants.string ? finalValues.join(',') : finalValues);
    }, [selected, onAssignChange]);

    const onAssign = useCallback(() => {
        updateAssignment({ assign: Array.from(rowSelectionModel.ids) });
    }, [updateAssignment, rowSelectionModel.ids]);

    const onUnassign = useCallback(() => {
        updateAssignment({ unassign: Array.from(rowSelectionModel.ids) });
    }, [updateAssignment, rowSelectionModel.ids]);

    const selectAll = useCallback(() => {
        const records = data.records || [];
        const currentCount = rowSelectionModel.ids.size;
        if (currentCount === records.length) {
            // If all records are selected, deselect all
            setRowSelectionModel({
                type: 'include',
                ids: new Set()
            });
        } else {
            // Select all records
            const allIds = records.map(record => record[idProperty]);
            setRowSelectionModel({
                type: 'include',
                ids: new Set(allIds)
            });
        }
    }, [rowSelectionModel, data.records, idProperty]);

    const getGridRowId = useCallback((row) => row[idProperty], [idProperty]);
    // Pages starting past the server's start limit are refused here with the same message the server's 400 gets (#78318).
    const handlePaginationModelChange = useCallback((nextModel) => {
        // Same rule as the server: a page past the first one may not end beyond listSizeLimit.
        const listLimit = data?.listSizeLimit;
        const start = nextModel.page * nextModel.pageSize;
        if (listLimit && start > 0 && start + nextModel.pageSize > listLimit) {
            snackbar.showMessage(resolveLimitMessage(ERROR_CODES.LIST_LIMIT_EXCEEDED, listLimit, translate), null, 'warning');
            return;
        }
        setPaginationModel(nextModel);
    }, [data?.listSizeLimit, snackbar, translate]);
    const handleExport = useCallback((e) => {
        const contentType = e.currentTarget?.dataset?.contentType || e.target?.dataset?.contentType;
        const isPivotExport = (e.currentTarget?.dataset?.isPivotExport || e.target?.dataset?.isPivotExport) === 'true';
        if (hasStaticData || localSortAndFilter) {
            if (contentType === 'text/csv') {
                apiRef.current?.exportDataAsCsv?.();
                return;
            }
            if (contentType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
                apiRef.current?.exportDataAsExcel?.();
                return;
            }
            return;
        }
        // The server reports its export limit with each list; it also rejects larger exports (#78318).
        const exportLimit = data?.maxRecordsLengthForExport ?? model.maxExportRecords ?? recordCounts;
        if (data?.recordCount > exportLimit) {
            snackbar.showMessage(resolveLimitMessage(ERROR_CODES.EXPORT_LIMIT_EXCEEDED, exportLimit, translate), null, 'warning');
            return;
        }
        const { orderedFields, columnVisibilityModel, lookup } = apiRef.current.state.columns;
        const hiddenColumns = Object.keys(columnVisibilityModel).filter(key => columnVisibilityModel[key] === false);

        const nonExportColumns = new Set(gridColumns.flatMap(col => col.exportable === false ? [col.field] : []));
        const hiddenColumnSet = new Set(hiddenColumns);

        const visibleColumns = orderedFields.filter(
            field => !nonExportColumns.has(field) && !hiddenColumnSet.has(field) && field !== '__check__' && field !== 'actions' && !gridGroupByColumnName.includes(field)
        );

        if (visibleColumns.length === 0) {
            snackbar.showMessage(tTranslate('You cannot export while all columns are hidden... please show at least 1 column before exporting', tOpts));
            return;
        }

        const columns = {};
        const gridColsLookup = Object.fromEntries(gridColumns.map(c => [c.field, c]));
        visibleColumns.forEach(field => {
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
                // Column unit, so a server-side export can apply the same conversion the grid shows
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
    }, [hasStaticData, localSortAndFilter, data?.recordCount, data?.maxRecordsLengthForExport, model.maxExportRecords, translate, apiRef, gridColumns, snackbar, fetchData, tTranslate, tOpts]);

    useEffect(() => {
        fetchData();
    }, [fetchData, refreshKey]);

    // Start recording user changes after layout and preference initialization settle.
    const listStateArmedRef = useRef(false);
    const listStateCommitTimerRef = useRef(null);
    useEffect(() => {
        if (!preserveListState || !preferencesReady) return undefined;
        const timer = setTimeout(() => { listStateArmedRef.current = true; }, 0);
        return () => clearTimeout(timer);
    }, [preserveListState, preferencesReady]);

    // Snapshots apiRef.exportState() wholesale so column order/width/pinning ride along automatically; rowSelectionModel and currentPreference aren't in exportState() so they're stapled on separately.
    const commitListState = useCallback(() => {
        if (!preserveListState || !listStateArmedRef.current || !apiRef.current) return;
        const id = listStateIdRef.current ?? (listStateIdRef.current = generateId());
        writeListState(id, {
            gridState: apiRef.current.exportState(),
            currentPreference,
            rowSelectionModel: { type: rowSelectionModel.type, ids: Array.from(rowSelectionModel.ids) }
        });
        const nextParams = currentSearchParams();
        nextParams.set(LIST_STATE_PARAM, id);
        navigate(`${pathname}?${nextParams.toString()}`, { replace: true });
    }, [preserveListState, apiRef, currentPreference, rowSelectionModel, navigate, pathname]);

    // Kept fresh every render so the event subscriptions below always call the latest closure.
    const commitListStateRef = useRef(commitListState);
    useLayoutEffect(() => { commitListStateRef.current = commitListState; }, [commitListState]);

    // Only commits once the user actually changes pagination/sort/filter/grouping/selection/preference - arming alone must not trigger this.
    useEffect(() => {
        commitListState();
        // eslint-disable-next-line react-hooks/exhaustive-deps -- commits only on the tracked list-state values changing, not on arming/commitListState identity
    }, [preserveListState, paginationModel, sortModel, filterModel, groupingModel, rowSelectionModel, currentPreference]);

    // Column order/width/visibility/pinning never touch React state, so catch them via apiRef events instead.
    useEffect(() => {
        if (!apiRef.current || !preserveListState) return undefined;

        const scheduleCommit = () => {
            clearTimeout(listStateCommitTimerRef.current);
            if (!listStateArmedRef.current) return;
            listStateCommitTimerRef.current = setTimeout(() => commitListStateRef.current(), 50);
        };

        const unsubscribers = [
            'columnVisibilityModelChange',
            'columnOrderChange',
            'columnWidthChange',
            'pinnedColumnsChange'
        ].map((eventName) => apiRef.current.subscribeEvent(eventName, scheduleCommit));

        return () => {
            unsubscribers.forEach((unsubscribe) => unsubscribe());
            clearTimeout(listStateCommitTimerRef.current);
        };
    }, [apiRef, preserveListState]);

    useEffect(() => {
        if (props.isChildGrid || forAssignment || !updatePageTitle) {
            return;
        }
        setPageTitle({ icon: "", titleHeading: model.pageTitle || model.title, title: model.title });
        return () => {
            setPageTitle(null);
        };
    }, [setPageTitle, model.pageTitle, model.title, props.isChildGrid, forAssignment, updatePageTitle]);

    const updateFilters = useCallback((e) => {
        const { items } = e;
        const updatedItems = items.map(item => {
            const { field, operator, value } = item;
            const column = gridColumns.find(col => col.field === field) || {};
            const isNumber = column.type === constants.Number;

            // Handle operators that do not require a value
            if (NO_VALUE_OPERATORS.includes(operator)) {
                return { ...item, value: null };
            }

            if ((emptyIsAnyOfOperatorFilters.includes(operator)) || (isNumber && !isNaN(value)) || (!isNumber)) {
                const isKeywordField = isElasticScreen && gridColumns.filter(element => element.field === field)[0]?.isKeywordField;
                if (isKeywordField) {
                    item.filterField = `${item.field}.keyword`;
                }
                return { ...item };
            }
            // undefined, not null: MUI's number-column valueParser reads null as 0, which applies a
            // live "= 0" filter and empties a client-filtered grid before any value is typed.
            return { ...item, value: isNumber ? undefined : value };
        });
        const filteredItems = updatedItems.filter(item => !(item.operator === 'isAnyOf' && Array.isArray(item.value) && item.value.length === 0));
        setFilterModel({ ...e, items: filteredItems });
    }, [gridColumns, emptyIsAnyOfOperatorFilters, isElasticScreen, setFilterModel]);

    const updateSort = useCallback((e) => {
        if (e[0]) {
            if (gridGroupByColumnName.includes(e[0].field)) {
                snackbar.showMessage(tTranslate('Group By is applied on the same column, please remove it in order to apply sorting.', tOpts));
                return;
            }
        }
        const sort = e.map((ele) => {
            const column = gridColumns.find(element => element.field === ele.field) || {};
            return { ...ele, filterField: resolveRequestField(ele.field, column, isElasticScreen) };
        });
        setSortModel(sort);
    }, [gridColumns, isElasticScreen, setSortModel, snackbar, tTranslate, tOpts]);

    const pageTitle = title || model.gridTitle || model.title;
    const breadCrumbs = searchParamKey
        ? [{ text: searchParams.get(searchParamKey) || pageTitle }]
        : [{ text: pageTitle }];

    const handleDetailPanelExpanded = useCallback((ids) => {
        setRowPanelId(ids.size > 0 ? [...ids].pop() : null);
    }, []);

    const getDetailPanelContent = useCallback((params) => {
        if (typeof model.getDetailPanelContent === 'function') {
            return model.getDetailPanelContent({
                ...params,
                onRefresh: () => {
                    // Close the expanded panel and refresh data
                    setRowPanelId(null);
                    fetchData();
                },
                t: tTranslate,
                tOpts
            });
        }
        return null;
    }, [model, fetchData, tTranslate, tOpts]);

    const localeText =
        useMemo(() => ({
            filterValueTrue: tTranslate('Yes', tOpts),
            filterValueFalse: tTranslate('No', tOpts),
            noRowsLabel: tTranslate('No data', tOpts),
            footerTotalRows: `${tTranslate('Total rows', tOpts)}:`,
            MuiTablePagination: {
                labelRowsPerPage: tTranslate('Rows per page', tOpts),
                labelDisplayedRows: ({ from, to, count }) => `${from}–${to} ${tTranslate('of', tOpts)} ${count}`,
            },
            toolbarQuickFilterPlaceholder: tTranslate(model?.searchPlaceholder || 'Search...', tOpts),
            toolbarColumns: tTranslate('Columns', tOpts),
            toolbarFilters: tTranslate('Filters', tOpts),
            toolbarExport: tTranslate('Export', tOpts),
            filterPanelAddFilter: tTranslate('Add filter', tOpts),
            filterPanelRemoveAll: tTranslate('Remove all', tOpts),
            filterPanelDeleteIconLabel: tTranslate('Delete', tOpts),
            filterPanelColumns: tTranslate('Columns', tOpts),
            filterPanelOperator: tTranslate('Operator', tOpts),
            filterPanelValue: tTranslate('Value', tOpts),
            filterPanelInputLabel: tTranslate('Value', tOpts),
            filterPanelInputPlaceholder: tTranslate('Filter value', tOpts),
            columnMenuLabel: tTranslate('Menu', tOpts),
            columnMenuShowColumns: tTranslate('Show columns', tOpts),
            columnMenuManageColumns: tTranslate('Manage columns', tOpts),
            columnMenuFilter: tTranslate('Filter', tOpts),
            columnMenuHideColumn: tTranslate('Hide column', tOpts),
            columnMenuManagePivot: tTranslate('Manage pivot', tOpts),
            toolbarColumnsLabel: tTranslate('Select columns', tOpts),
            toolbarExportLabel: tTranslate('Export', tOpts),
            pivotDragToColumns: tTranslate('Drag here to pivot by', tOpts),
            pivotDragToRows: tTranslate('Drag here to group by', tOpts),
            pivotDragToValues: tTranslate('Drag here to create values', tOpts),
            pivotColumns: tTranslate('Pivot columns', tOpts),
            pivotRows: tTranslate('Row groups', tOpts),
            pivotValues: tTranslate('Values', tOpts),
            pivotMenuRows: tTranslate('Rows', tOpts),
            pivotMenuColumns: tTranslate('Columns', tOpts),
            pivotMenuValues: tTranslate('Values', tOpts),
            pivotToggleLabel: tTranslate('Pivot', tOpts),
            pivotSearchControlPlaceholder: tTranslate('Search pivot columns', tOpts),
            columnMenuUnsort: tTranslate('Unsort', tOpts),
            columnMenuSortAsc: tTranslate('Sort by ascending', tOpts),
            columnMenuSortDesc: tTranslate('Sort by descending', tOpts),
            columnMenuUnpin: tTranslate('Unpin', tOpts),
            columnsPanelTextFieldLabel: tTranslate('Find column', tOpts),
            columnsPanelTextFieldPlaceholder: tTranslate('Column title', tOpts),
            columnsPanelHideAllButton: tTranslate('Hide all', tOpts),
            columnsPanelShowAllButton: tTranslate('Show all', tOpts),
            pinToLeft: tTranslate('Pin to left', tOpts),
            pinToRight: tTranslate('Pin to right', tOpts),
            unpin: tTranslate('Unpin', tOpts),
            filterValueAny: tTranslate('any', tOpts),
            filterOperatorIs: tTranslate('is', tOpts),
            filterOperatorNot: tTranslate('is not', tOpts),
            filterOperatorIsAnyOf: tTranslate('is any of', tOpts),
            filterOperatorContains: tTranslate('contains', tOpts),
            filterOperatorDoesNotContain: tTranslate('does not contain', tOpts),
            filterOperatorEquals: tTranslate('equals', tOpts),
            filterOperatorDoesNotEqual: tTranslate('does not equal', tOpts),
            filterOperatorStartsWith: tTranslate('starts with', tOpts),
            filterOperatorEndsWith: tTranslate('ends with', tOpts),
            filterOperatorIsEmpty: tTranslate('is empty', tOpts),
            filterOperatorIsNotEmpty: tTranslate('is not empty', tOpts),
            filterOperatorAfter: tTranslate('is after', tOpts),
            filterOperatorOnOrAfter: tTranslate('is on or after', tOpts),
            filterOperatorBefore: tTranslate('is before', tOpts),
            filterOperatorOnOrBefore: tTranslate('is on or before', tOpts),
            toolbarFiltersTooltipHide: tTranslate('Hide filters', tOpts),
            toolbarFiltersTooltipShow: tTranslate('Show filters', tOpts),

            //filter textfield labels
            headerFilterOperatorContains: tTranslate('contains', tOpts),
            headerFilterOperatorEquals: tTranslate('equals', tOpts),
            headerFilterOperatorStartsWith: tTranslate('starts with', tOpts),
            headerFilterOperatorEndsWith: tTranslate('ends with', tOpts),
            headerFilterOperatorIsEmpty: tTranslate('is empty', tOpts),
            headerFilterOperatorIsNotEmpty: tTranslate('is not empty', tOpts),
            headerFilterOperatorAfter: tTranslate('is after', tOpts),
            headerFilterOperatorOnOrAfter: tTranslate('is on or after', tOpts),
            headerFilterOperatorBefore: tTranslate('is before', tOpts),
            headerFilterOperatorOnOrBefore: tTranslate('is on or before', tOpts),
            headerFilterOperatorIs: tTranslate('is', tOpts),
            'headerFilterOperator=': tTranslate('equals', tOpts),
            'headerFilterOperator!=': tTranslate('does not equal', tOpts),
            'headerFilterOperator>': tTranslate('greater than', tOpts),
            'headerFilterOperator>=': tTranslate('greater than or equal to', tOpts),
            'headerFilterOperator<': tTranslate('less than', tOpts),
            'headerFilterOperator<=': tTranslate('less than or equal to', tOpts),
            columnsManagementSearchTitle: tTranslate('Search', tOpts),
            columnsManagementNoColumns: tTranslate('No columns', tOpts),
            paginationRowsPerPage: tTranslate('Rows per page', tOpts),
            paginationDisplayedRows: ({ from, to, count }) => `${from}–${to} ${tTranslate('of', tOpts)} ${count}`,
            toolbarQuickFilterLabel: tTranslate('Search', tOpts),
            toolbarFiltersTooltipActive: (count) => {
                const key = count === 1 ? 'active filter' : 'active filters';
                return `${count} ${tTranslate(key, tOpts)}`;
            },
            columnHeaderSortIconLabel: tTranslate('Sort', tOpts),
            filterPanelOperatorAnd: tTranslate('And', tOpts),
            filterPanelOperatorOr: tTranslate('Or', tOpts),
            noResultsOverlayLabel: tTranslate('No results found', tOpts),
            columnHeaderFiltersTooltipActive: (count) => {
                const key = count === 1 ? 'active filter' : 'active filters';
                return `${count} ${tTranslate(key, tOpts)}`;
            },
            detailPanelToggle: tTranslate('Detail panel toggle', tOpts),
            checkboxSelectionHeaderName: tTranslate('Checkbox selection', tOpts),
            columnsManagementShowHideAllText: tTranslate('Show/Hide all', tOpts),
            noColumnsOverlayLabel: tTranslate('No columns', tOpts),
            noColumnsOverlayManageColumns: tTranslate('Manage columns', tOpts),
            columnsManagementReset: tTranslate('Reset', tOpts),
            groupColumn: (name) => `${tTranslate('Group by', tOpts)} ${name}`,
            unGroupColumn: (name) => `${tTranslate('Ungroup', tOpts)} ${name}`,
            footerRowSelected: (count) => {
                const key = count === 1 ? 'item selected' : 'items selected';
                return `${count.toLocaleString()} ${tTranslate(key, tOpts)}`;
            },
            aggregationFunctionLabelSum: tTranslate("Sum", tOpts),
            aggregationFunctionLabelAvg: tTranslate("Avg", tOpts),
            aggregationFunctionLabelMin: tTranslate("Min", tOpts),
            aggregationFunctionLabelMax: tTranslate("Max", tOpts),
            aggregationFunctionLabelSize: tTranslate("Size", tOpts),
            aggregationMenuItemHeader: tTranslate("Aggregation", tOpts),
        }), [tTranslate, tOpts, model?.searchPlaceholder]);

    const slotProps = useMemo(() => ({
        headerFilterCell: { showClearIcon: true },
        toolbar: {
            canEdit,
            serverGroupField,
            resolveFilterOperators: column => resolveFilterOperators({ column, overrides: column }),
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
        panel: {
            placement: "bottom-end"
        },
        pagination: {
            backIconButtonProps: {
                title: tTranslate('Go to previous page', tOpts),
                'aria-label': tTranslate('Go to previous page', tOpts),
            },
            nextIconButtonProps: {
                title: tTranslate('Go to next page', tOpts),
                'aria-label': tTranslate('Go to next page', tOpts),
            },
        },
        columnsManagement: {
            getTogglableColumns
        }
    }), [canEdit, serverGroupField, model, data, currentPreference, hasRestoredListState, preferences, reloadPreferences, isReadOnly, canAdd, canDelete, forAssignment, showAddIcon, onAdd, selectionApi, rowSelectionModel, selectAll, available, onAssign, assigned, onUnassign, effectivePermissions, clearFilters, handleExport, preferenceKey, apiRef, gridColumns, tTranslate, tOpts, idProperty, filterModel, setFilterModel, onPreferenceChange, onResetToDefault, toolbarItems, props.headerActions, customExportOptions, hasStaticData, localSortAndFilter, disablePagination, getTogglableColumns]);

    // Mount with model defaults so the reset baseline is independent of saved layouts.
    const initialState = useMemo(() => ({
        columns: {
            columnVisibilityModel: isServerGrouping
                ? { ...visibilityModel, [TREE_DATA_GROUPING_FIELD]: Boolean(serverGroupField) }
                : visibilityModel
        },
        pinnedColumns
    }), [visibilityModel, pinnedColumns, isServerGrouping, serverGroupField]);

    // initialState only applies on mount - keep the auto tree/group column's visibility in sync with serverGroupField on later renders too.
    useEffect(() => {
        if (!apiRef.current || !isServerGrouping) return;
        apiRef.current.setColumnVisibility(TREE_DATA_GROUPING_FIELD, Boolean(serverGroupField));
    }, [apiRef, isServerGrouping, serverGroupField]);

    const slots = useMemo(() => ({
        headerFilterMenu: false,
        toolbar: CustomToolbar,
        footer: Footer
    }), []);

    const gridSxProps = useMemo(() => [
        ...(Array.isArray(propsSx) ? propsSx : propsSx ? [propsSx] : []),
        ...(hasChildGrids ? [{
            '& .child-grid-selected-row': { backgroundColor: 'action.selected' },
            '& .child-grid-selected-row:hover': { backgroundColor: 'action.selected' }
        }] : [])
    ], [propsSx, hasChildGrids]);
    const outerBoxStyle = gridStyle || (hasChildGrids ? CHILD_GRIDS_FILL_STYLE : customStyle);

    const mainGridElement = (
        <Box style={outerBoxStyle}>
            {/* height: '100%' only takes effect when outerBoxStyle gives this a definite-height parent (e.g. a flex:1, minHeight:0 wrapper); otherwise the 80vh cap behaves as before. */}
            {/* With child grids the surrounding container already bounds the height, and the cap would
                stop the grid from claiming the space freed by collapsing them. */}
            <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', maxHeight: hasChildGrids ? 'none' : '80vh' }}>
                <Renderer
                    {...gridProps}
                    sx={gridSxProps}
                    headerFilters={showHeaderFilters}
                    unstable_headerFilters={showHeaderFilters} //for older versions of mui
                    checkboxSelection={forAssignment || !!model.checkboxSelection}
                    loading={!data.records || isLoading}
                    className="pagination-fix"
                    onCellClick={onCellClickHandler}
                    onCellDoubleClick={onCellDoubleClick}
                    columns={gridColumns}
                    paginationModel={paginationModel}
                    pageSizeOptions={constants.pageSizeOptions}
                    onPaginationModelChange={handlePaginationModelChange}
                    pagination={!disablePagination}
                    rowCount={rowCount}
                    rows={gridRows}
                    sortModel={sortModel}
                    paginationMode={paginationMode}
                    sortingMode={sortAndFilterMode}
                    filterMode={sortAndFilterMode}
                    processRowUpdate={processRowUpdate}
                    keepNonExistentRowsSelected
                    onSortModelChange={updateSort}
                    onFilterModelChange={updateFilters}
                    rowSelectionModel={rowSelectionModel}
                    onRowSelectionModelChange={handleRowSelectionModelChange}
                    filterModel={filterModel}
                    getRowId={getGridRowId}
                    onRowClick={handleChildRowClick}
                    slots={slots}
                    slotProps={slotProps}
                    hideFooterSelectedRowCount={rowsSelected}
                    density="compact"
                    disableDensitySelector={true}
                    apiRef={apiRef}
                    disableAggregation={gridProps?.disableAggregation ?? model?.disableAggregation ?? true}
                    disableRowGrouping={!clientRowGroupingEnabled}
                    disableRowSelectionOnClick={disableRowSelectionOnClick}
                    disablePivoting={disablePivoting}
                    filterDebounceMs={debounceTimeOut}
                    initialState={initialState}
                    {...(enableRowDetailPanel && {
                        getDetailPanelContent,
                        detailPanelExpandedRowIds,
                        onDetailPanelExpandedRowIdsChange: handleDetailPanelExpanded,
                        // MUI only renders a detail panel while its row is in the virtualization window,
                        // so scrolling past an open panel remounts its form and reloads the record.
                        disableVirtualization: gridProps?.disableVirtualization || rowPanelId !== null
                    })}
                    localeText={localeText}
                    showToolbar={showToolbar}
                    columnHeaderHeight={columnHeaderHeight}
                    hideFooter={!showFooter}
                    {...(isServerGrouping ? {
                        treeData: true,
                        getTreeDataPath,
                        groupingColDef
                    } : {
                        rowGroupingModel: activeGroupingFields,
                        onRowGroupingModelChange: setGroupingModel
                    })}
                    getRowClassName={getRowClassNameWithChildSelection}
                    columnGroupingModel={columnGroupingModel}
                />
            </Box>
            {errorMessage && (<DialogComponent open={!!errorMessage} onConfirm={clearError} onCancel={clearError} title="Info" hideCancelButton={true} > {errorMessage}</DialogComponent>)
            }
            {isDeleting && !errorMessage && (
                <DialogComponent open={isDeleting} onConfirm={handleDelete} onCancel={() => setIsDeleting(false)} title={tTranslate("Confirm Delete", tOpts)} okText={tTranslate("Ok", tOpts)} cancelText={tTranslate("Cancel", tOpts)}>
                    <DeleteContentText>
                        {tTranslate("Are you sure you want to delete", tOpts)} {record.name && <Tooltip style={{ display: "inline" }} title={record.name} arrow>
                            {record.name.length > 30 ? `${record.name.slice(0, 30)}...` : record.name}
                        </Tooltip>} ?
                    </DeleteContentText>
                </DialogComponent>)}
            {showAddConfirmation && (
                <DialogComponent
                    open={showAddConfirmation}
                    onConfirm={handleAddRecords}
                    onCancel={() => setShowAddConfirmation(false)}
                    title={tTranslate("Confirm Add", tOpts)}
                    okText={tTranslate("Ok", tOpts)}
                    cancelText={tTranslate("Cancel", tOpts)}
                >
                    <DeleteContentText>
                        {tTranslate("Are you sure you want to add", tOpts)} {rowSelectionModel.ids.size} {tTranslate("records", { count: rowSelectionModel.ids.size, ...tOpts })}?
                    </DeleteContentText>
                </DialogComponent>
            )}
        </Box>
    );

    return (
        <>
            {showPageTitle !== false && <PageTitle navigate={navigate} showBreadcrumbs={!hideBreadcrumb && !hideBreadcrumbInGrid}
                breadcrumbs={breadCrumbs} enableBackButton={navigateBack} breadcrumbColor={breadcrumbColor} model={model} />}
            {hasChildGrids ? (
                <Box
                    ref={splitContainerRef}
                    // overflow hidden so a rounding error in the split can never spill out of the
                    // fixed height and put a scrollbar on the whole page - each grid scrolls itself.
                    sx={{ display: 'flex', flexDirection: 'column', height: childGridsContainerHeight, overflow: 'hidden', ...(isResizingSplit && { userSelect: 'none' }) }}
                >
                    <Box sx={{ flex: 1, minHeight: PARENT_GRID_MIN_HEIGHT, display: 'flex', flexDirection: 'column' }}>
                        {mainGridElement}
                    </Box>
                    <SplitResizer
                        onResizeStart={handleSplitResizeStart}
                        onResize={handleSplitResize}
                        onResizeEnd={handleSplitResizeEnd}
                        label={tTranslate('Resize child grids', tOpts)}
                    />
                    {/* maxHeight keeps the parent grid's floor (and the handle's own height) intact when
                        the window resizes, without re-clamping the dragged height on every resize. */}
                    <Box
                        ref={childPanelRef}
                        sx={{
                            flex: '0 0 auto',
                            height: childPanelHeight ?? CHILD_GRIDS_DEFAULT_HEIGHT,
                            minHeight: CHILD_GRIDS_MIN_HEIGHT,
                            maxHeight: `calc(100% - ${CHILD_GRIDS_RESERVED_HEIGHT}px)`,
                            display: 'flex',
                            flexDirection: 'column',
                            overflow: 'hidden',
                            bgcolor: 'background.paper'
                        }}
                    >
                        <model.ChildGrids
                            parent={selectedChildRow}
                            relationFilters={childRelationFilters}
                            childGridStyle={CHILD_GRIDS_FILL_STYLE}
                            disableCellRedirect
                            collapsed={childGridsCollapsed}
                            onExpandRequest={expandChildGrids}
                            emptyMessage={tTranslate('Please select a record to see its details', tOpts)}
                            tTranslate={tTranslate}
                            tOpts={tOpts}
                            sx={propsSx}
                            {...props.childGridProps}
                        />
                    </Box>
                </Box>
            ) : mainGridElement}
        </>
    );
}, areEqual);

export default GridBase;

const renderersCache = new Map();

const renderers = {
    number: function ({ precision = 2, ifNaN = '-', prefix = '', suffix = '' } = {}) {
        const key = `number.${precision}:${ifNaN}:${prefix}:${suffix}`;
        if (!renderersCache.has(key)) {
            // react-doctor-disable-next-line js-hoist-intl -- already cached below, keyed on precision/prefix/suffix; can't hoist to module scope since those vary per column
            const numberFormat = new Intl.NumberFormat(undefined, { minimumFractionDigits: precision, maximumFractionDigits: precision });
            const formatter = function (value) {
                if (value === null || value === undefined || value === '') {
                    return ifNaN;
                }
                const numericValue = Number(value);
                if (isNaN(numericValue)) {
                    return ifNaN;
                }
                return `${prefix}${numberFormat.format(numericValue)}${suffix}`;
            }
            renderersCache.set(key, formatter);
        }
        return renderersCache.get(key);
    },
    stringWithDefaultOnEmpty: function (defaultValue = '') {
        const key = `stringWithDefaultOnEmpty:${defaultValue}`;
        if (!renderersCache.has(key)) {
            const formatter = function (value) {
                if (value === null || value === undefined || value === '') {
                    return defaultValue;
                }
                return value;
            }
            renderersCache.set(key, formatter);
        }
        return renderersCache.get(key);
    }
}

export { renderers, withMultiValueTagInput };
