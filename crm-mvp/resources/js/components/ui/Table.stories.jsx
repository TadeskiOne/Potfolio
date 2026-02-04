import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell, TableEmpty } from './Table';
import Badge from './Badge';
import Button from './Button';

export default {
    title: 'UI/Table',
    component: Table,
    tags: ['autodocs'],
};

const sampleCustomers = [
    { id: 1, name: 'John Doe', email: 'john@example.com', orders: 12, spent: '$1,234.00', status: 'active' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', orders: 8, spent: '$876.00', status: 'active' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', orders: 3, spent: '$234.00', status: 'inactive' },
    { id: 4, name: 'Alice Brown', email: 'alice@example.com', orders: 15, spent: '$2,100.00', status: 'active' },
    { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', orders: 1, spent: '$99.00', status: 'pending' },
];

const sampleOrders = [
    { id: '#ORD-001', customer: 'John Doe', date: '2026-02-04', total: '$234.00', status: 'delivered' },
    { id: '#ORD-002', customer: 'Jane Smith', date: '2026-02-03', total: '$156.00', status: 'shipped' },
    { id: '#ORD-003', customer: 'Bob Johnson', date: '2026-02-03', total: '$89.00', status: 'processing' },
    { id: '#ORD-004', customer: 'Alice Brown', date: '2026-02-02', total: '$412.00', status: 'pending' },
    { id: '#ORD-005', customer: 'Charlie Wilson', date: '2026-02-01', total: '$67.00', status: 'cancelled' },
];

export const Default = {
    render: () => (
        <Table>
            <TableHead>
                <TableRow>
                    <TableHeader>Name</TableHeader>
                    <TableHeader>Email</TableHeader>
                    <TableHeader>Orders</TableHeader>
                    <TableHeader>Total Spent</TableHeader>
                    <TableHeader>Status</TableHeader>
                </TableRow>
            </TableHead>
            <TableBody>
                {sampleCustomers.map((customer) => (
                    <TableRow key={customer.id}>
                        <TableCell className="font-medium">{customer.name}</TableCell>
                        <TableCell>{customer.email}</TableCell>
                        <TableCell>{customer.orders}</TableCell>
                        <TableCell>{customer.spent}</TableCell>
                        <TableCell>
                            <Badge status={customer.status}>{customer.status}</Badge>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    ),
};

export const ClickableRows = {
    render: () => (
        <Table>
            <TableHead>
                <TableRow>
                    <TableHeader>Name</TableHeader>
                    <TableHeader>Email</TableHeader>
                    <TableHeader>Status</TableHeader>
                </TableRow>
            </TableHead>
            <TableBody>
                {sampleCustomers.map((customer) => (
                    <TableRow
                        key={customer.id}
                        isClickable
                        onClick={() => alert(`Clicked: ${customer.name}`)}
                    >
                        <TableCell className="font-medium">{customer.name}</TableCell>
                        <TableCell>{customer.email}</TableCell>
                        <TableCell>
                            <Badge status={customer.status}>{customer.status}</Badge>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    ),
};

export const OrdersTable = {
    render: () => (
        <Table>
            <TableHead>
                <TableRow>
                    <TableHeader>Order ID</TableHeader>
                    <TableHeader>Customer</TableHeader>
                    <TableHeader>Date</TableHeader>
                    <TableHeader>Total</TableHeader>
                    <TableHeader>Status</TableHeader>
                    <TableHeader>Actions</TableHeader>
                </TableRow>
            </TableHead>
            <TableBody>
                {sampleOrders.map((order) => (
                    <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.id}</TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell>{order.date}</TableCell>
                        <TableCell>{order.total}</TableCell>
                        <TableCell>
                            <Badge status={order.status}>{order.status}</Badge>
                        </TableCell>
                        <TableCell>
                            <Button variant="ghost" size="sm">View</Button>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    ),
};

export const WithSortableHeaders = {
    render: () => (
        <Table>
            <TableHead>
                <TableRow>
                    <TableHeader sortable sorted="asc" onSort={() => {}}>Name</TableHeader>
                    <TableHeader sortable onSort={() => {}}>Email</TableHeader>
                    <TableHeader sortable onSort={() => {}}>Orders</TableHeader>
                    <TableHeader>Status</TableHeader>
                </TableRow>
            </TableHead>
            <TableBody>
                {sampleCustomers.map((customer) => (
                    <TableRow key={customer.id}>
                        <TableCell className="font-medium">{customer.name}</TableCell>
                        <TableCell>{customer.email}</TableCell>
                        <TableCell>{customer.orders}</TableCell>
                        <TableCell>
                            <Badge status={customer.status}>{customer.status}</Badge>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    ),
};

export const EmptyState = {
    render: () => (
        <Table>
            <TableHead>
                <TableRow>
                    <TableHeader>Name</TableHeader>
                    <TableHeader>Email</TableHeader>
                    <TableHeader>Status</TableHeader>
                </TableRow>
            </TableHead>
            <TableBody>
                <TableEmpty message="No customers found" colSpan={3} />
            </TableBody>
        </Table>
    ),
};

export const WithCheckboxes = {
    render: () => (
        <Table>
            <TableHead>
                <TableRow>
                    <TableHeader className="w-12">
                        <input type="checkbox" className="rounded border-gray-300" />
                    </TableHeader>
                    <TableHeader>Name</TableHeader>
                    <TableHeader>Email</TableHeader>
                    <TableHeader>Status</TableHeader>
                </TableRow>
            </TableHead>
            <TableBody>
                {sampleCustomers.map((customer) => (
                    <TableRow key={customer.id}>
                        <TableCell>
                            <input type="checkbox" className="rounded border-gray-300" />
                        </TableCell>
                        <TableCell className="font-medium">{customer.name}</TableCell>
                        <TableCell>{customer.email}</TableCell>
                        <TableCell>
                            <Badge status={customer.status}>{customer.status}</Badge>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    ),
};
