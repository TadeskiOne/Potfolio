import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
    Plus,
    Search,
    Filter,
    Download,
    Eye,
    Edit2,
    Trash2,
    CheckSquare,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell, TableEmpty } from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';
import Badge from '@/components/ui/Badge';
import Pagination from '@/components/ui/Pagination';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useOrders, useUpdateOrderStatus, useBulkUpdateOrderStatus, useDeleteOrder } from '@/hooks/useOrders';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/cn';

const statusOptions = [
    { value: '', label: 'Всі статуси' },
    { value: 'new', label: 'Новий' },
    { value: 'processing', label: 'В обробці' },
    { value: 'shipped', label: 'Відправлено' },
    { value: 'delivered', label: 'Доставлено' },
    { value: 'completed', label: 'Завершено' },
    { value: 'cancelled', label: 'Скасовано' },
    { value: 'returned', label: 'Повернення' },
];

const statusLabels = {
    new: 'Новий',
    processing: 'В обробці',
    shipped: 'Відправлено',
    delivered: 'Доставлено',
    completed: 'Завершено',
    cancelled: 'Скасовано',
    returned: 'Повернення',
};

export default function OrdersPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [selectedOrders, setSelectedOrders] = useState([]);
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
    const [newStatus, setNewStatus] = useState('');

    const page = parseInt(searchParams.get('page') || '1');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';

    const { data, isLoading } = useOrders({ page, search, status });
    const updateStatus = useUpdateOrderStatus();
    const bulkUpdateStatus = useBulkUpdateOrderStatus();
    const deleteOrder = useDeleteOrder();

    const orders = data?.data || [];
    const meta = data?.meta || { current_page: 1, last_page: 1, total: 0 };

    const handleSearch = (value) => {
        const params = new URLSearchParams(searchParams);
        if (value) {
            params.set('search', value);
        } else {
            params.delete('search');
        }
        params.set('page', '1');
        setSearchParams(params);
    };

    const handleFilterChange = (key, value) => {
        const params = new URLSearchParams(searchParams);
        if (value) {
            params.set(key, value);
        } else {
            params.delete(key);
        }
        params.set('page', '1');
        setSearchParams(params);
    };

    const handlePageChange = (newPage) => {
        const params = new URLSearchParams(searchParams);
        params.set('page', newPage.toString());
        setSearchParams(params);
    };

    const handleSelectOrder = (orderId) => {
        setSelectedOrders((prev) =>
            prev.includes(orderId)
                ? prev.filter((id) => id !== orderId)
                : [...prev, orderId]
        );
    };

    const handleSelectAll = () => {
        if (selectedOrders.length === mockOrders.length) {
            setSelectedOrders([]);
        } else {
            setSelectedOrders(mockOrders.map((o) => o.id));
        }
    };

    const handleBulkStatusUpdate = async () => {
        await bulkUpdateStatus.mutateAsync({ ids: selectedOrders, status: newStatus });
        setSelectedOrders([]);
        setIsStatusModalOpen(false);
        setNewStatus('');
    };

    const mockOrders = orders.length > 0 ? orders : [
        { id: 1234, customer: { id: 1, name: 'Іван Петренко' }, status: 'new', total: 5000, items_count: 3, created_at: '2024-03-01T10:30:00', manager: 'Адмін' },
        { id: 1233, customer: { id: 2, name: 'Марія Коваленко' }, status: 'processing', total: 8500, items_count: 5, created_at: '2024-02-28T14:15:00', manager: 'Менеджер' },
        { id: 1232, customer: { id: 3, name: 'Олександр Шевченко' }, status: 'shipped', total: 3200, items_count: 2, created_at: '2024-02-27T09:45:00', manager: 'Адмін' },
        { id: 1231, customer: { id: 1, name: 'Іван Петренко' }, status: 'delivered', total: 12000, items_count: 8, created_at: '2024-02-26T16:20:00', manager: 'Менеджер' },
        { id: 1230, customer: { id: 2, name: 'Марія Коваленко' }, status: 'completed', total: 6500, items_count: 4, created_at: '2024-02-25T11:00:00', manager: 'Адмін' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Замовлення</h1>
                    <p className="text-gray-500">Управління замовленнями магазину</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                        <Download className="h-4 w-4" />
                        Експорт
                    </Button>
                    <Button size="sm">
                        <Plus className="h-4 w-4" />
                        Нове замовлення
                    </Button>
                </div>
            </div>

            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Пошук за номером, клієнтом..."
                                    defaultValue={search}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 md:w-64"
                                />
                            </div>
                            <Select
                                options={statusOptions}
                                value={status}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                className="w-40"
                            />
                        </div>

                        {selectedOrders.length > 0 && (
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">
                                    Вибрано: {selectedOrders.length}
                                </span>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setIsStatusModalOpen(true)}
                                >
                                    Змінити статус
                                </Button>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card>
                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <LoadingSpinner size="lg" />
                    </div>
                ) : (
                    <>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableHeader className="w-12">
                                        <input
                                            type="checkbox"
                                            checked={selectedOrders.length === mockOrders.length && mockOrders.length > 0}
                                            onChange={handleSelectAll}
                                            className="rounded border-gray-300"
                                        />
                                    </TableHeader>
                                    <TableHeader>Замовлення</TableHeader>
                                    <TableHeader>Клієнт</TableHeader>
                                    <TableHeader>Статус</TableHeader>
                                    <TableHeader>Товарів</TableHeader>
                                    <TableHeader>Сума</TableHeader>
                                    <TableHeader>Менеджер</TableHeader>
                                    <TableHeader>Дії</TableHeader>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {mockOrders.length === 0 ? (
                                    <TableEmpty message="Замовлень не знайдено" colSpan={8} />
                                ) : (
                                    mockOrders.map((order) => (
                                        <TableRow key={order.id}>
                                            <TableCell>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedOrders.includes(order.id)}
                                                    onChange={() => handleSelectOrder(order.id)}
                                                    className="rounded border-gray-300"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Link
                                                    to={`/orders/${order.id}`}
                                                    className="font-medium text-blue-600 hover:text-blue-700"
                                                >
                                                    #{order.id}
                                                </Link>
                                                <p className="text-xs text-gray-500">
                                                    {formatDateTime(order.created_at)}
                                                </p>
                                            </TableCell>
                                            <TableCell>
                                                <Link
                                                    to={`/customers/${order.customer.id}`}
                                                    className="text-gray-900 hover:text-blue-600"
                                                >
                                                    {order.customer.name}
                                                </Link>
                                            </TableCell>
                                            <TableCell>
                                                <Badge status={order.status}>
                                                    {statusLabels[order.status]}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{order.items_count}</TableCell>
                                            <TableCell className="font-medium">
                                                {formatCurrency(order.total)}
                                            </TableCell>
                                            <TableCell className="text-gray-500">
                                                {order.manager}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1">
                                                    <Link
                                                        to={`/orders/${order.id}`}
                                                        className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                    <button className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                                                        <Edit2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                        <div className="border-t border-gray-200 px-6 py-4">
                            <Pagination
                                currentPage={meta.current_page}
                                totalPages={meta.last_page}
                                onPageChange={handlePageChange}
                            />
                        </div>
                    </>
                )}
            </Card>

            <Modal
                isOpen={isStatusModalOpen}
                onClose={() => setIsStatusModalOpen(false)}
                title="Змінити статус замовлень"
                size="sm"
            >
                <p className="mb-4 text-gray-600">
                    Вибрано замовлень: {selectedOrders.length}
                </p>
                <Select
                    label="Новий статус"
                    options={statusOptions.filter((s) => s.value !== '')}
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                />
                <ModalFooter>
                    <Button variant="ghost" onClick={() => setIsStatusModalOpen(false)}>
                        Скасувати
                    </Button>
                    <Button
                        onClick={handleBulkStatusUpdate}
                        isLoading={bulkUpdateStatus.isPending}
                        disabled={!newStatus}
                    >
                        Застосувати
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
}
