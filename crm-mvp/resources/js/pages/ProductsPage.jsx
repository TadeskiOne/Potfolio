import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    Plus,
    Search,
    Download,
    Upload,
    Edit2,
    Trash2,
    Package,
    AlertTriangle,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell, TableEmpty } from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Badge from '@/components/ui/Badge';
import Pagination from '@/components/ui/Pagination';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useProducts, useCreateProduct, useDeleteProduct } from '@/hooks/useProducts';
import { formatCurrency } from '@/utils/cn';

const statusOptions = [
    { value: '', label: 'Всі статуси' },
    { value: 'active', label: 'Активний' },
    { value: 'inactive', label: 'Неактивний' },
    { value: 'out_of_stock', label: 'Немає в наявності' },
];

const categoryOptions = [
    { value: '', label: 'Всі категорії' },
    { value: 'electronics', label: 'Електроніка' },
    { value: 'clothing', label: 'Одяг' },
    { value: 'home', label: 'Дім і сад' },
    { value: 'sports', label: 'Спорт' },
];

export default function ProductsPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    const page = parseInt(searchParams.get('page') || '1');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const category = searchParams.get('category') || '';

    const { data, isLoading } = useProducts({ page, search, status, category });
    const createProduct = useCreateProduct();
    const deleteProduct = useDeleteProduct();

    const products = data?.data || [];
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
        if (selectedProduct) {
            await deleteProduct.mutateAsync(selectedProduct.id);
            setIsDeleteModalOpen(false);
            setSelectedProduct(null);
        }
    };

    const mockProducts = products.length > 0 ? products : [
        { id: 1, name: 'Смартфон Samsung Galaxy', sku: 'SKU-001', price: 15000, stock: 25, status: 'active', category: 'Електроніка', sales: 45 },
        { id: 2, name: 'Ноутбук ASUS VivoBook', sku: 'SKU-002', price: 28000, stock: 10, status: 'active', category: 'Електроніка', sales: 32 },
        { id: 3, name: 'Навушники Sony WH-1000XM4', sku: 'SKU-003', price: 8500, stock: 0, status: 'out_of_stock', category: 'Електроніка', sales: 78 },
        { id: 4, name: 'Футболка Nike Dri-FIT', sku: 'SKU-004', price: 1200, stock: 150, status: 'active', category: 'Одяг', sales: 120 },
        { id: 5, name: 'Кросівки Adidas Ultraboost', sku: 'SKU-005', price: 5500, stock: 35, status: 'active', category: 'Спорт', sales: 65 },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Товари</h1>
                    <p className="text-gray-500">Каталог товарів магазину</p>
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
                        Додати товар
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
                                placeholder="Пошук за назвою, SKU..."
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
                                options={categoryOptions}
                                value={category}
                                onChange={(e) => handleFilterChange('category', e.target.value)}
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
                                    <TableHeader>Товар</TableHeader>
                                    <TableHeader>Категорія</TableHeader>
                                    <TableHeader>Ціна</TableHeader>
                                    <TableHeader>Залишок</TableHeader>
                                    <TableHeader>Продажі</TableHeader>
                                    <TableHeader>Статус</TableHeader>
                                    <TableHeader>Дії</TableHeader>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {mockProducts.length === 0 ? (
                                    <TableEmpty message="Товарів не знайдено" colSpan={7} />
                                ) : (
                                    mockProducts.map((product) => (
                                        <TableRow key={product.id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                                                        <Package className="h-5 w-5 text-gray-400" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900">{product.name}</p>
                                                        <p className="text-xs text-gray-500">{product.sku}</p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-gray-600">{product.category}</TableCell>
                                            <TableCell className="font-medium">{formatCurrency(product.price)}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    {product.stock === 0 ? (
                                                        <>
                                                            <AlertTriangle className="h-4 w-4 text-red-500" />
                                                            <span className="text-red-600">0</span>
                                                        </>
                                                    ) : product.stock < 20 ? (
                                                        <>
                                                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                                                            <span className="text-yellow-600">{product.stock}</span>
                                                        </>
                                                    ) : (
                                                        <span>{product.stock}</span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>{product.sales}</TableCell>
                                            <TableCell>
                                                <Badge status={product.status === 'out_of_stock' ? 'cancelled' : product.status}>
                                                    {product.status === 'active' ? 'Активний' :
                                                     product.status === 'inactive' ? 'Неактивний' : 'Немає в наявності'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1">
                                                    <button className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                                                        <Edit2 className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setSelectedProduct(product);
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

            <ProductCreateModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onCreate={createProduct}
            />

            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Видалити товар?"
                size="sm"
            >
                <p className="text-gray-600">
                    Ви впевнені, що хочете видалити товар "{selectedProduct?.name}"?
                </p>
                <ModalFooter>
                    <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>
                        Скасувати
                    </Button>
                    <Button variant="danger" onClick={handleDelete} isLoading={deleteProduct.isPending}>
                        Видалити
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
}

function ProductCreateModal({ isOpen, onClose, onCreate }) {
    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        price: '',
        stock: '',
        category: '',
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        await onCreate.mutateAsync({
            ...formData,
            price: parseFloat(formData.price),
            stock: parseInt(formData.stock),
        });
        onClose();
        setFormData({ name: '', sku: '', price: '', stock: '', category: '' });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Додати товар">
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Назва"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                />
                <Input
                    label="SKU"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    required
                />
                <div className="grid grid-cols-2 gap-4">
                    <Input
                        label="Ціна"
                        type="number"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        required
                    />
                    <Input
                        label="Залишок"
                        type="number"
                        value={formData.stock}
                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                        required
                    />
                </div>
                <Select
                    label="Категорія"
                    options={categoryOptions.filter((c) => c.value)}
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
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
