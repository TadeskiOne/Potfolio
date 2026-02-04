import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Pagination from '@/components/ui/Pagination';
import { useState } from 'react';
import { Search, Plus, Filter } from 'lucide-react';

export default {
    title: 'Pages/CustomersPage',
    tags: ['autodocs'],
    parameters: {
        layout: 'fullscreen',
    },
};

const mockCustomers = [
    { id: 1, name: 'John Doe', email: 'john@example.com', phone: '+380501234567', orders: 12, totalSpent: '$1,234.00', status: 'active', createdAt: '2025-12-15' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '+380502345678', orders: 8, totalSpent: '$876.00', status: 'active', createdAt: '2025-11-20' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', phone: '+380503456789', orders: 3, totalSpent: '$234.00', status: 'inactive', createdAt: '2025-10-10' },
    { id: 4, name: 'Alice Brown', email: 'alice@example.com', phone: '+380504567890', orders: 15, totalSpent: '$2,100.00', status: 'active', createdAt: '2025-09-05' },
    { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', phone: '+380505678901', orders: 1, totalSpent: '$99.00', status: 'active', createdAt: '2026-01-02' },
    { id: 6, name: 'Diana Miller', email: 'diana@example.com', phone: '+380506789012', orders: 6, totalSpent: '$567.00', status: 'active', createdAt: '2025-08-18' },
    { id: 7, name: 'Edward Davis', email: 'edward@example.com', phone: '+380507890123', orders: 0, totalSpent: '$0.00', status: 'inactive', createdAt: '2025-07-22' },
    { id: 8, name: 'Fiona Garcia', email: 'fiona@example.com', phone: '+380508901234', orders: 22, totalSpent: '$3,456.00', status: 'active', createdAt: '2025-06-14' },
];

const CustomersPageMockup = () => {
    const [currentPage, setCurrentPage] = useState(1);

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Клієнти</h1>
                    <p className="text-gray-500">Управління базою клієнтів</p>
                </div>
                <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Додати клієнта
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative w-full sm:w-80">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Пошук клієнтів..."
                                className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                                <Filter className="mr-2 h-4 w-4" />
                                Фільтри
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableHeader>Клієнт</TableHeader>
                                <TableHeader>Телефон</TableHeader>
                                <TableHeader>Замовлення</TableHeader>
                                <TableHeader>Витрачено</TableHeader>
                                <TableHeader>Статус</TableHeader>
                                <TableHeader>Дата реєстрації</TableHeader>
                                <TableHeader></TableHeader>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {mockCustomers.map((customer) => (
                                <TableRow key={customer.id} isClickable>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-medium text-blue-600">
                                                {customer.name.split(' ').map(n => n[0]).join('')}
                                            </div>
                                            <div>
                                                <div className="font-medium">{customer.name}</div>
                                                <div className="text-sm text-gray-500">{customer.email}</div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>{customer.phone}</TableCell>
                                    <TableCell>{customer.orders}</TableCell>
                                    <TableCell className="font-medium">{customer.totalSpent}</TableCell>
                                    <TableCell>
                                        <Badge status={customer.status}>{customer.status}</Badge>
                                    </TableCell>
                                    <TableCell className="text-gray-500">{customer.createdAt}</TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="sm">Детальніше</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <div className="mt-4 flex items-center justify-between">
                <div className="text-sm text-gray-500">
                    Показано 1-8 з 247 клієнтів
                </div>
                <Pagination
                    currentPage={currentPage}
                    totalPages={31}
                    onPageChange={setCurrentPage}
                />
            </div>
        </div>
    );
};

export const Default = {
    render: () => <CustomersPageMockup />,
};

export const Mobile = {
    parameters: {
        viewport: {
            defaultViewport: 'mobile1',
        },
    },
    render: () => <CustomersPageMockup />,
};
