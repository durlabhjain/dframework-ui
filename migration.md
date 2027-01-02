# Breaking changes

## Column validation: `context.z` has the common builders only

`context.z` in a column's `validate` and `applyCustomValidation` used to be the whole Zod object, which put every Zod language in the consumer's startup bundle. It now has `any`, `array`, `boolean`, `coerce`, `custom`, `date`, `enum`, `literal`, `number`, `object`, `preprocess`, `record`, `string`, `union` and `unknown`. For anything else, import `z` from `zod` in the model.

## Form: Save stays on the page, Save & Close returns to the list

Forms used to leave for the list after every successful save. They now keep the
record open, and a second button, **Save & Close**, does what Save used to do.

- A new record no longer has to be reopened by hand: Save routes the form to the
  saved record, so its tabs, child grids and relations become available at once.
- "Save & Close" is only offered when the form has a list to return to, so a
  detail panel and a model with `navigateBack: false` are unchanged.
- A custom `Layout` that submits through `form.submitForm()` keeps the form
  open. To close it instead, call the `handleSubmit` prop as
  `handleSubmit(null, { close: true })` - which is what the stepped layout's
  Finish button does.
- Models whose save endpoint does not answer with the saved record (`data`,
  `record`, or the record itself, keyed by `idProperty`, `Id` or `id`) can
  supply `getSavedRecordId(response)` so a new record still reopens on its id.
  Without an id in the answer, Save returns to the list.

## Version 3.0.0 - Mantine, TanStack and Zod

Migrate the application together with this version. To roll back, revert the framework pin and the application callbacks together.

### Peer dependencies

- Remove: `@mui/material`, `@mui/icons-material`, `@mui/x-data-grid-premium`, `@mui/x-date-pickers`, `@mui/x-tree-view`, `@emotion/react`, `@emotion/styled`, `@base-ui/react`, `formik`, `yup`.
- Add: `@mantine/core`, `@mantine/dates`, `@mantine/hooks`, `@tabler/icons-react`, `@tanstack/react-form`, `@tanstack/react-table`, `@tanstack/react-virtual`, `zod`, and the optional `@tanstack/react-query` (for `/lookups`) and `@tanstack/charts` (for `/charts`). Use the ranges in `package.json`.
- Import `@mantine/core/styles.layer.css` and `@mantine/dates/styles.layer.css` once in the host and mount `FrameworkProvider` above the app.

### Forms: `formik` is now `form`

