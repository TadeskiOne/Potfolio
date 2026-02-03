import { useState } from 'react';
import { Plus, Search, Edit2, Trash2, Shield } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell, TableEmpty } from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Badge from '@/components/ui/Badge';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useUsers, useCreateUser, useDeleteUser, useRoles } from '@/hooks/useUsers';
import { useAuth } from '@/hooks/useAuth';
import { formatDate } from '@/utils/cn';

const roleOptions = [
    { value: '', label: 'Всі ролі' },
    { value: 'admin', label: 'Адміністратор' },
    { value: 'manager', label: 'Менеджер' },
    { value: 'operator', label: 'Оператор' },
    { value: 'viewer', label: 'Переглядач' },
];

const roleLabels = {
    admin: 'Адміністратор',
    manager: 'Менеджер',
    operator: 'Оператор',
    viewer: 'Переглядач',
};

const roleColors = {
    admin: 'danger',
    manager: 'primary',
    operator: 'warning',
    viewer: 'default',
};

export default function UsersPage() {
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    const { user: currentUser, hasPermission } = useAuth();
    const { data, isLoading } = useUsers({ search, role: roleFilter });
    const createUser = useCreateUser();
    const deleteUser = useDeleteUser();

    const users = data?.data || [];

    const handleDelete = async () => {
        if (selectedUser) {
            await deleteUser.mutateAsync(selectedUser.id);
            setIsDeleteModalOpen(false);
            setSelectedUser(null);
        }
    };

    const mockUsers = users.length > 0 ? users : [
        { id: 1, name: 'Адміністратор', email: 'admin@example.com', role: 'admin', status: 'active', created_at: '2024-01-01', last_login: '2024-03-01T10:00:00' },
        { id: 2, name: 'Менеджер Олена', email: 'olena@example.com', role: 'manager', status: 'active', created_at: '2024-01-15', last_login: '2024-02-28T14:30:00' },
        { id: 3, name: 'Оператор Петро', email: 'petro@example.com', role: 'operator', status: 'active', created_at: '2024-02-01', last_login: '2024-02-27T09:15:00' },
        { id: 4, name: 'Переглядач Марія', email: 'maria@example.com', role: 'viewer', status: 'inactive', created_at: '2024-02-15', last_login: '2024-02-20T16:45:00' },
    ];

    const filteredUsers = mockUsers.filter((user) => {
        const matchesSearch = !search ||
            user.name.toLowerCase().includes(search.toLowerCase()) ||
            user.email.toLowerCase().includes(search.toLowerCase());
        const matchesRole = !roleFilter || user.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Користувачі</h1>
                    <p className="text-gray-500">Управління користувачами системи</p>
                </div>
                {hasPermission('users.create') && (
                    <Button size="sm" onClick={() => setIsCreateModalOpen(true)}>
                        <Plus className="h-4 w-4" />
                        Додати користувача
                    </Button>
                )}
            </div>

            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Пошук за ім'ям або email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                        </div>
                        <Select
                            options={roleOptions}
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            className="w-48"
                        />
                    </div>
                </CardContent>
            </Card>

            <Card>
                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <LoadingSpinner size="lg" />
                    </div>
                ) : (
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableHeader>Користувач</TableHeader>
                                <TableHeader>Роль</TableHeader>
                                <TableHeader>Статус</TableHeader>
                                <TableHeader>Останній вхід</TableHeader>
                                <TableHeader>Дата реєстрації</TableHeader>
                                <TableHeader>Дії</TableHeader>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredUsers.length === 0 ? (
                                <TableEmpty message="Користувачів не знайдено" colSpan={6} />
                            ) : (
                                filteredUsers.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-medium text-blue-600">
                                                    {user.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">
                                                        {user.name}
                                                        {user.id === currentUser?.id && (
                                                            <span className="ml-2 text-xs text-gray-500">(Ви)</span>
                                                        )}
                                                    </p>
                                                    <p className="text-sm text-gray-500">{user.email}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={roleColors[user.role]}>
                                                <Shield className="mr-1 h-3 w-3" />
                                                {roleLabels[user.role]}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge status={user.status}>
                                                {user.status === 'active' ? 'Активний' : 'Неактивний'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-gray-500">
                                            {user.last_login ? formatDate(user.last_login) : 'Ніколи'}
                                        </TableCell>
                                        <TableCell className="text-gray-500">
                                            {formatDate(user.created_at)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1">
                                                <button className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                                                    <Edit2 className="h-4 w-4" />
                                                </button>
                                                {user.id !== currentUser?.id && hasPermission('users.delete') && (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedUser(user);
                                                            setIsDeleteModalOpen(true);
                                                        }}
                                                        className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                )}
            </Card>

            <UserCreateModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onCreate={createUser}
            />

            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Видалити користувача?"
                size="sm"
            >
                <p className="text-gray-600">
                    Ви впевнені, що хочете видалити користувача "{selectedUser?.name}"?
                </p>
                <ModalFooter>
                    <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>
                        Скасувати
                    </Button>
                    <Button variant="danger" onClick={handleDelete} isLoading={deleteUser.isPending}>
                        Видалити
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
}

function UserCreateModal({ isOpen, onClose, onCreate }) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'operator',
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        await onCreate.mutateAsync(formData);
        onClose();
        setFormData({ name: '', email: '', password: '', role: 'operator' });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Додати користувача">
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
                    label="Пароль"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                />
                <Select
                    label="Роль"
                    options={roleOptions.filter((r) => r.value)}
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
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
