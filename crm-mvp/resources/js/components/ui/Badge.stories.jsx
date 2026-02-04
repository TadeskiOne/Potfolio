import Badge from './Badge';

export default {
    title: 'UI/Badge',
    component: Badge,
    tags: ['autodocs'],
    argTypes: {
        variant: {
            control: 'select',
            options: ['default', 'primary', 'success', 'warning', 'danger', 'info'],
        },
        status: {
            control: 'select',
            options: [
                '',
                'new',
                'pending',
                'processing',
                'shipped',
                'delivered',
                'completed',
                'cancelled',
                'returned',
                'active',
                'inactive',
            ],
        },
    },
};

export const Default = {
    args: {
        children: 'Default',
        variant: 'default',
    },
};

export const Primary = {
    args: {
        children: 'Primary',
        variant: 'primary',
    },
};

export const Success = {
    args: {
        children: 'Success',
        variant: 'success',
    },
};

export const Warning = {
    args: {
        children: 'Warning',
        variant: 'warning',
    },
};

export const Danger = {
    args: {
        children: 'Danger',
        variant: 'danger',
    },
};

export const Info = {
    args: {
        children: 'Info',
        variant: 'info',
    },
};

export const AllVariants = {
    render: () => (
        <div className="flex flex-wrap gap-2">
            <Badge variant="default">Default</Badge>
            <Badge variant="primary">Primary</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="danger">Danger</Badge>
            <Badge variant="info">Info</Badge>
        </div>
    ),
};

export const OrderStatuses = {
    render: () => (
        <div className="flex flex-wrap gap-2">
            <Badge status="new">New</Badge>
            <Badge status="pending">Pending</Badge>
            <Badge status="processing">Processing</Badge>
            <Badge status="shipped">Shipped</Badge>
            <Badge status="delivered">Delivered</Badge>
            <Badge status="completed">Completed</Badge>
            <Badge status="cancelled">Cancelled</Badge>
            <Badge status="returned">Returned</Badge>
        </div>
    ),
};

export const UserStatuses = {
    render: () => (
        <div className="flex flex-wrap gap-2">
            <Badge status="active">Active</Badge>
            <Badge status="inactive">Inactive</Badge>
        </div>
    ),
};
