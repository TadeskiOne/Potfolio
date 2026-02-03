import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search, Filter, Download, Upload, Eye, Edit2, Trash2, Mail, Phone } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell, TableEmpty } from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Badge from '@/components/ui/Badge';
import Pagination from '@/components/ui/Pagination';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useCustomers, useCreateCustomer, useDeleteCustomer } from '@/hooks/useCustomers';
import { formatCurrency, formatDate } from '@/utils/cn';

const statusOptions = [
    { value: '', label: 'Всі статуси' },
    { value: 'active', label: 'Активний' },
    { value: 'inactive', label: 'Неактивний' },
];

const segmentOptions = [
    { value: '', label: 'Всі сегменти' },
    { value: 'vip', label: 'VIP' },
    { value: 'regular', label: 'Постійний' },
    { value: 'new', label: 'Новий' },
];

export default function CustomersPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    const page = parseInt(searchParams.get('page') || '1');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const segment = searchParams.get('segment') || '';

    const { data, isLoading, error } = useCustomers({ page, search, status, segment });
    const createCustomer = useCreateCustomer();
    const deleteCustomer = useDeleteCustomer();

    const customers = data?.data || [];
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

    const handleDelete = async () => {
        if (selectedCustomer) {
            await deleteCustomer.mutateAsync(selectedCustomer.id);
            setIsDeleteModalOpen(false);
            setSelectedCustomer(null);
        }
    };

    const mockCustomers = customers.length > 0 ? customers : [
        { id: 1, name: 'Іван Петренко', email: 'ivan@example.com', phone: '+380501234567', status: 'active', segment: 'vip', orders_count: 15, total_spent: 45000, created_at: '2024-01-15' },
        { id: 2, name: 'Марія Коваленко', email: 'maria@example.com', phone: '+380671234567', status: 'active', segment: 'regular', orders_count: 8, total_spent: 22000, created_at: '2024-02-20' },
        { id: 3, name: 'Олександр Шевченко', email: 'alex@example.com', phone: '+380931234567', status: 'inactive', segment: 'new', orders_count: 2, total_spent: 5000, created_at: '2024-03-10' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Клієнти</h1>
                    <p className="text-gray-500">Управління базою клієнтів</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                        <Upload className="h-4 w-4" />
                        Імпорт
                    </Button>
                    <Button variant="outline" size="sm">
                        <Download className="h-4 w-4" />
                        Експорт
                    </Button>
                    <Button size="sm" onClick={() => setIsCreateModalOpen(true)}>
                        <Plus className="h-4 w-4" />
                        Додати клієнта
                    </Button>
                </div>
            </div>

            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Пошук за ім'ям, email, телефоном..."
                                defaultValue={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                        </div>
                        <div className="flex gap-2">
                            <Select
                                options={statusOptions}
                                value={status}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                className="w-40"
                            />
                            <Select
                                options={segmentOptions}
                                value={segment}
                                onChange={(e) => handleFilterChange('segment', e.target.value)}
                                className="w-40"
                            />
                        </div>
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
                                    <TableHeader>Клієнт</TableHeader>
                                    <TableHeader>Контакти</TableHeader>
                                    <TableHeader>Сегмент</TableHeader>
                                    <TableHeader>Замовлень</TableHeader>
                                    <TableHeader>Сума покупок</TableHeader>
                                    <TableHeader>Статус</TableHeader>
                                    <TableHeader>Дії</TableHeader>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {mockCustomers.length === 0 ? (
                                    <TableEmpty message="Клієнтів не знайдено" colSpan={7} />
                                ) : (
                                    mockCustomers.map((customer) => (
                                        <TableRow key={customer.id} isClickable>
                                            <TableCell>
                                                <Link to={`/customers/${customer.id}`} className="font-medium text-gray-900 hover:text-blue-600">
                                                    {customer.name}
                                                </Link>
                                                <p className="text-xs text-gray-500">
                                                    Клієнт з {formatDate(customer.created_at)}
                                                </p>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col gap-1">
                                                    <span className="flex items-center gap-1 text-sm">
                                                        <Mail className="h-3 w-3 text-gray-400" />
                                                        {customer.email}
                                                    </span>
                                                    <span className="flex items-center gap-1 text-sm">
                                                        <Phone className="h-3 w-3 text-gray-400" />
                                                        {customer.phone}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={customer.segment === 'vip' ? 'warning' : 'default'}>
                                                    {customer.segment === 'vip' ? 'VIP' : customer.segment === 'regular' ? 'Постійний' : 'Новий'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{customer.orders_count}</TableCell>
                                            <TableCell>{formatCurrency(customer.total_spent)}</TableCell>
                                            <TableCell>
                                                <Badge status={customer.status}>
                                                    {customer.status === 'active' ? 'Активний' : 'Неактивний'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1">
                                                    <Link
                                                        to={`/customers/${customer.id}`}
                                                        className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                    <button className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                                                        <Edit2 className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setSelectedCustomer(customer);
                                                            setIsDeleteModalOpen(true);
                                                        }}
                                                        className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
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

            <CustomerCreateModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onCreate={createCustomer}
            />

            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Видалити клієнта?"
                size="sm"
            >
                <p className="text-gray-600">
                    Ви впевнені, що хочете видалити клієнта "{selectedCustomer?.name}"? Цю дію неможливо скасувати.
                </p>
                <ModalFooter>
                    <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>
                        Скасувати
                    </Button>
                    <Button variant="danger" onClick={handleDelete} isLoading={deleteCustomer.isPending}>
                        Видалити
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
}

function CustomerCreateModal({ isOpen, onClose, onCreate }) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        await onCreate.mutateAsync(formData);
        onClose();
        setFormData({ name: '', email: '', phone: '' });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Додати клієнта">
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Ім'я"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                />
                <Input
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                />
                <Input
                    label="Телефон"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+380"
                />
                <ModalFooter>
                    <Button variant="ghost" type="button" onClick={onClose}>
                        Скасувати
                    </Button>
                    <Button type="submit" isLoading={onCreate.isPending}>
                        Створити
                    </Button>
                </ModalFooter>
            </form>
        </Modal>
    );
}
