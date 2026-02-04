import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Pagination from '@/components/ui/Pagination';
import { useState } from 'react';
import { Search, Plus, Filter, Package } from 'lucide-react';

export default {
    title: 'Pages/ProductsPage',
    tags: ['autodocs'],
    parameters: {
        layout: 'fullscreen',
    },
};

const mockProducts = [
    { id: 1, name: 'iPhone 15 Pro', sku: 'IPH-15-PRO', category: 'Smartphones', price: '$1,199.00', stock: 45, status: 'active' },
    { id: 2, name: 'MacBook Air M3', sku: 'MBA-M3-256', category: 'Laptops', price: '$1,199.00', stock: 23, status: 'active' },
    { id: 3, name: 'AirPods Pro 2', sku: 'APP-2-WHT', category: 'Audio', price: '$249.00', stock: 156, status: 'active' },
    { id: 4, name: 'iPad Pro 12.9', sku: 'IPD-PRO-12', category: 'Tablets', price: '$1,199.00', stock: 12, status: 'active' },
    { id: 5, name: 'Apple Watch S9', sku: 'AW-S9-45', category: 'Wearables', price: '$399.00', stock: 67, status: 'active' },
    { id: 6, name: 'Magic Keyboard', sku: 'MK-USB-BLK', category: 'Accessories', price: '$99.00', stock: 0, status: 'out_of_stock' },
    { id: 7, name: 'Studio Display', sku: 'SD-27-STD', category: 'Displays', price: '$1,599.00', stock: 5, status: 'low_stock' },
    { id: 8, name: 'HomePod Mini', sku: 'HP-MINI-BLK', category: 'Audio', price: '$99.00', stock: 89, status: 'active' },
];

const categories = [
    { value: 'all', label: 'Всі категорії' },
    { value: 'smartphones', label: 'Смартфони' },
    { value: 'laptops', label: 'Ноутбуки' },
    { value: 'tablets', label: 'Планшети' },
    { value: 'audio', label: 'Аудіо' },
    { value: 'wearables', label: 'Носимі пристрої' },
    { value: 'accessories', label: 'Аксесуари' },
];

const getStockBadge = (stock, status) => {
    if (status === 'out_of_stock' || stock === 0) {
        return <Badge variant="danger">Немає в наявності</Badge>;
    }
    if (status === 'low_stock' || stock < 10) {
        return <Badge variant="warning">Мало ({stock})</Badge>;
    }
    return <Badge variant="success">В наявності ({stock})</Badge>;
};

const ProductsPageMockup = () => {
    const [currentPage, setCurrentPage] = useState(1);

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Товари</h1>
                    <p className="text-gray-500">Каталог товарів магазину</p>
                </div>
                <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Додати товар
                </Button>
            </div>

            {/* Stats */}
            <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-blue-100 p-2">
                                <Package className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Всього товарів</p>
                                <p className="text-xl font-bold">456</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-green-100 p-2">
                                <Package className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">В наявності</p>
                                <p className="text-xl font-bold">423</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-yellow-100 p-2">
                                <Package className="h-5 w-5 text-yellow-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Закінчується</p>
                                <p className="text-xl font-bold">21</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-red-100 p-2">
                                <Package className="h-5 w-5 text-red-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Немає в наявності</p>
                                <p className="text-xl font-bold">12</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative w-full sm:w-80">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Пошук товарів..."
                                className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                        </div>
                        <div className="flex gap-2">
                            <select className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500">
                                {categories.map((cat) => (
                                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                                ))}
                            </select>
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
                                <TableHeader>Товар</TableHeader>
                                <TableHeader>SKU</TableHeader>
                                <TableHeader>Категорія</TableHeader>
                                <TableHeader>Ціна</TableHeader>
                                <TableHeader>Наявність</TableHeader>
                                <TableHeader></TableHeader>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {mockProducts.map((product) => (
                                <TableRow key={product.id} isClickable>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                                                <Package className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <div className="font-medium">{product.name}</div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-gray-500">{product.sku}</TableCell>
                                    <TableCell>{product.category}</TableCell>
                                    <TableCell className="font-medium">{product.price}</TableCell>
                                    <TableCell>{getStockBadge(product.stock, product.status)}</TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="sm">Редагувати</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <div className="mt-4 flex items-center justify-between">
                <div className="text-sm text-gray-500">
                    Показано 1-8 з 456 товарів
                </div>
                <Pagination
                    currentPage={currentPage}
                    totalPages={57}
                    onPageChange={setCurrentPage}
                />
            </div>
        </div>
    );
};

export const Default = {
    render: () => <ProductsPageMockup />,
};

export const Mobile = {
    parameters: {
        viewport: {
            defaultViewport: 'mobile1',
        },
    },
    render: () => <ProductsPageMockup />,
};
