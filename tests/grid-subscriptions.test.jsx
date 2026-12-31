import { MantineProvider } from '@mantine/core';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vite-plus/test';
import { describeFilters } from '../src/lib/components/Grid/TableControls';
import GridSubscriptionDialog from '../src/lib/components/Grid/GridSubscriptionDialog';
import GridSubscriptionList from '../src/lib/components/Grid/GridSubscriptionList';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (_, fallback) => fallback }) }));
window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
afterEach(cleanup);

it('saves the previewed schedule, without an editable recipient', async () => {
    const save = vi.fn();
    const preview = vi.fn(async () => ({ next: '2028-02-29 08:00', dates: [] }));
    const view = render(<MantineProvider><GridSubscriptionDialog title="Outlets" email="owner@example.invalid"
        zone="UTC" preview={preview} save={save} close={vi.fn()} snapshot={{ parameters: { cols: '[{}]' } }} /></MantineProvider>);
    fireEvent.change(await view.findByLabelText('Schedule'), { target: { value: 'monthly' } });
    fireEvent.change(await view.findByLabelText('Day'), { target: { value: '0' } });
    expect(view.queryByDisplayValue('owner@example.invalid')).toBeNull();
    await waitFor(() => expect(view.getByText('Save and send now').closest('button').disabled).toBe(false));
    fireEvent.click(view.getByText('Save and send now'));
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ schedule: expect.objectContaining({
        frequency: 'monthly', monthDay: 0, zone: 'UTC'
    }) }), true);
});

it('opening an unsubscribe link only lists subscriptions until confirmation', async () => {
    const request = vi.fn(async () => [{ id: 4, active: true, settings: { name: 'My outlets', schedule: { frequency: 'daily' } } }]);
    const view = render(<MantineProvider><GridSubscriptionList request={request} params={new URLSearchParams('unsubscribe=4')}
        setParams={vi.fn()} openView={vi.fn()} /></MantineProvider>);
    const button = await view.findByText('Confirm unsubscribe');
    expect(request.mock.calls).toEqual([['list', 0]]);
    fireEvent.click(button);
    expect(request).toHaveBeenCalledWith('delete', 4);
});

it('describes filters by column name and option text, and leaves dates to the period list', () => {
    const columns = [
        { field: 'StatusId', headerName: 'Status', type: 'singleSelect', valueOptions: [{ value: 1, label: 'Open' }, { value: 2, label: 'Closed' }] },
        { field: 'IsSmart', headerName: 'Smart', type: 'boolean' }, { field: 'Name', headerName: 'Name', type: 'string' }
    ];
    const operators = () => [{ value: 'isAnyOf', label: 'is any of' }, { value: 'is', label: 'is' },
        { value: 'contains', label: 'contains' }, { value: 'isEmpty', label: 'is empty', requiresFilterValue: false }];
    const describe = (model, scope = []) => describeFilters(model, scope, columns, operators, { filterValueTrue: 'Yes', filterValueFalse: 'No', filterPanelOperatorOr: 'Or' });
    expect(describe({ items: [{ field: 'StatusId', operator: 'isAnyOf', value: [1, '2'] }, { field: 'IsSmart', operator: 'is', value: 'true' }],
        quickFilterValues: ['north', 'east'] }, [{ field: 'OutletId', operator: '=', value: 0 }, { field: 'CreatedOn', type: 'dateTime', operator: 'before', value: '2028-01-08' }]))
        .toEqual(['Status is any of Open, Closed', 'Smart is Yes', 'north east', 'outlet id = 0']);
    expect(describe({ logicOperator: 'or', items: [{ field: 'Name', operator: 'contains', value: 'a' }, { field: 'Name', operator: 'isEmpty', value: '' }] }))
        .toEqual(['Name contains a or Name is empty']);
});
