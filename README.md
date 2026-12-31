# DFramework UI

React component library for model-driven grids and forms, dialogs, notifications, and shared framework state. Runtime dependencies are peers; consumers install a published distribution tag.

## Tooling

Contributor and coding-agent guidance starts in [AGENTS.md](AGENTS.md).
See [Contributing](docs/CONTRIBUTING.md) for scoped rules, instruction
synchronization and the shared workflow foundation.

Use a Node release allowed by `engines` and the Yarn release in `packageManager` (both in `package.json`). Install with `yarn install --immutable`; no global Vite+ installation is required. Commit `yarn.lock` and update it with the manifest using `yarn install` only when intentionally changing dependencies. Do not add a second installer's lockfile. The lock includes development and peer dependencies for reproducible tooling and scanning; consumers still resolve their own runtime peer versions. The project `.yarnrc.yml` uses node_modules and disables automatic dependency build scripts; `.npmrc` retains a defensive script restriction for accidental npm use. Runtime peer ranges remain unchanged, with development copies explicitly provided for library tests because Yarn does not auto-install peers. Run `yarn prepare` explicitly after installation to initialize the reviewed Vite+ Git hooks; ordinary check, test and build commands still work. Do not enable all dependency scripts to configure hooks.

| Command | Purpose |
| --- | --- |
| `yarn check` / `yarn lint` | Vite+ checks over source and tests; errors and warnings fail |
| `yarn lint:fix` | Safe lint fixes |
| `yarn test` | Existing component/regression suite through bundled Vitest |
| `yarn build` | Build the library with `vp pack` |
| `yarn dev` / `yarn start` | Rebuild the package on source changes with `vp pack --watch` |
| `yarn lint:react:ci` | Additional full React Doctor audit |

`vite.config.ts` contains the lint, test, and packaging configuration. Source stays JavaScript; the config uses Vite+'s standard filename for reliable discovery. Formatting is opt-in (`check.fmt: false`), and type checking/declaration generation are disabled for this JavaScript package.

Packaging preserves ES modules, the ES2020 target, `dist/index.js`, source maps, assets under `dist/assets`, and external runtime peers. JSX in `.js` files is handled by the native packaging transform; tests use the shared JSX transform. Set `VISUALIZER_OPEN=true` to generate and open `stats.html` during a package build. Routine builds skip visualization.

Vite+ manages the `.vite-hooks/pre-commit` dispatcher. `yarn prepare` runs `vp config --no-agent` to initialize it. The hook keeps both the configured checks and React Doctor gate. VS Code settings use the Oxc extension.

The React Doctor CLI replaces the vulnerable legacy dependency chain. Native Oxlint runs the configured source/test policy; the CLI adds its broader audit. Existing effect/complexity opt-outs are retained under the current rule names.

The recursive Yarn 4 audit on November 5, 2026 reports no advisory families. The CLI still brings Sentry's upstream OpenTelemetry deprecation; that requires an upstream API migration rather than a package-name override.

The full audit marks `src/lib/index.js` as an intentional public entry; React Doctor's dead-file discovery does not recognize `vp pack` entry configuration. No runtime code is excluded from lint or tests.

The PR quality and release workflows use the `packageManager` Yarn with `yarn install --immutable`, then run the locally installed Vite+ checks, tests, and build. Release packaging copies a minimal manifest into `dist` and publishes the existing dist branch/tag. The source manifest's `./index.js` entry is relative to that distribution root. Consumers continue to use release tags; source changes do not publish a new tag automatically. Oneleet inventory remains based on the scanned branch until this lockfile is merged and a new scan completes.

After that rescan, verify both runtime peers and development tooling are inventoried. Local scanner verification must include development tooling; Oneleet's deployed scanner configuration remains unverified. The complete Yarn lockfile records that graph, and platform inventory still needs post-merge verification. Keep correct dependency classifications and confirm coverage on the platform.

## Current capabilities and remaining work

The Grid already supports cancellation of superseded requests, debounced filtering, lazy remote lookups, saved layouts/preferences and column order, list-state restoration, server-side CSV/Excel export, and client/server grouping. Form support includes model-derived Zod validation, custom validation, conditional fields, dependent lookups, and permission-aware mutations. The package ships source maps and assets; tests cover permissions, preferences, nested tabs, split sizing, and resize cleanup.

Passkey (WebAuthn) browser helpers are exported for the framework `ExtJSHelper` passkey endpoints: `isPasskeySupported`, `getPasskeyDeviceSupport`, `passkeySetupHint`, `describeCurrentDevice`, `isPasskeyCancelled`, `createPasskey`, `getPasskeyAssertion` and `isPasskeyAutofillAvailable`. They convert the server's base64url JSON to and from the browser API. For passkey autofill on a sign-in page, mark the user name field `autocomplete="username webauthn"` and call `getPasskeyAssertion(options, { mediation: 'conditional', signal })` when `isPasskeyAutofillAvailable()` resolves true; the browser lists only passkeys the user holds for the site.

See [TODO.md](TODO.md) for reviewed remaining work. Existing usage guides cover [preferences](docs/GridPreferences.md), [toolbar filters](docs/ToolbarFilters.md), [CRUD hooks](docs/crud_helper_hooks.md), and [StateProvider](docs/StateProvider.md). Performance and accessibility reports that need a consumer are kept as verification tasks.

# How we will use the durlabh/dframework-ui

In Dframework we have create Multple Component for our Use

**1:** SnackBar
**2:** Dialog
**3:** Grid
**4:** ChildGrid

**Example:** \***\*\*\*\*\***\*\*\***\*\*\*\*\***\*\*\*\*\***\*\*\*\*\***\*\*\***\*\*\*\*\*** Example of SnackBar \***\*\*\*\*\***\*\*\***\*\*\*\*\***

# How we will use the SnackBar Component

## frist import in your Index.js folder of your Project

```js
import React from "react";
import { SnackbarProvider } from "@durlabh/dframework-ui";
export default function App() {
  return (
    <SnackbarProvider>
      ******************* Import Your Component ********************
    </SnackbarProvider>
  );
}
```

# Provider Setup (Required)

Wrap your app with `SnackbarProvider` and `StateProvider`.

```js
import React from "react";
import { SnackbarProvider, StateProvider } from "@durlabh/dframework-ui";

export default function App() {
  return (
    <SnackbarProvider>
      <StateProvider apiEndpoints={{ default: "/api/", upload: "/upload", media: "/media" }}>
        ******************* Import Your Component ********************
      </StateProvider>
    </SnackbarProvider>
  );
}
```

The keys you define in `apiEndpoints` (like `default`, `upload`, `media`) are used with `buildUrl(url, endpointKey)` to select which base URL to use for a given request.

## Then use in Your Project

```js
import React from "react";
import { useSnackbar } from "@durlabh/dframework-ui";
export default function App() {
  const snac = useSnackbar();
  return (
    <div>
      <Button
        variant="contained"
        color="primary"
        onClick={() =>
          snac.showMessage("An error occured, please try after some time.")
        }
      >
        Show Snackbar
      </Button>
    </div>
  );
}
```

**Example:** \***\*\*\*\*\***\*\*\***\*\*\*\*\***\*\*\*\*\***\*\*\*\*\***\*\*\***\*\*\*\*\*** Example of Dialog \***\*\*\*\*\***\*\*\***\*\*\*\*\***

# How we will use the Dialog Component

```js
import {DialogComponent} from '@durlabh/dframework-ui';
import React from 'react'
import
export default function App() {
  return (
    <div>
       <DialogComponent open={true}  onCancel={false} title="Confirm Delete"  children ="Are you sure you want to delete "/>
    </div>
  )
}
```

**Example:** \***\*\*\*\*\***\*\*\***\*\*\*\*\***\*\*\*\*\***\*\*\*\*\***\*\*\***\*\*\*\*\*** Example of Grid \***\*\*\*\*\***\*\*\***\*\*\*\*\***

# Example of Grid

```js
import React from "react";
import { UiModel } from "@durlabh/dframework-ui";
export default function App() {
  const surveyModel = new UiModel({
    title: "Questionnaires",
    defaultSort: "SurveyTypeName ASC",
    linkColumn: "SurveyTypeName",
    api: "SurveyType",
    idProperty: "id",
    columns: [
      {
        field: "id",
        type: "number",
        flex: 1,
        gridLabel: "User Id",
        label: null,
        pinned: "right"
      },
      { field: "title", type: "string", gridLabel: "User Post Id", flex: 1 },
      {
        field: "Completed",
        type: "boolean",
        gridLabel: "Completion Status",
        flex: 1
      }
    ]
  });
  return (
    <div>
      <surveyModel.Grid />
    </div>
  );
}
```

