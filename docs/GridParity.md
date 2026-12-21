# Grid migration for 2.0

Model grids and GridBase use TanStack Table and TanStack Virtual. Install both React peers. Remove MUI Grid and its license initialization. The optional exceljs peer enables local XLSX downloads.

Use model.Grid or GridBase for model configuration and import StandaloneGrid from @durlabh/dframework-ui/grid for local tables. Import the getGrid*Operators helpers from @durlabh/dframework-ui/grid-operators. Pass a React ref initialized to null for apiRef. Use action descriptors with key, icon, label, disabled and onClick. Replace grid-specific slots, CSS selectors and custom editors with application renderers and forms. Only the methods implemented in useTableApi are supported.

GridBase still owns the model, permissions, request cancellation, server parameters, selection, preference manager, relationships and navigation. The renderer adapts TanStack Table state to the subset of the imperative grid API used by those paths. It shares the existing toolbar, date and lookup inputs, filter operators and action definitions.

## Renderer contracts

- The grid uses TanStack Table for column layout and sorting and TanStack Virtual for long fixed-height lists. Variable heights and open details render without windowing to keep forms mounted.
- Client groups use the filtered and sorted records before paging. The group button expands nested rows. For tree data the last path segment identifies a leaf. For server grouping the list endpoint supplies the full childrenCount and aggregates for each group. The renderer expands only the leaves returned on that page. An ungrouped row with a null key stays visible.
- The columns panel controls visibility, position, pinning, grouping and optional aggregations. Supplied aggregation models stay fixed. Sum, average, size, minimum, maximum and application functions are supported. Local totals use the filtered input unless aggregationRowsScope is all. A paged server response can only provide whole-dataset statistics through the server contract.
- Header filters reuse column operators. The filter panel supports multiple rules, AND/OR, typed comparisons and lists. GridBase retains request debouncing, permissions, saved layouts and page limits.
- Use the existing record form for normal editing. Explicitly editable scalar cells support double click or F2, Save and Escape. The grid waits for an asynchronous update and leaves a failed edit open. Custom editors remain application-owned.
- Local CSV and Excel exports include eligible visible fields in display order, restricted to selected records if present. Server CSV, Excel, HTML, XML, JSON and custom actions use the existing request handler and export limits. Models with pivotApi retain Excel With Pivot through the server export template. Interactive pivoting is excluded.

## Validation

Run yarn test with tests/grid-server-grouping.test.jsx, tests/grid-preferences.test.jsx and tests/tanstack-grid.test.jsx. The shared cases cover the server total across pages. For Playbook, follow frontend/docs/grid-parity.md on the matching branch. Verify authenticated actions, cross-page preferences, localized filters, backend exports and representative large records before release. The adapter targets the application contracts exercised here. Third-party grid slots, styling selectors and the full Premium imperative API are outside the compatibility guarantee.
