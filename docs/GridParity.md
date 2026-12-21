# Experimental grid renderer

GridBase keeps its Premium default. Import the optional renderer from the grid entry and supply it to one grid or a subtree. The comparison requires @tanstack/react-table and @tanstack/react-virtual. Install the optional exceljs peer for local XLSX downloads. Existing consumers do not need the new entry.

```jsx
import { GridBase, GridRendererContext } from '@durlabh/dframework-ui';
import { TanStackGrid, StandaloneGrid } from '@durlabh/dframework-ui/grid';

<GridBase model={model} gridRenderer={TanStackGrid} />

<GridRendererContext.Provider value={TanStackGrid}>
    <App />
</GridRendererContext.Provider>

<StandaloneGrid rows={rows} columns={columns} getRowId={row => row.id} />
```

The application owns the choice of engine. Use a fresh mount when comparing them. GridBase still owns the model, permissions, request cancellation, server parameters, selection, preference manager, relationships and navigation. The experimental renderer adapts TanStack Table state to the subset of the imperative grid API used by those paths. It shares the existing toolbar, date and lookup inputs, filter operators and action definitions.

## Renderer contracts

- The trial uses TanStack Table for column layout and sorting and TanStack Virtual for long fixed-height lists. Variable heights and open details render without windowing to keep forms mounted. The trial has no automatic Premium fallback. The host can still choose Premium at startup.
- Client groups use the filtered and sorted records before paging. The group button expands nested rows. For tree data the last path segment identifies a leaf. For server grouping the list endpoint supplies the full childrenCount and aggregates for each group. The renderer expands only the leaves returned on that page. An ungrouped row with a null key stays visible.
- The columns panel controls visibility, position, pinning, grouping and optional aggregations. Supplied aggregation models stay fixed. Sum, average, size, minimum, maximum and application functions are supported. Local totals use the filtered input unless aggregationRowsScope is all. A paged server response can only provide whole-dataset statistics through the server contract.
- Header filters reuse column operators. The filter panel supports multiple rules, AND/OR, typed comparisons and lists. GridBase retains request debouncing, permissions, saved layouts and page limits.
- Use the existing record form for normal editing. Explicitly editable scalar cells support double click or F2, Save and Escape. The candidate waits for an asynchronous update and leaves a failed edit open. Custom editors remain application-owned.
- Local CSV and Excel exports include eligible visible fields in display order, restricted to selected records if present. Server CSV, Excel, HTML, XML, JSON and custom actions use the existing request handler and export limits. Pivot is excluded.

## Validation

Run yarn test with tests/grid-server-grouping.test.jsx, tests/grid-preferences.test.jsx and tests/tanstack-grid.test.jsx. The shared cases compare the two renderers, including the server total across pages. For Playbook, follow frontend/docs/grid-parity.md on the matching branch. Verify authenticated actions, cross-page preferences, localized filters, backend exports and representative large records before a default switch. The adapter targets the application contracts exercised here. Third-party grid slots, styling selectors and the full Premium imperative API are outside the compatibility guarantee.
