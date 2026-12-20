# Experimental grid renderer

GridBase keeps its Premium default. Import the optional renderer from the grid entry and supply it to one grid or a subtree. The comparison requires @tanstack/react-table and @tanstack/react-virtual. Existing consumers do not need the new entry.

```jsx
import { GridBase, GridRendererContext } from '@durlabh/dframework-ui';
import { TanStackGrid } from '@durlabh/dframework-ui/grid';

<GridBase model={model} gridRenderer={TanStackGrid} />

<GridRendererContext.Provider value={TanStackGrid}>
    <App />
</GridRendererContext.Provider>
```

The application owns the choice of engine. Use a fresh mount when comparing them. GridBase still owns the model, permissions, request cancellation, server parameters, selection, preference manager, relationships and navigation. The experimental renderer adapts TanStack Table state to the subset of the imperative grid API used by those paths. It shares the existing toolbar, date and lookup inputs, filter operators and action definitions.

## Coverage and gaps

- Compare local and server paging, single and multi-column sorting, header filters, formatted values, row click, checkbox selection, order, resizing, visibility and pinning. Virtualization starts above 40 rows with a fixed row estimate.
- Run `yarn test tests/grid-preferences.test.jsx` for shared snapshot, default/reset, stale response and refresh checks. Verify authenticated preference writes, export contents, custom renderers and conditional actions separately in a test environment.
- Active grouping, column groups, inline editing, expandable detail panels, assignment grids, selection cells and array filters fall back to Premium. They are marked with `data-grid-fallback`. Direct Premium instances are independent of this trial.
- Full operator menus, aggregation and pivot controls, keyboard cell navigation, flexible widths, variable row heights, custom grid slots, full API compatibility and export parity are outstanding. Only the server CSV action is wired in the trial toolbar. Use disposable layouts during evaluation because unsupported preference metadata may not round-trip.
- This branch keeps the Premium dependency. Review unsupported features and consumer-specific imperative API calls before considering a default switch.
