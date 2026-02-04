import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Pagination from '@/components/ui/Pagination';
import { useState } from 'react';
import { Search, Filter, Download } from 'lucide-react';

export default {
    title: 'Pages/OrdersPage',
    tags: ['autodocs'],
    parameters: {
        layout: 'fullscreen',
    },
};

const mockOrders = [
    { id: '#ORD-001', customer: 'John Doe', email: 'john@example.com', items: 3, total: '$234.00', status: 'delivered', date: '2026-02-04', paymentStatus: 'paid' },
    { id: '#ORD-002', customer: 'Jane Smith', email: 'jane@example.com', items: 2, total: '$156.00', status: 'shipped', date: '2026-02-03', paymentStatus: 'paid' },
    { id: '#ORD-003', customer: 'Bob Johnson', email: 'bob@example.com', items: 1, total: '$89.00', status: 'processing', date: '2026-02-03', paymentStatus: 'paid' },
    { id: '#ORD-004', customer: 'Alice Brown', email: 'alice@example.com', items: 5, total: '$412.00', status: 'pending', date: '2026-02-02', paymentStatus: 'pending' },
    { id: '#ORD-005', customer: 'Charlie Wilson', email: 'charlie@example.com', items: 1, total: '$67.00', status: 'cancelled', date: '2026-02-01', paymentStatus: 'refunded' },
    { id: '#ORD-006', customer: 'Diana Miller', email: 'diana@example.com', items: 4, total: '$567.00', status: 'new', date: '2026-02-04', paymentStatus: 'pending' },
    { id: '#ORD-007', customer: 'Edward Davis', email: 'edward@example.com', items: 2, total: '$234.00', status: 'returned', date: '2026-01-28', paymentStatus: 'refunded' },
    { id: '#ORD-008', customer: 'Fiona Garcia', email: 'fiona@example.com', items: 6, total: '$789.00', status: 'delivered', date: '2026-01-25', paymentStatus: 'paid' },
];

const statusTabs = [
    { label: 'Всі', value: 'all', count: 1247 },
    { label: 'Нові', value: 'new', count: 23 },
    { label: 'В обробці', value: 'processing', count: 45 },
    { label: 'Відправлені', value: 'shipped', count: 78 },
    { label: 'Доставлені', value: 'delivered', count: 1056 },
    { label: 'Скасовані', value: 'cancelled', count: 45 },
];

const OrdersPageMockup = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [activeTab, setActiveTab] = useState('all');
    const [selectedOrders, setSelectedOrders] = useState([]);

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Замовлення</h1>
                    <p className="text-gray-500">Управління замовленнями магазину</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline">
                        <Download className="mr-2 h-4 w-4" />
                        Експорт
                    </Button>
                </div>
            </div>

            {/* Status Tabs */}
            <div className="mb-4 flex gap-1 overflow-x-auto rounded-lg bg-gray-100 p-1">
                {statusTabs.map((tab) => (
                    <button
                        key={tab.value}
                        onClick={() => setActiveTab(tab.value)}
                        className={`flex items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                            activeTab === tab.value
                                ? 'bg-white text-gray-900 shadow-sm'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        {tab.label}
                        <span className={`rounded-full px-2 py-0.5 text-xs ${
                            activeTab === tab.value
                                ? 'bg-blue-100 text-blue-600'
                                : 'bg-gray-200 text-gray-600'
                        }`}>
                            {tab.count}
                        </span>
                    </button>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative w-full sm:w-80">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Пошук замовлень..."
                                className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                                <Filter className="mr-2 h-4 w-4" />
                                Фільтри
                            </Button>
                            {selectedOrders.length > 0 && (
                                <Button size="sm">
                                    Дії ({selectedOrders.length})
                                </Button>
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableHeader className="w-12">
                                    <input type="checkbox" className="rounded border-gray-300" />
                                </TableHeader>
                                <TableHeader>Замовлення</TableHeader>
                                <TableHeader>Клієнт</TableHeader>
                                <TableHeader>Товарів</TableHeader>
                                <TableHeader>Сума</TableHeader>
                                <TableHeader>Статус</TableHeader>
                                <TableHeader>Оплата</TableHeader>
                                <TableHeader>Дата</TableHeader>
                                <TableHeader></TableHeader>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {mockOrders.map((order) => (
                                <TableRow key={order.id} isClickable>
                                    <TableCell>
                                        <input type="checkbox" className="rounded border-gray-300" />
                                    </TableCell>
                                    <TableCell className="font-medium text-blue-600">{order.id}</TableCell>
                                    <TableCell>
                                        <div>
                                            <div className="font-medium">{order.customer}</div>
                                            <div className="text-sm text-gray-500">{order.email}</div>
                                        </div>
                                    </TableCell>
                                    <TableCell>{order.items}</TableCell>
                                    <TableCell className="font-medium">{order.total}</TableCell>
                                    <TableCell>
                                        <Badge status={order.status}>{order.status}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={order.paymentStatus === 'paid' ? 'success' : order.paymentStatus === 'refunded' ? 'warning' : 'default'}>
                                            {order.paymentStatus}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-gray-500">{order.date}</TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="sm">Переглянути</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <div className="mt-4 flex items-center justify-between">
                <div className="text-sm text-gray-500">
                    Показано 1-8 з 1,247 замовлень
                </div>
                <Pagination
                    currentPage={currentPage}
                    totalPages={156}
                    onPageChange={setCurrentPage}
                />
            </div>
        </div>
    );
};

export const Default = {
    render: () => <OrdersPageMockup />,
};

export const Mobile = {
    parameters: {
        viewport: {
            defaultViewport: 'mobile1',
        },
    },
    render: () => <OrdersPageMockup />,
};
