import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    ArrowLeft,
    Package,
    User,
    MapPin,
    Phone,
    Mail,
    Printer,
    Download,
    MessageSquare,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Select from '@/components/ui/Select';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useOrder, useOrderHistory, useUpdateOrderStatus, useAddOrderComment } from '@/hooks/useOrders';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/cn';

const statusOptions = [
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

export default function OrderDetailPage() {
    const { id } = useParams();
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
    const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
    const [newStatus, setNewStatus] = useState('');
    const [statusComment, setStatusComment] = useState('');
    const [comment, setComment] = useState('');
    const [isInternalComment, setIsInternalComment] = useState(true);

    const { data: order, isLoading } = useOrder(id);
    const { data: history } = useOrderHistory(id);
    const updateStatus = useUpdateOrderStatus();
    const addComment = useAddOrderComment();

    const handleStatusUpdate = async () => {
        await updateStatus.mutateAsync({ id, status: newStatus, comment: statusComment });
        setIsStatusModalOpen(false);
        setNewStatus('');
        setStatusComment('');
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        await addComment.mutateAsync({ orderId: id, content: comment, isInternal: isInternalComment });
        setComment('');
        setIsCommentModalOpen(false);
    };

    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    const mockOrder = order || {
        id: 1234,
        status: 'processing',
        customer: {
            id: 1,
            name: 'Іван Петренко',
            email: 'ivan@example.com',
            phone: '+380501234567',
        },
        shipping_address: 'м. Київ, вул. Хрещатик, 1, кв. 10',
        shipping_method: 'Нова Пошта',
        tracking_number: 'UA123456789',
        payment_method: 'Карта',
        payment_status: 'paid',
        items: [
            { id: 1, product: { name: 'Товар A', sku: 'SKU-001' }, quantity: 2, price: 1500, total: 3000 },
            { id: 2, product: { name: 'Товар B', sku: 'SKU-002' }, quantity: 1, price: 2000, total: 2000 },
        ],
        subtotal: 5000,
        shipping_cost: 150,
        discount: 150,
        total: 5000,
        created_at: '2024-03-01T10:30:00',
        updated_at: '2024-03-01T12:00:00',
        manager: { name: 'Адмін' },
        comments: [
            { id: 1, content: 'Клієнт просив зателефонувати перед доставкою', user: 'Менеджер', is_internal: true, created_at: '2024-03-01T11:00:00' },
        ],
    };

    const mockHistory = history || [
        { id: 1, status: 'processing', comment: 'Взято в обробку', user: 'Адмін', created_at: '2024-03-01T12:00:00' },
        { id: 2, status: 'new', comment: 'Замовлення створено', user: 'Система', created_at: '2024-03-01T10:30:00' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link
                        to="/orders"
                        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Назад до замовлень
                    </Link>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                        <Printer className="h-4 w-4" />
                        Друк
                    </Button>
                    <Button variant="outline" size="sm">
                        <Download className="h-4 w-4" />
                        PDF
                    </Button>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Замовлення #{mockOrder.id}</CardTitle>
                                <p className="text-sm text-gray-500">
                                    Створено {formatDateTime(mockOrder.created_at)}
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Badge status={mockOrder.status} className="text-sm">
                                    {statusLabels[mockOrder.status]}
                                </Badge>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                        setNewStatus(mockOrder.status);
                                        setIsStatusModalOpen(true);
                                    }}
                                >
                                    Змінити статус
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableHeader>Товар</TableHeader>
                                        <TableHeader className="text-right">Кількість</TableHeader>
                                        <TableHeader className="text-right">Ціна</TableHeader>
                                        <TableHeader className="text-right">Сума</TableHeader>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {mockOrder.items.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium">{item.product.name}</p>
                                                    <p className="text-xs text-gray-500">{item.product.sku}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">{item.quantity}</TableCell>
                                            <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
                                            <TableCell className="text-right font-medium">{formatCurrency(item.total)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            <div className="mt-6 border-t border-gray-200 pt-4">
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Підсумок</span>
                                        <span>{formatCurrency(mockOrder.subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Доставка</span>
                                        <span>{formatCurrency(mockOrder.shipping_cost)}</span>
                                    </div>
                                    {mockOrder.discount > 0 && (
                                        <div className="flex justify-between text-green-600">
                                            <span>Знижка</span>
                                            <span>-{formatCurrency(mockOrder.discount)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between border-t border-gray-200 pt-2 text-lg font-bold">
                                        <span>Всього</span>
                                        <span>{formatCurrency(mockOrder.total)}</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Коментарі</CardTitle>
                            <Button size="sm" onClick={() => setIsCommentModalOpen(true)}>
                                <MessageSquare className="h-4 w-4" />
                                Додати
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {mockOrder.comments?.length === 0 ? (
                                <p className="text-center text-gray-500">Коментарів немає</p>
                            ) : (
                                <div className="space-y-4">
                                    {mockOrder.comments?.map((c) => (
                                        <div key={c.id} className="rounded-lg bg-gray-50 p-4">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium">{c.user}</span>
                                                {c.is_internal && (
                                                    <Badge variant="default" className="text-xs">Внутрішній</Badge>
                                                )}
                                            </div>
                                            <p className="mt-1 text-gray-700">{c.content}</p>
                                            <p className="mt-2 text-xs text-gray-500">
                                                {formatDateTime(c.created_at)}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Історія змін</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="relative space-y-4">
                                {mockHistory.map((item, index) => (
                                    <div key={item.id} className="flex gap-4">
                                        <div className="relative flex flex-col items-center">
                                            <div className="h-3 w-3 rounded-full bg-blue-500" />
                                            {index < mockHistory.length - 1 && (
                                                <div className="absolute top-3 h-full w-px bg-gray-200" />
                                            )}
                                        </div>
                                        <div className="flex-1 pb-4">
                                            <div className="flex items-center gap-2">
                                                <Badge status={item.status}>
                                                    {statusLabels[item.status]}
                                                </Badge>
                                                <span className="text-sm text-gray-500">{item.user}</span>
                                            </div>
                                            {item.comment && (
                                                <p className="mt-1 text-sm text-gray-600">{item.comment}</p>
                                            )}
                                            <p className="mt-1 text-xs text-gray-400">
                                                {formatDateTime(item.created_at)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Клієнт
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Link
                                to={`/customers/${mockOrder.customer.id}`}
                                className="font-medium text-blue-600 hover:text-blue-700"
                            >
                                {mockOrder.customer.name}
                            </Link>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Mail className="h-4 w-4 text-gray-400" />
                                {mockOrder.customer.email}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Phone className="h-4 w-4 text-gray-400" />
                                {mockOrder.customer.phone}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MapPin className="h-5 w-5" />
                                Доставка
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div>
                                <p className="text-sm font-medium text-gray-900">{mockOrder.shipping_method}</p>
                                <p className="text-sm text-gray-600">{mockOrder.shipping_address}</p>
                            </div>
                            {mockOrder.tracking_number && (
                                <div>
                                    <p className="text-xs text-gray-500">Номер відстеження</p>
                                    <p className="font-mono text-sm">{mockOrder.tracking_number}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Package className="h-5 w-5" />
                                Оплата
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Спосіб</span>
                                <span className="text-sm font-medium">{mockOrder.payment_method}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Статус</span>
                                <Badge status={mockOrder.payment_status === 'paid' ? 'completed' : 'pending'}>
                                    {mockOrder.payment_status === 'paid' ? 'Оплачено' : 'Очікує'}
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Відповідальний</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="font-medium">{mockOrder.manager?.name}</p>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Modal
                isOpen={isStatusModalOpen}
                onClose={() => setIsStatusModalOpen(false)}
                title="Змінити статус замовлення"
            >
                <div className="space-y-4">
                    <Select
                        label="Новий статус"
                        options={statusOptions}
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                    />
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Коментар (необов'язково)
                        </label>
                        <textarea
                            value={statusComment}
                            onChange={(e) => setStatusComment(e.target.value)}
                            placeholder="Додайте коментар до зміни статусу..."
                            className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            rows={3}
                        />
                    </div>
                </div>
                <ModalFooter>
                    <Button variant="ghost" onClick={() => setIsStatusModalOpen(false)}>
                        Скасувати
                    </Button>
                    <Button onClick={handleStatusUpdate} isLoading={updateStatus.isPending}>
                        Зберегти
                    </Button>
                </ModalFooter>
            </Modal>

            <Modal
                isOpen={isCommentModalOpen}
                onClose={() => setIsCommentModalOpen(false)}
                title="Додати коментар"
            >
                <form onSubmit={handleAddComment} className="space-y-4">
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Введіть коментар..."
                        className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        rows={4}
                        required
                    />
                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={isInternalComment}
                            onChange={(e) => setIsInternalComment(e.target.checked)}
                            className="rounded border-gray-300"
                        />
                        <span className="text-sm text-gray-600">Внутрішній коментар (не видимий клієнту)</span>
                    </label>
                    <ModalFooter>
                        <Button variant="ghost" type="button" onClick={() => setIsCommentModalOpen(false)}>
                            Скасувати
                        </Button>
                        <Button type="submit" isLoading={addComment.isPending}>
                            Додати
                        </Button>
                    </ModalFooter>
                </form>
            </Modal>
        </div>
    );
}
