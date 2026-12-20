import { Checkbox, Stack } from '@mantine/core';

/**
 * Builds a tree structure from a flat array of data.
 * 
 * @param {Array<Object>} data - The array of items to build the tree from.
 * @param {string|number} data[].ParentId - The ID of the parent item.
 * @param {string} data[].ParentName - The label for the parent item.
 * @param {string|number} data[].value - The unique value of the item.
 * @param {string} data[].label - The label for the item.
 * @returns {Array<Object>} The tree structure containing parent and child nodes.
 */
const buildTree = (data = []) => {
  const tree = {};
  data.forEach((item) => {
    if (item.ParentId && tree[item.ParentId]) {
      tree[item.ParentId].children.push({
        value: item.value?.toString(),
        label: item.label
      });
    } else {
      tree[item.ParentId] = {
        label: item.ParentName,
        value: "Parent" + item.ParentId.toString(),
        children: [{
          value: item.value?.toString(),
          label: item.label
        }]
      };
    }
  });
  return Object.values(tree);
};

/**
 * Renders a tree view component with checkboxes for selection.
 * 
 * @param {Object} props - The properties passed to the component.
 * @param {Object} props.column - The column metadata, including lookup information.
 * @param {string} props.field - The name of the field in the form to bind.
 * @param {Object} props.form - The form instance for managing form state.
 * @param {Object} props.lookups - The lookup data for populating tree items.
 * @param {Array<Object>} props.data - Additional data for the tree.
 * @param {Object} props.otherProps - Other props for customization.
 * @param {Object} props.model - The model configuration.
 * @param {Object} props.fieldConfigs - Configuration for the field, including disabled state.
 * @param {string} props.mode - The mode of the form, such as 'edit' or 'copy'.
 * @returns {JSX.Element} The rendered tree view component.
 */
export default function treeCheckBox({ column, field, form, lookups, fieldConfigs, mode }) {
  const options = lookups ? lookups[column.lookup] : [];
  const tree = buildTree(options);
  const inputValue = form.values[field]?.length ? form.values[field].split(", ") : [];
  const isDisabled = column.readOnly || (mode !== 'copy' && fieldConfigs?.disabled);
  const choice = node => (
    <Checkbox label={node.label} checked={inputValue.includes(node.value)} disabled={isDisabled}
      onChange={event => {
        if (isDisabled) return;
        const ids = event.currentTarget.checked ? [...inputValue, node.value] : inputValue.filter(id => id !== node.value);
        form.setFieldValue(field, ids.join(', '));
      }} />
  );

  return <Stack gap="xs" mih={350}>
    {tree.map(node => <details key={node.value}>
        <summary style={{ cursor: "pointer" }}><span style={{ display: "inline-block" }}>{choice(node)}</span></summary>
        <Stack pl="lg" gap="xs">
          {node.children.map(child => <div key={child.value}>{choice(child)}</div>)}
        </Stack>
    </details>)}
  </Stack>;
}
