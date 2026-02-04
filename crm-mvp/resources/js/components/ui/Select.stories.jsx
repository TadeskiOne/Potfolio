import Select from './Select';

export default {
    title: 'UI/Select',
    component: Select,
    tags: ['autodocs'],
    argTypes: {
        label: {
            control: 'text',
        },
        error: {
            control: 'text',
        },
        disabled: {
            control: 'boolean',
        },
    },
};

const countryOptions = [
    { value: 'us', label: 'United States' },
    { value: 'uk', label: 'United Kingdom' },
    { value: 'ca', label: 'Canada' },
    { value: 'au', label: 'Australia' },
    { value: 'de', label: 'Germany' },
];

const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'pending', label: 'Pending' },
];

const orderStatusOptions = [
    { value: 'new', label: 'New' },
    { value: 'pending', label: 'Pending' },
    { value: 'processing', label: 'Processing' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' },
];

export const Default = {
    args: {
        options: countryOptions,
        placeholder: 'Select a country',
    },
};

export const WithLabel = {
    args: {
        label: 'Country',
        options: countryOptions,
        placeholder: 'Select a country',
    },
};

export const WithError = {
    args: {
        label: 'Country',
        options: countryOptions,
        placeholder: 'Select a country',
        error: 'Please select a country',
    },
};

export const Disabled = {
    args: {
        label: 'Country',
        options: countryOptions,
        placeholder: 'Select a country',
        disabled: true,
    },
};

export const StatusSelect = {
    args: {
        label: 'Status',
        options: statusOptions,
        placeholder: 'Select status',
    },
};

export const OrderStatusSelect = {
    args: {
        label: 'Order Status',
        options: orderStatusOptions,
        placeholder: 'Select order status',
    },
};

export const AllStates = {
    render: () => (
        <div className="flex flex-col gap-4 max-w-md">
            <Select
                label="Normal"
                options={countryOptions}
                placeholder="Select a country"
            />
            <Select
                label="With Error"
                options={countryOptions}
                placeholder="Select a country"
                error="This field is required"
            />
            <Select
                label="Disabled"
                options={countryOptions}
                placeholder="Select a country"
                disabled
            />
        </div>
    ),
};