# Example of ChildGrid of Grid

```js
import React from "react";
import { UiModel } from "@durlabh/dframework-ui";
export default function App() {
  const surveyModel = new UiModel({
    title: "Questionnaires",
    defaultSort: "SurveyTypeName ASC",
    linkColumn: "SurveyTypeName",
    api: "SurveyType",
    idProperty: "id",
    columns: [
      {
        field: "id",
        type: "number",
        flex: 1,
        gridLabel: "User Id",
        label: null,
        pinned: "right"
      },
      { field: "title", type: "string", gridLabel: "User Post Id", flex: 1 },
      {
        field: "Completed",
        type: "boolean",
        gridLabel: "Completion Status",
        flex: 1
      }
    ]
  });
  return (
    <div>
      <surveyModel.ChildGrid />
    </div>
  );
}
```

# Properties of UiModel

## UiModel Configuration Properties

| **Property**           | **Type**            | **Description**                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | **Defaults to**   | **Required** |
| ---------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ------------ |
| `title`                | `string`            | The title of the grid.                                                                                                                                                                                                                                                                                                                                                                                                                                                             | -                 | Yes          |
| `columns`              | `array`             | The list of column definitions for the grid.  [Column Properties Table](#column-properties-table)                                                                                                                                                                                                                                                                                                                                                                                  | -                 | Yes          |
| `formTitle`            | `string`            | Title used in the form layout.                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `title`           | No           |
| `gridSubTitle`         | `string`            | Subtitle displayed below the grid title.                                                                                                                                                                                                                                                                                                                                                                                                                                           | -                 | No           |
| `api`                  | `string`            | The API endpoint to fetch grid data.                                                                                                                                                                                                                                                                                                                                                                                                                                               | `title`           | No           |
| `idProperty`           | `string`            | Specifies the unique identifier for grid rows.                                                                                                                                                                                                                                                                                                                                                                                                                                     | `api\|\|title`    | No           |
| `defaultSort`          | `string`            | Specifies the default sort order for the grid data. <br> `Example:- defaultSort: "ModifiedOn Desc" ` for sorting by ModifiedOn in descending order.                                                                                                                                                                                                                                                                                                                                    | `ModifiedOn DESC` | No           |
| `paginationMode`       | `server \| client`  | Determines the pagination mode for the grid. When set to `client`, all data is loaded at once, and pagination happens on the client side. When set to `server`, data is fetched page by page from the server.                                                                                                                                                                                                                                                                      | `server`          | No           |
| `localSortAndFilter`   | `boolean`           | When `true`, forces `paginationMode` to `client` and handles sorting/filtering entirely on the client side. The API is called once to load all data; subsequent sort, filter, and page interactions operate on the already-fetched rows without triggering additional API calls. CSV and Excel exports are generated in the browser from the loaded rows. | `false`           | No           |
| `staticData`           | `array \| object`   | Supplies static grid data instead of fetching from API. You can pass an array of rows, or `{ records, lookups, recordCount }`. Grid uses static mode only for these valid shapes; otherwise it falls back to API mode. In static mode, Grid uses client-side sorting/filtering/pagination. Static grids have no export menu.                                                                                                                                                                                                                                                             | -                 | No           |
| `defaultFilters`       | `array`             | Sets the default filters applied to the grid. <br> Example: `defaultFilters: [{ "field": "StatusDate", "operator": "after", "value": "2024-09-01" }]`                                                                                                                                                                                                                                                                                                                              | -                 | No           |
| `showHeaderFilters`    | `boolean`           | Displays header filters on grid columns.                                                                                                                                                                                                                                                                                                                                                                                                                                           | `true`            | No           |
| `readOnly`             | `boolean`           | When `readOnly` is enabled, users won’t be able to open the edit form by double-clicking on the grid, and the action buttons will be hidden.                                                                                                                                                                                                                                                                                                                                       | `false`           | No           |
| `joinColumn`           | `string`            | Specifies the column used for joining data with a parent grid.                                                                                                                                                                                                                                                                                                                                                                                                                     | -                 | No           |
| `standard`             | `object \| boolean` | The standard property defines which audit columns appear in the grid. If set to true, all sub-properties will be true; if set to false, all sub-properties will be false. If the user wishes to customize this behavior by enabling or disabling certain columns, they can pass an object. Each key represents a column, which is enabled when set to true and hidden when set to false. See the [Standard Property Columns Table](#standard-property-columns-table ) for details. | `true`            | No           |
| `exportTemplate`       | `string`            | Template configuration name passed with pivot export requests while preserving the normal export payload. Templates are stored inside `emailTemplates` at the project root. Example: `exportTemplate: "alert-notification"`.                                                                                                                                                                                                                                                  | -                 | No           |
| `configFileName`       | `string`            | Optional config file name passed with pivot export requests while preserving the normal export payload.                                                                                                                                                                                                                                                                                                                                                                           | -                 | No           |
| `pivotApi`             | `string`            | API endpoint used for pivot export requests when the **Excel With Pivot** option is selected. Other exports continue using the normal grid `api`.                                                                                                                                                                                                                                                                                                                               | -                 | No           |
| `preferenceId`         | `string`            | Identifier for saved grid preferences.                                                                                                                                                                                                                                                                                                                                                                                                                                             | -                 | No           |
| `defaultPreferenceEnums` | `object`            | Enumerations for specific table preferences. [Table Preference Enums Example](./docs/defaultPreferenceEnums.md)                                                                                                                                                                                                                                                                                                                                                                | -                 | No           |
| `showAddIcon`          | `boolean`           | Indicates if the "Add" button icon should be displayed.                                                                                                                                                                                                                                                                                                                                                                                                                            | `false`            | No           |
| `addUrlParamKey`       | `string`            | Key for additional URL parameters when navigating to forms. [View Example](#addurlparamkey-and-searchparamkey-example)                                                                                                                                                                                                                                                                                                                                                             | -                 | No           |
| `searchParamKey`       | `string`            | Key to be used from the URL parameters of the current route, which should be shown as the page title for the next route. [View Example](#addurlparamkey-and-searchparamkey-example)                                                                                                                                                                                                                                                                                                | -                 | No           |
| `initialValues`        | `object`            | Initial values for form fields. eg. `{ StudentName: 1 }`                                                                                                                                                                                                                                                                                                                                                                                                                                                   | {}                 | No           |
| `applyFieldConfig`     | `function`          | A function used to apply custom field configurations, such as disabling a date field. [View Example](#1-applyfieldconfig-column-property)                                                                                                                                                                                                                                                                                                                                        | -                 | No           |
| `relations`            | `array`             | Defines the relationship configurations for related grids. </br>[View Example](#relations-example)                                                                                                                                                                                                                                                                                                                                                                                 | -                 | No           |
| `exportFormats`        | `object`            | The `exportFormats` object controls the visibility of different export formats in the UI. Each key in `exportFormats` represents a file format (CSV, Excel, XML, HTML, or JSON), and its value determines whether the corresponding export option is available. [View Example](#exportformats)                                                                                                                                                                                     | `{ excel: true,  csv: true, xml: true, html: true, json: true}`            | No           |
| `customActions`        | `array`             | An array of custom action objects to add custom buttons to the grid's action column. Each object should have an `action` (string), `icon` (string, see note below), and `onClick` (function) handler. The `onClick` function receives an object with `{ row, navigate }`. | -                 | No           |
| `actions`              | `'grid' \| 'form' \| 'both'` | Controls where the Copy and Delete row actions appear. `'grid'` keeps them in the pinned action column on the grid only (unchanged behavior). `'form'` moves Copy and Delete out of the grid's action column and shows them as buttons in the edit Form's header instead, next to Save and Cancel, separated by a divider; Edit is also dropped from the column since clicking the row already edits it. Any History/Download/custom actions stay in the grid's action column since they have no Form-header equivalent (the column itself is only omitted if none of those remain). `'both'` shows Copy and Delete in the grid's action column **and** as buttons on the Form. Copy requires `permissions.copy: true` and is hidden for new (unsaved) records; Delete follows the Form's own permission check and is likewise hidden for new records. | `'grid'`           | No           |
| `actionWidth` | `number` | Pixels per row action. The Actions column is this times the number of actions, and never narrower than its title needs. | `50` | No |
| `isServerGrouping`     | `boolean`           | Enables server-side row grouping (tree view, backend computes group summaries). Mutually exclusive with client-side row grouping. See [Server-Side Row Grouping](#server-side-row-grouping). | `false`           | No           |
| `groupAggregations`    | `object`            | Field → aggregate function map (`sum \| avg \| min \| max \| count`) sent to the backend alongside the group field when `isServerGrouping` is on. See [Server-Side Row Grouping](#server-side-row-grouping). | -                 | No           |

### Navigation Properties 
| **Property**       | **Type**  | **Description**                                                                                                                                                                                                                                                | **Defaults to**                           |
| ------------------ | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `linkColumn`       | `string`  | The linkColumn makes a specific DataGrid column clickable, triggering actions like navigation, edit, or delete. For delete actions, it sets the record's name (from the `linkColumn`) and ID, preparing for deletion confirmation.                             | -                                         | `title` |
| `allowDoubleClick` | `boolean` | Controls whether double-clicking on rows is enabled. When set to `true`, users can double-click a row to trigger an action, such as opening a detailed view or editing the row. If `false`, double-clicking will have no effect.                               | `true`                                    |
| `permissions`      | `object`  | Permissions for grid actions, including adding, editing, deleting, and exporting data all property is true by default.[View Example](#Permissions)   | `{ add: true, edit: true, delete: true, export: true }` |
| `showHistory`      | `boolean` | Controls whether the history icon is displayed in the action column. When `true`, the history icon is shown; when `false`, it is hidden.                                                                                                                       | `true`                                    |
| `rowRedirectLink`  | `string`  | URL to redirect to when a row is clicked. If empty, nothing happens when the user clicks on the row.                                                                                                                                                           | ""                                        |
| `navigateBack`         | `string\|function\|boolean`  | Controls both the visibility and behavior of the back button on the Form and Grid. <br>When set to `true`, the back button is shown and will navigate to the previous route.<br>When set to a **string**, it navigates to the specified static path. <br>When set to a **function**, it receives `{ params, searchParams, data }` and returns a dynamic path for navigation.[View Example](#navigateBack-example)                                                                                                                                                                                                                                                                                                                                  | `false`                 |



## Column Properties

| **Property**       | **Type**                   | **Description**                                                                                                                                                                  | **Defaults to** | **Required** |
|--------------------|----------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------|--------------|
| `field`            | `string`                   | Specifies the name of the field displayed in the column. This property is used to map the column to the corresponding data field, enabling the grid to display the correct data. | -               | `Yes`      |
| `label`            | `string \| null`           | Displays the column name in both the form and the grid. If set to null, the column will be hidden from the form.                                                                 | `field`         | `Yes`       |
| `type`             | `string`                   | Specifies the type of data in the column (e.g., `number`, `string`). [Detail View](#field-components-properties-table)                                                                                                              | `string`        | `No`       |
| `gridLabel`        | `string \| null`           | The label displayed as the column header in the grid, or set to null to hide the column from the grid.                                                                          | `label`         | `No`       |
| `pinned`           | `string`                   | Determines whether the column is pinned (frozen) to one side of the grid, allowing it to remain visible while scrolling horizontally. Accepts values like `left` or `right`.                                                                                                                                | `left`          | `No`       |
| `sortable`         | `boolean`                  | Specifies if the column can be sorted. This is MUI DataGrid property.                                                                                                            | `true`          | `No`       |
| `filterable`       | `boolean`                  | Specifies if the column can be filtered. This is MUI DataGrid property.                                                                                                          | `true`          | `No`       |
| `editable`         | `boolean`                  | Indicates if the cells in the column are editable.                                                                                                                               | `false`         | `No`       |
| `tab`              | `string`                   | Specifies the tab associated with this column in a tabbed layout.                                                                                                                | -               | `No`       |
| `required`         | `boolean`                  | Indicates if this column is required in the form.                                                                                                                                | `false`         | `No`       |
| `hide`             | `boolean`                  | Hides the column from the grid.                                                                                                                                                  | `false`         | `No`       |
| `renderCell`       | `function`                 | Custom function to render cell content in a MUI Data Grid. Receives `{ row, value, field }` as arguments and returns a React element for custom cell rendering.                 | -               | `No`       |
| `align`            | `string`                   | Specifies text alignment for the column of grid (`left`, `center`, `right`).                                                                                                     | `left`          | `No`       |
| `tooltip`          | `string`                   | Tooltip to display on hover over the column header.                                                                                                                              | -               | `No`       |
| `width`            | `number`                   | Specifies the width of the column in pixels.                                                                                                                                     | -               | `No`       |
| `resizable`        | `boolean`                  | Indicates if the column width can be resized by the user.                                                                                                                        | `true`          | `No`       |
| `readOnly`         | `boolean`                  | Marks the column as read-only. When true, the form field becomes disabled.                                                                                                       | `false`         | `No`       |
| `min`              | `string \| number \| date` | Sets the minimum value. For strings and numbers, it acts as a `min` limit. For dates, it functions as `minDate`.   For adding dynamin validation based on form-field, value should be passed as `{fieldName}`.                                                              | -               | `No`       |
| `max`              | `string \| number \| date` | Sets the maximum value. For strings and numbers, it acts as a `max` limit. For dates, it functions as `maxDate`. For adding dynamin validation based on form-field, value should be passed as `{fieldName}`.                                          | -               | `No`       |
| `multiSelect`      | `boolean`                  | Enables multiple selections. Specific to type [select](#2-type-select).                                                                                                          | `false`         | `No`       |
| `parentComboField` | `string`                   | Field name used to fetch dependent data for a `Select` field.                                                                                                                    | -               | `No`       |
| `lookup`           | `string` / `array`         | Defines the lookup source for dropdown values in the column. Specific to type [select](#2-type-select).                                                                          | -               | `No`       |
| `variant`          | `string`                   | Specifies the variant for fields (e.g., standard, filled). These are MUI variants.                                                                                               | `standard`      | `No`       |
| `multiline`        | `boolean`                  | Indicates if the text field should support multiple lines. Specific to type [string](#3-type-string--password).                                                                  | `false`         | `No`       |
| `rows`             | `number`                   | Number of rows to display in a multiline text field. Specific to type [string](#3-type-string--password).                                                                        | `5`               | `No`       |
| `contentType`      | `string`                   | Marks what a string column's text really holds. `json`, on a `readOnly` column, shows the value indented in a monospaced multiline box; a value that does not parse, or a column that can still be edited, is shown as stored. Specific to type [string](#3-type-string--password). | -               | `No`       |
| `localize`            | `boolean`                  | Controls timezone conversion for date/dateTime fields: `true` displays the value in the user's local timezone while storing/submitting it in UTC; `false` keeps the value in UTC for both display and storage/submission (no local-time conversion). | `false`         | `No`       |
| `placeHolder`      | `string`                   | To show `placeHolder` only for type [select](#2-type-select).                                                                                                                    | -               | `No`       |
| `config`      | `string`                   | To Specify configuration for the dynamic columns.       | -               | Required for `dynamic` type      |
| `limitTags`      | `string`                   | To Specify number of tags to be shown in autocomplete (while not in focus). Specific to type [autocomplete](#10-type-autocomplete).       | 5              | Required for `dynamic` type      |
| `toolbarFilter`    | `object`                   | Configuration for displaying an always-visible filter in the toolbar. Properties: `defaultOperator`, `defaultFilterValue`, `label`. [See Toolbar Filters Documentation](./docs/ToolbarFilters.md)                        | -               | `No`       |


# **Field Components Properties Table**

You can use these components by defining the type in the **Properties** column.

## **Field Types**

### 1. **Type: `boolean`**

Represents a **Checkbox** component.

- Allows true, false values.
- **`disabled`** (boolean): Determines whether the checkbox is interactive.
  - When `disabled` is set to `true`, users cannot change the checkbox value.
- Example: `{ "type": "boolean", "required": true | false, "field": "IsActive", "label": "Active ?" }`

---

### 2. **Type: `select`**

Represents a **Select** component.

- Defines the lookup source for dropdown values in the column.
- Example: `{ "type": "select", "required": true, lookup: 'scopetype' }`, // load select data from 'scopetype' lookup.
  `{ "type": "select", lookup: [{value: 1, label: "Apple"}, {value: 2, label: "Mango"}] }`, // loads data from static array of values
    `{ "type": "select", lookup: "students", multiSelect: true }` //implements a multi-select
---

### 3. **Type: `string | password | email`**

Represents a **TextField** component, with different behaviors depending on the specified `type`:

#### Common Features

- The `variant` (string) property defines the input style:
  - `standard` (default): underline only
  - `filled`: solid background
  - `outlined`: bordered

---

#### `string` specific features

- **`autoComplete`** (string):  
  Helps users complete forms faster, especially on mobile devices.  
  Acts more as an autofill feature rather than traditional autocomplete.
- `min` (Minimum) and `max` (Maximum) length constraints.
- Example:
  `
  { "type": "string", "min": 3, "max": 20, "required": true, "field": "Name" }
  `

### 4. **Type: `number`**

Represents a **TextField** with number type input component.

- `min` (Minimum) and `max` (Maximum) value constraints.
- The `variant` (string) property defines the input style: `standard` (default) with an underline, `filled` with a solid background, and `outlined` with a border.
 Example:
  `
  { "type": "number", "min": 3, "max": 20, "required": true, "field": "RollNo", "label": "Roll number" }
  `
---

### 5. **Type: `date`**

Represents a **DatePicker** component.

- Accepts date values.
- Converts empty or null values to null.
- Requires a valid date format.
- This component is used for selecting a date only.
- Supports min and max date restrictions.
- The value inside min and max can be either of the following
  - Date objects
  - Timestamp 
  - Date strings
- Example: `{  "type": "date", "required": true,  "min": "2023-01-01", "max": "2024-12-31", "field": "ScheduledOn"  }`

---

### 6. **Type: `dateTime`**

Represents a **DateTimePicker** component.

- Similar to date, but this component is used for selecting both **date** and **time**.
- Example: `{ "type": "dateTime", "required": true, "min": "2023-01-01", "max": "2024-12-31", "field": "ScheduledOn" }`

---

### 7. **Type: `time`**

Represents a **TimePicker** component.

- This component is used for selecting **time**.
- Example: `{ "type": "time", "required": true, "field": "ScheduledOn" }`

---

### 8. **Type: `oneToMany`**

Represents a **GridTransfer** component.

#### Overview

The `oneToMany` component in the UI model allows transferring columns between grids, where a parent record can have multiple associated child records. It establishes a relationship between the parent and child grids, enabling seamless interaction for managing linked data.

#### Key Points

##### Purpose

- The `oneToMany` component enables transferring or linking columns between grids. This represents a relationship where one parent record can have many associated child records.

##### Relation Property

- The `relation` property defines the connection between the parent entity and its associated child records. The child grid records are linked via this property.

##### Basic Structure

`{ "type": "oneToMany", "relation": 'child grid' }`
The type specifies that it's a one-to-many relationship, and relation defines the child grid's model to be associated.

### 8. **Type: `dynamic`**

Populates columns based on the configuration on the fly dynamically.

#### Overview

The `dynamic` column populates the dynamic column on the fly while loading the form. It helpfull when loading columns with dynamic validations.

#### Required props

`config` field is the required prop, the config field should be the name of the field contianing the configuartion data.

Ex: `config: "HookupConfigValuesValidations"`

`HookupConfigValuesValidation` field containes json string as

`[{ "field": "HOOKUP", "type": "number", "min": 0, "max": 50, "required": true }, { "field": "REV", "type": "string", "min": 0, "max": 50, "required": true }]`

##### Purpose

- The `dynamic` columns will populate the columns provided in the configuration on the fly dynamically.

##### Example Use Case

In a typical scenario, a parent grid (e.g., "Outlet Group") contains a oneToMany column that links to a child grid (e.g., Location.ChildGrid).

1. The LocationGroupMembers column in the parent grid is of type oneToMany, and its relation is set to Location.ChildGrid.

2. The child grid records (from Location.ChildGrid) are displayed as selectable entries under the parent grid's "Outlets" column.

3. When a user selects and assigns an outlet, it will appear in the assigned outlets grid.
    
<img src="docs/images/OutletsFrom.png" alt="Grid View - Enable Back Button" width="100%"> 

Now, the count will be displayed in the column of the grid. In this example, 5 records are shown.

<img src="docs/images/OutletsGrid.png" alt="Grid View - Enable Back Button" width="100%"> 

```js
const outletGroupModel = new UiModel({
  title: "Create Group",
  columns: [
    {
      field: "LocationGroupId",
      type: "number",
      hide: true,
      width: 80,
      label: "Group ID",
      fieldLabel: null
    },
    {
      field: "GroupName",
      type: "string",
      label: "Group Name",
      pinned: true,
      width: 240,
      required: true,
      min: 5,
      max: 50,
      requiredIfNew: true,
      link: true
    },
    {
      field: "Description",
      type: "string",
      label: "Description",
      width: 300,
      max: 200
    },
    {
      field: "IsActive",
      type: "boolean",
      label: "Active",
      width: 80,
      tab: "schedule",
      defaultValue: true
    },
    {
      field: "LocationGroupMembers",
      type: "oneToMany",
      label: "Outlets",
      relation: Location.ChildGrid,
      filterable: false,
      sortable: false
    }
  ]
});
```

### 9. **Type: `radio`**

Represents a **RadioField** component.

- Defines the lookup source for dropdown values in the column.
- Example: `{ "type": "radio", "lookup": 'Region' }`

---

### 10. **Type: `autocomplete`**

Represents an **AutocompleteField** component.

- Defines the lookup source for dropdown values in the column.
- The **`Autocomplete`** component enhances text input by providing a dropdown list of suggested options while allowing free text entry. It is useful for search fields, selection lists, and filtering.
- Example: `{ field: "RegionIds", label: "Regions",  "type": "Autocomplete", "lookup": 'Region' }`

---

### 11. **Type: `dayRadio`**

Represents a **DaySelection** component.

- The **DaySelection** component allows users to choose days in two ways:  
  **Predefined options**
  **Weekends (Sat-Sun)**
  **Weekdays (Mon-Fri)**
  **Custom selection** (Users manually pick specific days)
- Example: `{ field: "ScheduledOn", label: "Scheduled Day", "type": "dayRadio" }`

---

### 12. **Type: `treeCheckbox`**

Represents a **SimpleTreeView** component.

- A tree view component that represents checkboxes in tree view.
- Example: `{ field: "RegionId", label: "Region Name", "type": "treeCheckbox", lookup:"Regions" }`  //fetches the data using `Regions` lookup and renders a tree view of checkboxes for selection.

---

### 13. **Type: `document`**

Represents a **file upload document** component.

- Users can either enter an external document link or upload a file.
- Dynamically switches between these options based on user selection.
- Example: `{ field: "DocId", label: "Document",  "type": "document" }`

---

### 14. **Type: `json`**

Represents a **JSON Field** component.

- This component dynamically generates input fields based on a JSON object stored in a TanStack Form field. It allows users to edit key-value pairs within the JSON structure and updates the form value on each change.
- Example: `{ field: "Hookups", "type": "json" }`

---

## **Examples**

### 1. `applyFieldConfig` column property.

#### Example

```js
applyFieldConfig: function ({ data }) {
        const today = new Date();
        const startDate = new Date(data?.StartDate);
        const disabled = startDate <= today;
        return {
            FrequencyType: { disabled: disabled },
            StartDate: { disabled: disabled },
            SurveyTypeId: { disabled: disabled }
      }
}
```

### 2. `joinColumn` column property.

```js
const exampleConfig = {
    title: "Document",
    api: "/Document",
    name: "Document",
    idProperty: "DocumentId",
    module: "Equipment",
    joinColumn: "AssociationId"
};
```
---

## Permissions

The `permissions` object controls grid actions, including adding, editing, deleting, and exporting data. Add, Edit and Delete default to `true`; Copy requires `copy: true` and Add permission.

Grid and Form resolve permissions in the same order: defaults, model configuration, then component overrides. Matching `userData.permissions` entries further restrict Add (`Permission2`), Edit (`Permission3`) and Delete (`Permission4`) for the model's module. For compatibility, applications without a matching module entry retain their configured permissions. Pass the same component overrides to the Grid and its Form when using per-instance restrictions; use model configuration or user permissions for restrictions that must also apply when a form is opened directly.

New records require Add to save. Copied records require Add and Copy, and ignore the source record's `canEdit` lock. Existing records require Edit and an editable record to save. A user with Copy or Delete permission may open an existing record with read-only fields to use those actions. `actions: 'grid' | 'form' | 'both'` controls where Copy and Delete appear; it does not grant permissions or move actions as a side effect of losing Edit permission.

Form `readOnly`, model `readOnly`, and the `showRelation` view block Save, Copy, Delete and editable relations. All built-in fields honor the form's read-only state, including file uploads. Tabbed Finish and custom layout submission use the same save guard as the Save button. Custom layouts receive `readOnly` and `canSubmit` and should use them to render their controls. Record-level locks and `readOnlyRelations` also apply to relations. Backend endpoints must independently enforce authorization.

#### Example:

```json
    permissions: { add: false, edit: false, delete: true, export: false, showColumnsOrder: false, filter: false },
```

## Actions Table

| **Action**         | **Description**                           | **Default** | **UI Representation**            |
| ------------------ | ----------------------------------------- | ----------- | -------------------------------- |
| `add`              | Allows users to add a new record          | `true`      | Button to add a new record       |
| `edit`             | Allows users to edit an existing record   | `true`      | Edit icon for modifying records  |
| `delete`           | Allows users to delete a record           | `true`      | Delete icon for removing records |
| `export`           | Allows users to export data               | `true`     | Export button                    |
| `showColumnsOrder` | Allows users to reorder table columns     | `true`     | Drag-and-drop column ordering    |
| `filter`           | Allows users to apply filters to the data | `true`     | Filter options in UI             |

### `standard` Property

The `standard` property is an object that determines which audit columns should be displayed in grid. Each key within this object represents a specific column, and setting its value to `true` enables that column, while setting it to `false` hides it.  

### Example  

Here’s an example of how the `standard` object can be structured:  

```js
standard: { addCreatedOnColumn: true, addCreatedByColumn: false, addModifiedOnColumn: true, addModifiedByColumn: true }
```

## Standard Property Columns Table  

`standard : true` equates to  
```js
{ addCreatedOnColumn: true, addCreatedByColumn: true, addModifiedOnColumn: true, addModifiedByColumn: true }
```

`standard : false` equates to  
```js
{ addCreatedOnColumn: false, addCreatedByColumn: false, addModifiedOnColumn: false, addModifiedByColumn: false }
```
| Property              | Type    | Description                      | Default | DB Field         |
| ---------------------| ------- | -------------------------------- | ------- | ---------------- |
| `addCreatedOnColumn`  | boolean | Enables the "Created On" column  | `true`  | `CreatedOn`      |
| `addCreatedByColumn`  | boolean | Enables the "Created By" column  | `true`  | `CreatedByUserId`      |
| `addModifiedOnColumn` | boolean | Enables the "Modified On" column | `true`  | `ModifiedOn`     |
| `addModifiedByColumn` | boolean | Enables the "Modified By" column | `true`  | `ModifiedByUserId`     |


## `exportFormats` 

#### Example

```js
  exportFormats: { excel: true,  csv: false, xml: false, html: false, json: false}
```

| Property | Type    | Description                                        | Defaults to |
| -------- | ------- | -------------------------------------------------- | ----------- |
| excel    | boolean | enables/disables Excel export in the grid options.   | `true`      |
| csv      | boolean | enables/disables CSV export in the grid options. | `true`      |
| xml      | boolean | enables/disables XML export in the grid options.   | `true`      |
| html     | boolean | enables/disables HTML export in the grid options.  | `true`      |
| json     | boolean | enables/disables JSON export in the grid options.  | `true`      |


## navigateBack Example

### navigateBack type boolean property example  
```js
const example = new UiModel({
    title: "Users",
    navigateBack: true
});
```

When navigateBack is set to true or any string or any function, the back button appears in two places: the grid view and the form view. See the example below:

<p align="center"> 
<img src="docs/images/enableBack1.png" alt="Grid View - Enable Back Button" width="49%" style="margin-right: 5px;"> 
<img src="docs/images/enableBack2.png" alt="Form View - Enable Back Button" width="49%"> 
</p>

### navigateBack type function example

```js
const example = new UiModel({
    title: "Users",
      navigateBack: ({ params, searchParams, data }) => {
        return `/release/${data.EquipmentId}`;
    }
});
```

## Relations Example

This property displays a child grid based on the defined relation property in the array. In edit mode, it automatically adds the child grid to the UI.

```js
const Example = new UiModel({
  title: "ScopeModel",
  relations: ["Document"],
  columns: [...]
});
```

<img src="docs/images/Relations.png" alt="Form View - Enable Back Button" width="100%"> 

# `addUrlParamKey` and `searchParamKey` example  

Both properties, `addUrlParamKey` and `searchParamKey`, are interconnected. Below is an example demonstrating their functionality.  

## `addUrlParamKey`  

In this example, `addUrlParamKey` is set to `"LookupType"` in a lookup table configuration:  

```js
const LookupType = new UiModel({
    title: "LookupType",
    gridTitle: "Lookups-sd",
    formTitle: "Lookups",
    permissions: { add: false, edit: false, delete: false },
    addUrlParamKey: "LookupType",
    module: "Lookups",
    showHistory: true,
    columns: [
        {
            field: "LookupType",
            label: "Name",
            max: 64,
            width: 150
        },
        {
            field: "Description",
            label: "Description",
            multiline: true
        }
  ]
});
```

When a user clicks on DocumentType in the first image, the pageTitle updates to DocumentType in the second image. This behavior is controlled by the addUrlParamKey property, which appends a query parameter to the URL in the format: - breadcrumbs=addUrlParamKey

<p align="center"> <img src="docs/images/addUrlParamKey1.png" alt="Grid View - addUrlParamKey" width="49%" style="margin-right: 5px;"> <img src="docs/images/addUrlParamKey2.png" alt="Grid View - addUrlParamKey document grid" width="49%"> </p>

## searchParamKey

Following the same logic, searchParamKey is used in the DocumentGroup grid UI component. Here, searchParamKey is set to "LookupType":

```js
const Lookup = new CommonUiModel({
    title: "Lookup",
    linkColumn: "DisplayValue",
    permissions: { add: false, edit: false, delete: false },
    searchParamKey: 'LookupType',
    columns: [...]
});
```

When a user clicks the history icon in the grid, they are redirected to the history of the DocumentGroup grid. The searchParamKey property ensures that the corresponding lookup type is retained, updating the pageTitle accordingly.

## Hiding Columns in a Grid and Form

##### There are multiple ways to hide a column in the grid:

1. Using `columnVisibilityModel` from `defaultPreferenceEnums` [view Example](./docs/defaultPreferenceEnums.md)           
2. Setting the `hide` Property to true
   1. You can hide a column by setting the hide property to true in the column configuration:

```js
const example = new UiModel({
    title: "tableName",
    columns: [
    { field: "field name", label: "label name", type: "number", hide: true }
  ]
});
```

3. Setting `gridLabel` to `null`
   1. Another approach is to set the gridLabel property to null, effectively hiding the column:

```js
const example = new UiModel({
    title: "tableName",
    columns: [
    {
      field: "field name",
      label: "label name",
      type: "number",
      gridLabel: null
    }
  ]
});
``` 

### Hiding a Column in a Form

To hide a column in a form, set its `label` property to `null`:

```js
const example = new UiModel({
    title: "tableName",
  columns: [{ field: "field name", label: null, type: "number" }]
});
``` 

## Min and Max Property

The `min` and `max` properties define the valid range of values for different field types, ensuring data integrity and validation. These properties apply to the following field types:

1. `date` – Restricts the date selection within a specific range. [view example](#5-type-date)
2. `dateTime` – Limits both date and time values. [view example](#6-type-dateTime)
3. `string` – Defines the minimum and maximum character length for text inputs. See the example below::
4. `number` – Ensures numeric inputs fall within the allowed range. See the example below:

```js
const example = new UiModel({
    title: "tableName",
  columns: [{ type: "number | string", min: 3, max: 20, required: true }]
});
```

# Tabbed Stepper Form

#### Overview 

The Tabbed Stepper Form allows for creating step-based forms with a navigation bar. This feature enhances the user experience by organizing form fields into separate steps.

#### Key Properties

| Property   | Type    | Description                                                       |
| ---------- | ------- | ----------------------------------------------------------------- |
| formConfig | object  | Configures form layout options, including stepper/tabbed and grouped rendering modes. |
| showTabbed | `boolean \| string` | Enables stepper navigation when `true`; use `"group"` to render grouped sections (requires `tabs`/`tab`). |
| showGrouped | boolean | Legacy grouped mode flag. Prefer `showTabbed: "group"` for new usage. |
| autoStep | boolean | Opt-in: a grouped form taller than the screen becomes a stepper. Defaults to `false` (sections stay stacked). |
| tabs       | object  | Defines the labels for each step.                                 |
| tab        | string  | Maps form fields to their respective steps based on the tabs key. |

Below is an example of how to configure the Tabbed Stepper Form using UiModel:

```js
const surveyModel = new UiModel({
    title: "Surveys",
  defaultSort: "SurveyName ASC",
  api: "SurveyMaster",
    tabs: {
    schedule: "Schedule Survey",
    outlets: "Assign Outlets",
    users: "Assign Users"
    },
    formConfig: {
        showTabbed: true
    },
    columns: [
    {
      field: "SurveyMasterId",
      type: "number",
      hide: true,
      width: 80,
      label: "Survey Id",
      fieldLabel: null
    },
    {
      field: "SurveyName",
      type: "string",
      label: "Name",
      width: 240,
      pinned: true,
      tab: "schedule",
      required: true,
      min: 5,
      max: 50,
      requiredIfNew: true,
      link: true
    },
    {
      field: "LocationGroupMembers",
      type: "oneToMany",
      label: "Outlet Groups",
      width: 120,
      relation: LocationGroup.ChildGrid,
      countInList: true,
      tab: "outlets"
    },
    {
      field: "UserMembers",
      type: "oneToMany",
      label: "Users",
      width: 80,
      relation: User.ChildGrid,
      countInList: true,
      tab: "users"
    }
    ]
});
```

To render the same tab-mapped fields as grouped sections (without stepper navigation), set `formConfig.showTabbed: "group"` and keep `tabs`/`tab` mappings the same.
`showGrouped: true` remains supported for backward compatibility.
If both grouped and tabbed options are provided, `showTabbed` takes precedence (`true` = stepper, `"group"` = grouped).

#### Responsive layout

With `autoStep: true`, a grouped form whose fields add up to more than the height of the screen
becomes a stepper and shows one section at a time, so the user moves between sections instead of scrolling to the end of
a long form. It needs at least two sections; a form that already fits is left alone, and so is an
explicit `showTabbed: true` model, which always steps. Save and Cancel stay in the form header, so
the record can still be saved from any step.

```js
formConfig: { showTabbed: "group", autoStep: true }   // step the sections when the form is taller than the screen
```

An automatic stepper puts its step titles under their markers at a size that keeps long titles on
one row, and titles too wide to fit together scroll sideways rather than being clipped at the edge.
A `showTabbed: true` stepper keeps its existing look.

Field rows are responsive too: labels sit beside their inputs from the `sm` breakpoint up and stack
above them on narrower screens, so an input keeps the full width instead of three quarters of it.

#### UI Representation

After enabling the showTabbed property within formConfig, the navigation bar will be visible in the UI. Below is an example representation of the tabbed stepper:

<img src="docs/images/tabs.png" alt="Grid View - Enable Back Button" width="100%"> 

### `customActions` property example.

You can add custom action buttons to the grid's action column using the `customActions` property. Each action can have a label, icon, and a custom click handler. The handler receives the current row and a `navigate` function for routing.

```js
const exampleModel = new UiModel({
  title: "ScopeModel",
  columns: [
    { field: "ScopeModelId", type: "number", label: "ID" },
    { field: "Name", type: "string", label: "Name" },
    // ... other columns ...
  ],
  customActions: [
    {
      action: "navigateToRelation",
      icon: "article", // a string name, see note above
      onClick: ({ row, navigate }) => {
        navigate(`/masterScope/${row.ScopeModelId}?showRelation=Document`);
      }
    }
  ]
});
```

This will add a custom action button with an Article icon to each row. When clicked, it will navigate to the related document page for that row.

**Note:** The `icon` property in `customActions` should be a string that maps to a supported icon name. For example, `"article"` will use the Article icon. If an unknown icon is provided, a default icon will be used.

---

# Server-Side Row Grouping

Groups leaf rows under a single field as a tree (via MUI's `treeData`), with the group summary — child count and any aggregates — computed by the backend instead of by loading every row into the browser. Use this when a grid's total row count is too large for client-side (`disableRowGrouping={false}`) grouping to be practical.

This is a single-field, one-level grouping only — there is no multi-level tree grouping. It's mutually exclusive with client-side row grouping: when `isServerGrouping` is `true`, the client-side grouping path is disabled regardless of `disableRowGrouping`.

## Enabling it

```js
const marketPerformanceModel = new UiModel({
  title: "Market Performance",
  api: "MarketPerformance",
  isServerGrouping: true,
  groupAggregations: { ShareOfShelf: "avg", Revenue: "sum" },
  columns: [
    { field: "MarketName", type: "string", gridLabel: "Market" },
    { field: "ShareOfShelf", type: "number", gridLabel: "Share of Shelf" },
    { field: "Revenue", type: "number", gridLabel: "Revenue" }
  ]
});
```

`rowGroupingField` is a **Grid prop**, not a `UiModel` constructor property, since it's usually driven by a "Group By" filter control the user can change at runtime rather than something fixed at model-definition time:

```jsx
<marketPerformanceModel.Grid rowGroupingField={["MarketName"]} />
```

- Only `rowGroupingField[0]` is read — grouping is single-field. With `disableRowGrouping: false`, the column menu can replace or clear that grouping on `groupable: true` columns. This changes local grid state only.
- Pass `[]` (or omit it) to show flat, ungrouped rows even when `isServerGrouping` is `true`.
- Keep the array reference **stable** (e.g. from `useMemo`/`useState`, not a new `[...]` literal each render) — the Grid only re-syncs its internal grouping state when this reference changes.

## What the Grid sends to the backend

Whenever a group field is active, every `list()` request (initial load, page/sort/filter changes, refetch) gets two extra params merged into `extraParams`:

| Param | Type | Sent when |
|---|---|---|
| `rowGroupField` | `string` | `rowGroupingField[0]` is set |
| `rowGroupAggregations` | `object` (`{ field: 'sum'\|'avg'\|'min'\|'max'\|'count' }`) | `rowGroupField` is set **and** `groupAggregations` is non-empty |

This is the entire request-side contract — a `list()` endpoint just needs to read these two extra params off the request the same way it reads `filter`/`sort`/`page`.

## What the backend must return

`records` (the normal paginated leaf rows) must have one **group-summary row** spliced in directly ahead of the first leaf row of each group value present on that page:

- It carries `rowGroupField`'s own value (e.g. `{ MarketName: "Test KPI" }`).
- It carries `childrenCount` — the group's **total** leaf count across every page, not just this page. This is also the signal the Grid uses to recognize a row as a group summary rather than a leaf row, so it must be present on every summary row and absent on every leaf row.
- It carries one field per `rowGroupAggregations` entry, holding that aggregate over the group's full (filtered) row set — not just the rows on this page.
- It does **not** need an `id`/`idProperty` field — the Grid assigns one.
- A group with no leaf rows on the current page must be dropped entirely — pagination is defined in terms of leaf rows, so a group only appears once its own rows are on the page.

Leaf rows are returned exactly as they always are (own `idProperty` value, no `childrenCount`).

Example response shape for `rowGroupField: "MarketName"`, `rowGroupAggregations: { ShareOfShelf: "avg" }`:

```json
{
  "records": [
    { "MarketName": "Test KPI", "childrenCount": 2, "ShareOfShelf": 78.4 },
    { "id": 101, "MarketName": "Test KPI", "ShareOfShelf": 82 },
    { "id": 102, "MarketName": "Test KPI", "ShareOfShelf": 74.8 },
    { "MarketName": "North Region", "childrenCount": 1, "ShareOfShelf": 55 },
    { "id": 103, "MarketName": "North Region", "ShareOfShelf": 55 }
  ],
  "recordCount": 3
}
```

`recordCount` stays a count of leaf rows (used for pagination) — it does not include the summary rows.

## How the Grid renders it

- A row is treated as a group summary purely by `row.childrenCount !== undefined` — never by any prop/state at render time. This matters because request-side state (`rowGroupingField`) can update before the corresponding response lands; keying off the row's own shape means a summary row is still recognized (or a stray one from a stale response is still filtered out) regardless of that timing.
- Summary rows get a synthetic id (`` `__group__${groupValue}` ``) and `__isGroupRow: true` stamped on locally — never sent by the backend.
- The TanStack renderer shows the active group header and server totals, expands the loaded children, and returns to flat rows when grouping is cleared.

# StateProvider (Framework & State Management)

## Overview

`StateProvider` is the centralized provider that manages both framework utilities and application state. It includes:
- Loader management (simple on/off - calling methods control via try/finally blocks)
- dayjs, i18n utilities  
- Snackbar integration
- App-level state (page title, user data, timezone, etc.)
- API endpoint configuration

## Setup

Wrap your application with the required providers:

```js
import React from "react";
import { StateProvider, SnackbarProvider } from "@durlabh/dframework-ui";

export default function App() {
  return (
    <SnackbarProvider>
      <StateProvider apiEndpoints={{ default: 'http://localhost:3000/api' }}>
        {/* Your app components */}
      </StateProvider>
    </SnackbarProvider>
  );
}
```

**Important:** 
- `SnackbarProvider` must wrap `StateProvider` (StateProvider depends on snackbar utilities)

## Using StateProvider

### Loader Management

**CRUD helpers perform data operations** - they either return data or throw an error. They do **not** automatically show or hide any loader.

**Loader state is controlled by the caller:**
- The **Grid** and **Form** components manage their own loading state locally when they use CRUD helpers
- If you call CRUD helpers directly, you are responsible for managing loader state (either with local component state or via the StateProvider loader using `showLoader(true/false)`)

**Using CRUD helpers with the StateProvider loader:**
```js
import { useStateContext } from "@durlabh/dframework-ui";
import { crudHelper } from "@durlabh/dframework-ui";
const { getList } = crudHelper;

function MyComponent() {
  const { showLoader } = useStateContext();

  const loadData = async () => {
    try {
      showLoader(true);
      const data = await getList({
        model,
        gridColumns,
        page,
        pageSize,
      });
      setData(data);
    } finally {
      showLoader(false);
    }
  };
  
  // ...
}
```

**For custom operations, use try/finally with showLoader(flag):**
```js
const { showLoader } = useStateContext();

const myCustomOperation = async () => {
  try {
    showLoader(true);
    await someAsyncOperation();
    await anotherAsyncOperation();
  } finally {
    showLoader(false); // Always hidden, even on exceptions
  }
};
```

### Manual Loader Control (If Needed)

For non-API operations, you can manually control the loader:

```js
import { useStateContext } from "@durlabh/dframework-ui";

function MyComponent() {
  const { isLoading, showLoader } = useStateContext();
  
  const processData = async () => {
    showLoader(true);
    try {
      // Heavy processing...
      await someHeavyOperation();
    } finally {
      showLoader(false);
    }
  };
  
  return (
    <div>
      {isLoading && <p>Processing...</p>}
      <button onClick={processData}>Process</button>
    </div>
  );
}
```

### Accessing Snackbar

Access snackbar for showing messages and errors:

```js
import { useStateContext } from "@durlabh/dframework-ui";

function MyComponent() {
  const { showMessage, showError } = useStateContext();
  
  const handleAction = () => {
    showMessage('Success!', 'Operation completed');
    // or
    showError('Error!', 'Something went wrong');
  };
  
  return <button onClick={handleAction}>Perform Action</button>;
}
```

### App-Level State Management

Use the provided setter methods for app-level state:

```js
import { useStateContext } from "@durlabh/dframework-ui";

function MyComponent() {
  const { 
    setPageTitle, 
    setUserData, 
    setTimeZone, 
    stateData 
  } = useStateContext();
  
  useEffect(() => {
    setPageTitle({ 
      titleHeading: 'Dashboard', 
      title: 'My Dashboard' 
    });
    setUserData({ name: 'John Doe', role: 'Admin' });
    setTimeZone('America/New_York');
  }, []);
  
  return <div>Welcome {stateData.userData?.name}</div>;
}
```

### Accessing dayjs

Access the configured dayjs instance with UTC and timezone plugins:

```js
import { useStateContext } from "@durlabh/dframework-ui";

function MyComponent() {
  const { dayjs } = useStateContext();
  
  const formattedDate = dayjs().format('YYYY-MM-DD');
  const utcDate = dayjs().utc().format();
  
  return <div>Current date: {formattedDate}</div>;
}
```

### Accessing i18n

Access translation utilities directly:

```js
import { useStateContext } from "@durlabh/dframework-ui";

function MyComponent() {
  const { t, i18n } = useStateContext();
  
  return (
    <div>
      <h1>{t('welcome')}</h1>
      <p>Current language: {i18n.language}</p>
    </div>
  );
}
```

## API Reference

### StateProvider Props

| Property | Type | Description |
|----------|------|-------------|
| `apiEndpoints` | `object` | API endpoint configuration (e.g., `{ default: 'http://api.example.com' }`) |
| `children` | `ReactNode` | Child components |

### useStateContext() Hook

Returns an object with the following properties:

**Loader Management:**
| Property | Type | Description |
|----------|------|-------------|
| `isLoading` | `boolean` | Current loading state |
| `showLoader` | `(flag: boolean) => void` | Set loading state; pass `true` to show the loader and `false` to hide it |

**Framework Utilities:**
| Property | Type | Description |
|----------|------|-------------|
| `dayjs` | `object` | dayjs instance with UTC and timezone plugins |
| `t` | `function` | Translation function from i18next |
| `i18n` | `object` | i18n instance from react-i18next |
| `showMessage` | `function` | Show a snackbar message |
| `showError` | `function` | Show an error snackbar |

**App-Level State:**
| Property | Type | Description |
|----------|------|-------------|
| `stateData` | `object` | Application state (pageTitle, userData, locale, timeZone, etc.) |
| `setPageTitle` | `function` | Set page title |
| `setUserData` | `function` | Set user data |
| `setLocale` | `function` | Set application locale |
| `setTimeZone` | `function` | Set timezone |
| `setDateTimeFormat` | `function` | Set date/time format |
| `setModal` | `function` | Set modal state |
| `setPageBackButton` | `function` | Set page back button |

**API Utilities:**
| Property | Type | Description |
|----------|------|-------------|
| `buildUrl` | `function` | Build API URLs |
| `getApiEndpoint` | `function` | Get API endpoint by key |
| `setApiEndpoint` | `function` | Set API endpoint |
| `formatDate` | `function` | Format dates with timezone support |
| `systemDateTimeFormat` | `function` | Get system date/time format |

## State Management

StateProvider uses individual setter methods for clean, type-safe state management:

**Setting App-Level State:**
```js
const { setPageTitle, setUserData, setLocale, setTimeZone } = useStateContext();

setPageTitle({ title: 'My Page' });
setUserData(userData);
setLocale('es');
setTimeZone('America/New_York');
```

### Grid and Form Components

Grid and Form manage their own loading state. Custom callers of HTTP or CRUD helpers must manage their own loading state.

### Custom HTTP Requests

Import the public helpers from the package root; distribution subpaths are not exported.

```js
import { httpRequest, crudHelper } from '@durlabh/dframework-ui';

const record = await crudHelper.getRecord({ model, id, api });
await httpRequest({ url: '/api/data', params: { id: 1 } });
```

HTTP and CRUD helpers perform transport/data operations and propagate errors. Grid and Form manage their own loading state. Callers making their own requests should manage local loading or wrap the operation in StateProvider's `showLoader(true)` / `finally { showLoader(false); }`, as shown above.

# Grid request parameters and refresh

`GridBase` and model grids accept `extraParamsComparison="value"` to avoid a
list request when a parent supplies a new object containing the same parameter
values. The default remains `"reference"` for backwards compatibility. Value
mode compares immutable plain objects and arrays, preserves array order and
missing/undefined distinctions, and compares other values by identity. Traversal
is limited to 1,000 values; unsupported or oversized data falls back to treating
the parameters as changed. No request data is serialized or modified.

Use `refreshKey` (for example, an incrementing number) when a successful mutation
changes server data without changing the query. Changing it fetches the current
list without remounting the grid or resetting its layout, sorting, or pagination.
It is not sent to the server. Parameter changes and a refresh in the same render
produce one list request. Existing list cancellation and export behavior apply.

```jsx
<model.Grid
    extraParams={{ selectedClients, statusId }}
    extraParamsComparison="value"
    refreshKey={orderRevision}
/>
```

## Selection validation in v3

Use `validate: 'selection'` on a `select` or `remoteSelect` to validate the original selection without casting numeric IDs to strings. The rule checks presence only. The server still verifies the ID, permissions and tenant scope.

```js
const columns = [
  { field: 'ProductId', label: 'Product', type: 'remoteSelect', lookup: 'Product', required: true, validate: 'selection' },
  { field: 'Side', label: 'Side', type: 'select', lookup: 'Side', required: true, validate: 'selection', treatZeroAsEmpty: false },
  { field: 'Days', label: 'Days', type: 'select', lookup: 'Day', multiSelect: true, required: true, validate: 'selection' }
];
```

Required single selections reject null, undefined, the empty string, 0 and '0'. Set `treatZeroAsEmpty: false` for enums where zero is a real choice. The select control also respects that setting when applying lookup defaults. Required multi-selects need a nonempty array, including when the only selected value is zero. Optional arrays accept null and undefined. Convert serialized lists to arrays on load. Use `requiredMessageKey` on a required multi-select to reuse an application translation. The rule uses the model's existing `requiredIfNew` convention. Existing function validators and model schema overrides remain available.

`UiModel.mapLookupItem(record)` normalizes a two-element tuple or an object to a new option. Object keys use the first non-nullish value from `LookupId`, `value`, `id` and the first non-nullish label from `DisplayValue`, `label`, `name`. Other object properties survive. Keep numeric coercion, request scoping and response envelopes in the consuming adapter.

## Optional v3 modules

### Model forms

Breaking changes from version 2 are listed in [migration.md](migration.md). Import @mantine/core/styles.layer.css and @mantine/dates/styles.layer.css once in the host. Model forms, grid filters and date inputs use Mantine; a host FrameworkProvider or MantineProvider is reused when present.

- Layouts, column callbacks and beforeSubmit receive `form`. Read `form.values`, `form.errors`, `form.touched` and `form.dirty`. Use `form.setFieldValue(name, value)` for edits. The underlying TanStack Form instance is `form.api`. Select callbacks receive the original typed value and options.
- UiModel.getValidationSchema returns a Zod 4 object. Supply Zod field schemas in validationSchema overrides. A field override replaces its generated rules.
- Column validate(schema, context) and applyCustomValidation return a Zod schema. Use schema.refine for a field. Use context.check(message, (value, record) => value >= record.Start) for synchronous record checks. A predicate can return a specific error string. The context exposes z. The save callback receives the form values with strings trimmed and `number` columns as a number or null. Schema transforms are for validation only.
- A `disabled` function on a column receives the form, which also carries `form`, `formik` (the same form) and `isAdd`.

The root entry requires the Mantine, TanStack Form, TanStack Table, TanStack Virtual and Zod peers. Import only the modules a screen needs. Optional peers are external and the consumer supplies providers. Do not import these features through the root barrel.

| Import suffix | Exports and contract | Extra peers |
| --- | --- | --- |
| /forms | ConfigForm, LookupSelect, DateRangeField, DatePicker, DateTimePicker and TimePicker. Wrap with MantineProvider and optionally DatesProvider. Load core and dates styles in the application. | @mantine/core, @mantine/hooks, @mantine/dates, @tanstack/react-form, zod |
| /dates | dateIssue returns null or invalid, min, max, range for calendar comparisons. Empty values are handled by the caller. | Existing dayjs |
| /selection | mapLookupItem and getSelectionSchema for existing UiModel validation contexts | None |
| /lookups | useLookup under a consumer QueryClientProvider | @tanstack/react-query |
| /virtual | VirtualList accepts count, estimateSize, renderRow and optional measurement, getItemKey, overscan and onScroll. Give the parent a height. | @tanstack/react-virtual |
| /charts | BarChart, LineChart, PieChart and LayeredChart support multi-series plots, drill-down and custom SVG layers. SeriesChart accepts parallel categories and values, kind bar or line, accessible label, optional xLabel, yLabel, color and height in pixels. | @tanstack/charts |

```jsx
import { ConfigForm } from '@durlabh/dframework-ui/forms';
import { z } from 'zod';

const schema = z.object({ name: z.string().trim().min(1) });
const fields = [{ name: 'name', label: 'Name', required: true }];
function NameEditor({ record, save }) {
    return <ConfigForm key={record.id} initialValues={{ name: record.name }} schema={schema}
        fields={fields} onSubmit={save} submitLabel="Save" />;
}
```

Use a Zod schema for all validation, including requiredness. The required flag displays an asterisk. Supported types are text, textarea, checkbox, select, number and date. Supply Mantine options via props or a field render function receiving field, form and inputProps. Include IDs in the schema if they must survive parsing. Use pure schema transforms because validation and parsing can run separately. The consumer owns permissions, server errors, record keys and persistence. DateRangeField takes an ISO calendar-day pair, translated labels (start, end, accept, cancel), format, inclusive min/max and an optional maxRangeDays. A valid range commits on Apply or outside dismissal. Escape and Cancel discard the draft.

For useLookup supply a queryKey array including endpoint identity, tenant, scope, parent IDs and any locale affecting labels. The hook appends search text or the selected ID, including zero. The load callback receives query or lookupId and an AbortSignal and returns normalized options. Set enabled false to disable requests. Set resolveSelection true separately only to resolve labels in a disabled control. Clear queries on session changes and enforce authorization on the server.

VirtualList isolates TanStack Virtual's mutable instance with the React Compiler use-no-memo directive. Its callbacks expose row data and the scroll element, never the instance. Use stable item keys for changing data and measure for variable heights.

For a v3 select callback use `onChange: selectionChange({ reset: { childId: null }, copy: { code: 'sku' } })` from the selection entry. Resets skip immediate validation. Copies run only for a matching option and retain zero. Supply afterChange for domain work that must run last. Remote selects pass the options loaded so far, which include the picked one.


### Model control migration

The model still supplies columns, lookups, rules, actions and relations. Mantine renders the model form, its fields and related-record tabs. A host MantineProvider is reused when available. Import the layered styles once. Use CSS properties for form wrapper styles and option styles. Prefer accessible labels and roles in tests over library-specific classes.

AppModal owns the dialog surface, focus and dismissal behavior. Use ConfirmDialog or DialogComponent for confirmations and TaskDialog for actions. For custom layouts use AppModal with open, onClose, title, children and actions, or compound with AppModal.Header, Title and Body. Grid preferences retain their own private dialog. Grid lookup filters and remote select fields render through LookupSelect. For independent lookups, LookupSelect takes typed options and saved rows, an emptyValue, onSearch and onChange. Applications own the query key and authorization.

### Configured navigation and actions

Import `ViewTabs`, `ChoiceGroup` and `ActionMenu` from the package root. Provide an array of options with unique string, number or boolean `value`, display `label` and optional `key`, `disabled`, `hidden` or `icon`. Use explicit stable values when permissions change. Each host owns its permission checks, localization, data and routes.

- `ViewTabs` takes `value`, `onChange(next)`, `aria-label` and optional `grow`. Panels stay in the host. Options can provide `id` and `panelId` to link external panels.
- `ChoiceGroup` follows the same value contract. Use `clearable` to emit null on a second click. Give icon-only choices an `ariaLabel`.
- `ActionMenu` takes a single focusable, ref-forwarding `trigger` element and `onSelect(value, event)`. An item's `onClick(event)` overrides that callback. Pass `withinPortal={false}` for a local focus trap.
- `SplitButton` takes the same options, `onAction(value, event)` for the main button and `menuLabel` for the accessible name of the menu button. Choosing a menu item makes it the main action. Option `color` is a Mantine colour name.
- `TaskDialog` takes `open`, `title`, `cancelLabel`, `actionLabel`, `onClose` and either `onAction` for a deliberate click or `onSubmit` for native form validation and Enter. Use `disabled` to block the primary action and `busy` to block both actions and dismissal. The host owns confirmation and request state.

### Shared helpers

These are exported from the package root.

- `layers`: the z-index scale the library uses for portalled content: `modal`, `popover`, `nested` and `tooltip`, in rising order. Place host layers relative to it instead of repeating numbers.
- `dialogWidths`: the pixel widths behind the `xs` to `xl` dialog sizes.
- `throwIfAborted(result)` and `throwIfQueryFailed(result, fallbackMessage)`: `httpRequest` resolves a cancelled call to `{ aborted: true }` and a failed one to an error object. Call these in a query function so a cancellation throws an `AbortError` and a failure throws an `Error` with the server message.
- `GridCellButton`: a keyboard-reachable click target for a grid cell, with `onActivate`, `disabled` and `className` (default `df-grid-link`).
- `useTranslationOptions(t, i18n)`: a stable `{ t, i18n }` object that changes only with the translator or the language.
- `Typography`: text with `variant`, `component`, `text` and `name`; `noWrap` truncates and `gutterBottom` adds a bottom margin.
- `HelpModal` takes `iframeId` and `PageTitle` takes `titleClass` when the host's class names or ids differ from the defaults.

## Personal Excel subscriptions

Wrap the app in `GridSubscriptionProvider` with `enabled`, `request`, `email`, `zone` and `manageUrl`. The default is off. When enabled, every server-backed grid with Excel export and export permission gets Subscribe. Grouped views and local rows are excluded. Set `subscribe: false` on a model to opt out.

The provider captures the final Excel request and opens the scheduling dialog. Every filter is saved without extra code. The dialog and the email list them by column name and option text; dates can be changed in the dialog. Pass the same `request(action, id, settings, snapshot, sendNow)` adapter to `GridSubscriptionList` along with the URL search params, their setter and an `openView(id)` callback. The server validates filters and checks the owner's current permissions on every run.

When the page picks its dates with a preset such as Last 7 Days, wrap its grids in `<GridSubscriptionPeriod value={{ field, rule: { mode, unit, count, offset } }}>`. For dates sent as parameters, `field` is `startDate`, `fromDate` or `dateFrom`. `mode` is `last`, `previous` or `current`; `unit` is `day`, `week`, `month`, `quarter` or `year`. A subscription then starts with that rolling period for the filter on `field`. Without it, dates start as fixed and the user can change them in the dialog.