- Layouts, field components, column callbacks and `beforeSubmit` receive `form` instead of `formik`. Read `form.values`, `form.errors`, `form.touched` and `form.dirty`; write with `form.setFieldValue(name, value)` or `form.setValues(record)`. The TanStack Form instance is `form.api`.
- A field name is a record key. A name containing `.` or `[n]` is stored under that exact key, and a function value is stored as a value.
- `column.onChange` receives `{ form, value, options, t, tOpts }`. There is no `event`: use `value`, which keeps its original type.
- `column.disabled` as a function receives one argument: the form (`values`, `errors`, ...) with `form`, `formik` (the same form) and `isAdd` added. `disabled: form => ...`, `disabled: ({ form }) => ...` and `disabled: ({ isAdd, formik }) => ...` all work. It is called for every field type.
- `column.readOnly` as a function receives `{ form }`.
- Validation runs on every change, not only on blur or submit. A field shows its error once it is touched.
- A mounted form follows changed initial values (`baseSaveData`, `model.initialValues`, values pushed through the layout's `onChange`). An unedited form takes them whole. An edited form takes only the changed keys the user has not edited.
- `number` columns are saved as a number or `null`.
- A single select keeps its value when the selected option is picked again. Use the clear button to empty it.
- A date field ignores typed text that does not match its display format and restores the last date on blur.

### Validation: Yup is now Zod 4

- `UiModel.getValidationSchema()` returns a Zod object. Replace `validate`/`validateSync` with `parseAsync`/`parse` or `safeParseAsync`/`safeParse`, and read `error.issues` with `issue.path`.
- `model.validationSchema` overrides must be Zod schemas. A field override replaces the generated rules of that field.
- Column `validate(config, context)` and `applyCustomValidation(config, context)` receive and return a Zod schema. `context.z` has the common Zod builders (it was `context.yup`). Use `config.refine(...)` for one field and `context.check(message, (value, record) => ...)` for a rule that reads other fields; the predicate may return a specific message.
- Schema transforms are for validation only. The save callback receives the form values, with strings trimmed and numbers coerced.
- Empty values, as before this version: an `email` or `password` column rejects `''` and `null` even when it is not required (`'******'` still passes for an unchanged saved password). A `string` column with `min` rejects `''` but accepts `null`. A `fileUpload` column rejects `null`. A record without the key passes these rules; a missing required key reports the translated required message.

### Styling: `sx` is now `style` and `className`

- Replace `sx` with `style` for CSS properties and `className` for selectors, on `Form` (`style`), `GridBase` (`gridStyle`, `childGridClassName`) and `Typography`.
- Remote select `getOptionSx` is now `getOptionStyle` and returns React CSS properties.
- `DialogComponent`: see "Version 3 dialog changes" below.
- `fileUpload` columns can set `uploadEndpoint`, `mediaEndpoint`, `groupField`, `associationField` and `associationParam`. The defaults are the earlier fixed names. Its labels and the `dayRadio` labels go through the model translator; add the English text as keys if the translator does not return unknown keys unchanged.

### Removed exports

| Removed | Use instead |
| --- | --- |
| `MuiTypography` | `Typography` (same component). `noWrap`, `gutterBottom` and `color` are mapped; `sx` is ignored. |
| `surface`, `Panel` | Mantine `Box` with `style`, style props (`p`, `m`, `c`, `bg`, `w`, ...) and `className`. |
| `ColumnLayout` | Mantine `Grid` and `Grid.Col` (`span={{ base: 12, sm: 6 }}`, `span="auto"` to grow), or `Flex`/`Group`/`Stack`. |
| `colorFor` | Mantine colour names (`red`, `blue`, ...) and the `--df-*` and `--mantine-*` CSS variables. |
| `textSize` | Mantine `fz` (`xs` to `xl`, `h1` to `h6`). |
| `tint` | CSS `color-mix(in srgb, <color> <percent>, transparent)` or Mantine `alpha()`. |

The `rules` prop and its MUI names (`primary.main`, `text.secondary`, `bgcolor`, numeric spacing) are gone with them.

### Grid

- See [Grid migration](docs/GridParity.md) for the renderer contract.
- Grids with static rows or `localSortAndFilter` export CSV and Excel in the browser. Other grids use the server export request.

## Version 2.0.0 - Major Version Breaking Changes

### Removed Backward Compatibility

The framework has removed backward compatibility aliases and the dispatch pattern. This is a major version release with breaking changes.

#### Breaking Changes:

1. **Removed FrameworkProvider and useFramework aliases**
   - `FrameworkProvider` alias removed - use `StateProvider` directly
   - `useFramework` alias removed - use `useStateContext` directly
   - Single provider pattern required

   ```js
   // Required setup
   import { SnackbarProvider, StateProvider } from "@durlabh/dframework-ui";
   
   <SnackbarProvider>
     <StateProvider apiEndpoints={{ default: 'http://localhost:3000/api' }}>
       {/* Your app */}
     </StateProvider>
   </SnackbarProvider>
   ```

2. **Removed dispatchData**
   - `dispatchData` function removed from StateProvider
   - All components must use direct setter methods
   - No more Redux-style action dispatch

   **Migration:**
   ```js
   // Old (no longer works)
   const { dispatchData } = useStateContext();
   dispatchData({ type: 'PAGE_TITLE_DETAILS', payload: { title: 'My Page' } });
   dispatchData({ type: 'USER_DATA', payload: userData });
   dispatchData({ type: 'OPEN_MODAL', payload: { status: true } });
   
   // New (required)
   const { setPageTitle, setUserData, setModal } = useStateContext();
   setPageTitle({ title: 'My Page' });
   setUserData(userData);
   setModal({ status: true });
   ```

3. **Removed dispatch/action pattern entirely**
   - All action-based APIs have been removed from `StateProvider`
   - Legacy action aliases removed: `OPEN_MODAL`, `PAGE_TITLE_DETAILS`, `USER_DATA`
   - No action types are supported (including `SET_MODAL`, `SET_PAGE_TITLE`, `SET_USER_DATA`)
   - Use direct setter methods instead (see section 2 above):
     - `setModal({ status: true })` instead of any dispatch-based modal updates
     - `setPageTitle({ title: 'My Page' })` instead of any dispatch-based title updates
     - `setUserData(userData)` instead of any dispatch-based user data updates

4. **StateProvider State Restructured**
   - **Removed component-specific state** (now local to components):
     - `dataForm` (form mode) - now determined from URL pattern
     - `gridSettings` - managed locally in Grid
     - `preferences`, `currentPreference`, `totalPreferences` - managed in GridPreference
     - `filtersInHeader` - managed locally in Grid
     - `getLocal` - removed
   
   - **Renamed app-level state fields**:
     - `dataLocalization` → `locale`
     - `pageTitleDetails` → `pageTitle`
     - `getUserData` → `userData`

5. **Meaningful Method Names** (No more dispatch actions)
   - **New direct setter methods**:
     - `setLocale(locale)` - Set application locale
     - `setDateTimeFormat(format)` - Set date/time format
     - `setPageTitle(title)` - Set page title
     - `setModal(modal)` - Set modal state
     - `setPageBackButton(button)` - Set back button
     - `setUserData(userData)` - Set user data
     - `setTimeZone(timeZone)` - Set timezone

6. **Form Mode Detection**
   - Form mode no longer uses global state
   - Copy mode detected from URL pattern: `/path/0-{sourceId}`
   - Normal edit mode: `/path/{id}`

7. **Loader Management**
   - **Simplified loader management** - no counter, simple on/off
   - Loader is managed by the **calling component** (Grid, Form), not by the CRUD helper functions
   - CRUD helpers (getList, getRecord, saveRecord, deleteRecord, getLookups) are pure data functions — they return data or throw errors, with no loader side effects
   - The calling component sets the loader on before calling a CRUD function and clears it in a finally block
   - httpRequest is a pure HTTP transport layer without loader management

   ```js
   // Calling component manages loader around CRUD calls
   setIsLoading(true);
   try {
     const data = await getList({ model, gridColumns, page, pageSize });
     setData(data);
   } finally {
     setIsLoading(false); // Always hidden, even on errors
   }

   // Custom operations - same pattern
   setIsLoading(true);
   try {
     await asyncOperation1();
     await asyncOperation2();
   } finally {
     setIsLoading(false);
   }
   ```

8. **State Management**
   - Uses individual useState calls for simplicity (no useReducer)
   - Direct setter methods only - no dispatch pattern

9. **API Endpoints Keys**
  - File upload and media now use `upload` and `media` keys in `apiEndpoints`
  - Remove legacy keys like `uploadApi` and `mediaApi`

#### Migration Guide:

**Step 1: Update Provider Setup**

```js
// Old
<SnackbarProvider>
  <FrameworkProvider>
    <StateProvider apiEndpoints={...}>
      <App />
    </StateProvider>
  </FrameworkProvider>
</SnackbarProvider>

// New (required)
<SnackbarProvider>
  <StateProvider apiEndpoints={...}>
    <App />
  </StateProvider>
</SnackbarProvider>
```
---

**Step 2: Update State Access**

```js
// Old
const { stateData } = useStateContext();
const locale = stateData.dataLocalization;
const userData = stateData.userData;
const pageTitle = stateData.pageTitleDetails;

// New (required)
const { stateData } = useStateContext();
const locale = stateData.locale;
const userData = stateData.userData;
const pageTitle = stateData.pageTitle;
```

**Step 3: Replace Dispatch Actions with Methods**

```js
// Old (no longer works)
const { dispatchData } = useStateContext();
dispatchData({ type: 'PAGE_TITLE_DETAILS', payload: { title: 'My Page' } });
dispatchData({ type: 'USER_DATA', payload: userData });
dispatchData({ type: 'OPEN_MODAL', payload: { status: true } });
dispatchData({ type: 'UPDATE_LOCALIZATION', payload: 'es' });
dispatchData({ type: 'SET_TIMEZONE', payload: 'America/New_York' });

// New (required)
const { setPageTitle, setUserData, setModal, setLocale, setTimeZone } = useStateContext();
setPageTitle({ title: 'My Page' });
setUserData(userData);
setModal({ status: true });
setLocale('es');
setTimeZone('America/New_York');
```

**Step 4: Update Hook Imports**

```js
// Old (no longer works)
import { useFramework } from "@durlabh/dframework-ui";
const { showLoader } = useFramework();

// New (required)
import { useStateContext } from "@durlabh/dframework-ui";
const { showLoader } = useStateContext();
```

#### Non-Breaking Changes:

- Grid and Form components work without changes if they only use the new StateProvider API

#### Internal Implementation Change (v1.0.7):

**Replaced `useReducer` with `useState`** for simpler implementation:
- No more Redux-style reducer pattern
- Each state field uses individual `useState`
- Removed `actions.js` and `stateReducer.js` boilerplate
- Better performance (no reducer overhead)
- Smaller bundle size (150.25 kB vs 151.43 kB)
- **Developer API unchanged** - all setter methods work identically

This is an internal change that doesn't affect how you use the library.

---

## Version 1.0.6 - FrameworkProvider Introduction

### Loader Management Refactoring

The loader management system was refactored to use automatic loader management at the point of API calls.

#### Key Changes:

1. **Automatic Loader Management**
   - Loader is now automatically managed by `httpRequest`
   - No need to pass `showLoader`, or `dispatchData`
   - Loader shows before request and hides in finally block

5. **getErrorMessage Utility**
   - Moved from `crud-helper.js` to `httpRequest.js`
   - Now exported from `httpRequest.js` for reuse
   
   ```js
   // Before
   // Only available in crud-helper (internal)
   
   // After
   import { getErrorMessage } from "@durlabh/dframework-ui/httpRequest";
   ```

#### Migration Guide:

**Step 1: Add FrameworkProvider with SnackbarProvider**

Wrap your app with providers in the correct order:

```js
import { SnackbarProvider, FrameworkProvider } from "@durlabh/dframework-ui";

function App() {
  return (
    <SnackbarProvider>
      <FrameworkProvider>
        {/* Existing providers and components */}
      </FrameworkProvider>
    </SnackbarProvider>
  );
}
```

**Step 2: Remove showLoader from HTTP Requests**

If you're using `httpRequest` directly, remove the loader parameters:

```js
// Before
import request from '@durlabh/dframework-ui/httpRequest';
import { useStateContext } from '@durlabh/dframework-ui';

const { dispatchData } = useStateContext();
await request({ url, params, dispatchData });

// After - Loader is automatic!
import request from '@durlabh/dframework-ui/httpRequest';

await request({ url, params });
```

**Step 3: Update Custom Loader Logic**

If you're manually controlling the loader:

```js
// Before
import { useStateContext } from '@durlabh/dframework-ui';
import actionsStateProvider from '@durlabh/dframework-ui/actions';

const { dispatchData } = useStateContext();
dispatchData({ type: actionsStateProvider.UPDATE_LOADER_STATE, payload: true });
// ... do work
dispatchData({ type: actionsStateProvider.UPDATE_LOADER_STATE, payload: false });

// After
import { useFramework } from '@durlabh/dframework-ui';

const { showLoader } = useFramework();
showLoader();
// ... do work
```

**Step 4: Update Loader State Checks**

If you're checking loader state:

```js
// Before
const { stateData } = useStateContext();
const isLoading = stateData.loaderOpen;

// After
const { isLoading } = useFramework();
```

#### Non-Breaking Changes:

- Grid and Form components automatically use the new loader system
- `StateProvider` continues to work as before (minus loader state)
- All other StateProvider functionality remains unchanged
- dayjs utilities in StateProvider remain for backward compatibility

---

## 1. Crud-helper

- In `getList` fucntion, pass project specific data using extra params. (removed orderStatusId, userTimezoneOffset)

## 2. grid/index.js

- In `updateFilters`, removed CoolR specifc code, `OrderSuggestionHistoryFields`
- In `onCellClickHandler`, removed custom code for isAcostaController
- In  `GridBase` removed custom code for `isOrderDetailModalOpen`.
- Consolidated list/export request setup into `fetchData` to remove duplicate logic from `handleExport`.

---

## Version 3 dialog changes

DialogComponent keeps open, title, children, onConfirm, onCancel, yesNo, okText, cancelText, maxWidth and fullWidth. MUI slots, PaperProps, sx and transition props are retired. Use AppModal with contentProps, bodyProps, overlayProps, styles and classNames for custom surfaces. Supply actions for a custom footer or use compound sections when the layout owns scrolling. Dismiss callbacks take no MUI event or reason. Use closeOnEscape and closeOnClickOutside to control dismissal. Missing or false onCancel keeps a confirmation open until an explicit action. The grid preference dialog still uses the private grid renderer.
