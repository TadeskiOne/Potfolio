import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    ArrowLeft,
    Mail,
    Phone,
    MapPin,
    Calendar,
    ShoppingCart,
    Edit2,
    Plus,
    Tag,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useCustomer, useCustomerTimeline, useCustomerNotes, useAddCustomerNote } from '@/hooks/useCustomers';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/cn';

export default function CustomerDetailPage() {
    const { id } = useParams();
    const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
    const [noteContent, setNoteContent] = useState('');

    const { data: customer, isLoading } = useCustomer(id);
    const { data: timeline } = useCustomerTimeline(id);
    const { data: notes } = useCustomerNotes(id);
    const addNote = useAddCustomerNote();

    const handleAddNote = async (e) => {
        e.preventDefault();
        await addNote.mutateAsync({ customerId: id, content: noteContent });
        setNoteContent('');
        setIsNoteModalOpen(false);
    };

    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    const mockCustomer = customer || {
        id: 1,
        name: 'Іван Петренко',
        email: 'ivan@example.com',
        phone: '+380501234567',
        status: 'active',
        segment: 'vip',
        address: 'м. Київ, вул. Хрещатик, 1',
        orders_count: 15,
        total_spent: 45000,
        average_order_value: 3000,
        created_at: '2024-01-15',
        last_order_at: '2024-03-01',
        tags: ['VIP', 'Опт'],
    };

    const mockTimeline = timeline || [
        { id: 1, type: 'order', title: 'Замовлення #1234', description: 'Створено нове замовлення на суму 5 000 грн', date: '2024-03-01T10:30:00' },
        { id: 2, type: 'note', title: 'Нотатка', description: 'Клієнт просив зателефонувати після 18:00', date: '2024-02-28T15:45:00' },
        { id: 3, type: 'status', title: 'Зміна статусу', description: 'Статус змінено на VIP', date: '2024-02-20T09:00:00' },
        { id: 4, type: 'order', title: 'Замовлення #1200', description: 'Замовлення доставлено', date: '2024-02-15T14:20:00' },
    ];

    const mockNotes = notes || [
        { id: 1, content: 'Клієнт просив зателефонувати після 18:00', created_at: '2024-02-28T15:45:00', user: 'Адмін' },
        { id: 2, content: 'Потрібна знижка 10% на наступне замовлення', created_at: '2024-02-20T09:00:00', user: 'Менеджер' },
    ];

    const mockOrders = [
        { id: 1234, status: 'delivered', total: 5000, created_at: '2024-03-01' },
        { id: 1200, status: 'delivered', total: 8500, created_at: '2024-02-15' },
        { id: 1150, status: 'completed', total: 3200, created_at: '2024-01-28' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link
                    to="/customers"
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Назад до клієнтів
                </Link>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-start justify-between">
                                <div className="flex items-start gap-4">
                                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-600">
                                        {mockCustomer.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900">
                                            {mockCustomer.name}
                                        </h1>
                                        <div className="mt-1 flex items-center gap-2">
                                            <Badge status={mockCustomer.status}>
                                                {mockCustomer.status === 'active' ? 'Активний' : 'Неактивний'}
                                            </Badge>
                                            <Badge variant="warning">{mockCustomer.segment.toUpperCase()}</Badge>
                                        </div>
                                    </div>
                                </div>
                                <Button variant="outline" size="sm">
                                    <Edit2 className="h-4 w-4" />
                                    Редагувати
                                </Button>
                            </div>

                            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                <div className="flex items-center gap-3 text-gray-600">
                                    <Mail className="h-5 w-5 text-gray-400" />
                                    <span>{mockCustomer.email}</span>
                                </div>
                                <div className="flex items-center gap-3 text-gray-600">
                                    <Phone className="h-5 w-5 text-gray-400" />
                                    <span>{mockCustomer.phone}</span>
                                </div>
                                <div className="flex items-center gap-3 text-gray-600">
                                    <MapPin className="h-5 w-5 text-gray-400" />
                                    <span>{mockCustomer.address}</span>
                                </div>
                                <div className="flex items-center gap-3 text-gray-600">
                                    <Calendar className="h-5 w-5 text-gray-400" />
                                    <span>Клієнт з {formatDate(mockCustomer.created_at)}</span>
                                </div>
                            </div>

                            {mockCustomer.tags?.length > 0 && (
                                <div className="mt-4 flex items-center gap-2">
                                    <Tag className="h-4 w-4 text-gray-400" />
                                    {mockCustomer.tags.map((tag) => (
                                        <Badge key={tag} variant="default">
                                            {tag}
                                        </Badge>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Історія взаємодій</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="relative space-y-6">
                                {mockTimeline.map((item, index) => (
                                    <div key={item.id} className="flex gap-4">
                                        <div className="relative flex flex-col items-center">
                                            <div className={`h-3 w-3 rounded-full ${
                                                item.type === 'order' ? 'bg-blue-500' :
                                                item.type === 'note' ? 'bg-yellow-500' : 'bg-green-500'
                                            }`} />
                                            {index < mockTimeline.length - 1 && (
                                                <div className="absolute top-3 h-full w-px bg-gray-200" />
                                            )}
                                        </div>
                                        <div className="flex-1 pb-6">
                                            <p className="font-medium text-gray-900">{item.title}</p>
                                            <p className="text-sm text-gray-600">{item.description}</p>
                                            <p className="mt-1 text-xs text-gray-400">
                                                {formatDateTime(item.date)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Нотатки</CardTitle>
                            <Button size="sm" onClick={() => setIsNoteModalOpen(true)}>
                                <Plus className="h-4 w-4" />
                                Додати
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {mockNotes.length === 0 ? (
                                <p className="text-center text-gray-500">Нотаток немає</p>
                            ) : (
                                <div className="space-y-4">
                                    {mockNotes.map((note) => (
                                        <div key={note.id} className="rounded-lg bg-gray-50 p-4">
                                            <p className="text-gray-700">{note.content}</p>
                                            <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                                                <span>{note.user}</span>
                                                <span>•</span>
                                                <span>{formatDateTime(note.created_at)}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Статистика</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600">Всього замовлень</span>
                                <span className="font-semibold">{mockCustomer.orders_count}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600">Сума покупок</span>
                                <span className="font-semibold">{formatCurrency(mockCustomer.total_spent)}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600">Середній чек</span>
                                <span className="font-semibold">{formatCurrency(mockCustomer.average_order_value)}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600">Останнє замовлення</span>
                                <span className="font-semibold">{formatDate(mockCustomer.last_order_at)}</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Замовлення</CardTitle>
                            <Link to={`/orders?customer=${id}`} className="text-sm text-blue-600 hover:text-blue-700">
                                Всі
                            </Link>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {mockOrders.map((order) => (
                                    <Link
                                        key={order.id}
                                        to={`/orders/${order.id}`}
                                        className="flex items-center justify-between rounded-lg border border-gray-200 p-3 transition-colors hover:bg-gray-50"
                                    >
                                        <div>
                                            <p className="font-medium">#{order.id}</p>
                                            <p className="text-xs text-gray-500">{formatDate(order.created_at)}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-medium">{formatCurrency(order.total)}</p>
                                            <Badge status={order.status} className="mt-1">
                                                {order.status === 'delivered' ? 'Доставлено' : 'Завершено'}
                                            </Badge>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Modal isOpen={isNoteModalOpen} onClose={() => setIsNoteModalOpen(false)} title="Додати нотатку">
                <form onSubmit={handleAddNote}>
                    <textarea
                        value={noteContent}
                        onChange={(e) => setNoteContent(e.target.value)}
                        placeholder="Введіть текст нотатки..."
                        className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        rows={4}
                        required
                    />
                    <ModalFooter>
                        <Button variant="ghost" type="button" onClick={() => setIsNoteModalOpen(false)}>
                            Скасувати
                        </Button>
                        <Button type="submit" isLoading={addNote.isPending}>
                            Зберегти
                        </Button>
                    </ModalFooter>
                </form>
            </Modal>
        </div>
    );
}
