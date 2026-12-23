import { useCallback } from "react";
import { Text } from '@mantine/core';

const TransferField = ({ component, name, form, field, column, tTranslate = (key) => key, tOpts }) => {
    const value = form.values[name || field];
    const { setFieldValue } = form;
    const Component = component || column.relation;
    const onAssignChange = useCallback((value) => {
        if (column.readOnly) return;
        setFieldValue(name || field, value);
    }, [column.readOnly, setFieldValue, name, field]);
    return (
        <div>
            <Text my={10} fz={20}>{`${tTranslate("Available", tOpts)} ${tTranslate(column.label, tOpts)}`}</Text>
            <Component selected={value} available={true} onAssignChange={onAssignChange} disableCellRedirect={column.disableCellRedirect} readOnly={column.readOnly} showPageTitle={false} />
            <Text my={10} fz={20}>{`${tTranslate("Assigned", tOpts)} ${tTranslate(column.label, tOpts)}`}</Text>
            <Component selected={value} assigned={true} onAssignChange={onAssignChange} disableCellRedirect={column.disableCellRedirect} readOnly={column.readOnly} showPageTitle={false} />
        </div>
    );
}

export default TransferField;
