import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
    Plus,
    ChevronRight,
    Menu,
    Trash2,
    Edit2,
    GripVertical,
    ExternalLink,
    ChevronDown,
    ChevronUp,
    Save,
    X,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import {
    useMenus,
    useMenu,
    useCreateMenu,
    useUpdateMenu,
    useDeleteMenu,
    useCreateMenuItem,
    useUpdateMenuItem,
    useDeleteMenuItem,
    useReorderMenuItems,
} from '@/hooks/useMenus';
import { cn } from '@/utils/cn';

const locationOptions = [
    { value: 'header', label: 'Шапка сайту' },
    { value: 'footer', label: 'Підвал сайту' },
    { value: 'sidebar', label: 'Бокова панель' },
];

const menuItemTypeOptions = [
    { value: 'url', label: 'URL адреса' },
    { value: 'page', label: 'Сторінка' },
    { value: 'category', label: 'Категорія' },
    { value: 'custom', label: 'Довільне посилання' },
];

export default function MenusPage() {
    const [selectedMenuId, setSelectedMenuId] = useState(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isDeleteMenuModalOpen, setIsDeleteMenuModalOpen] = useState(false);
    const [isEditingMenu, setIsEditingMenu] = useState(false);
    const [menuToDelete, setMenuToDelete] = useState(null);

    const { data: menus, isLoading: isMenusLoading, isError: isMenusError } = useMenus();
    const {
        data: selectedMenu,
        isLoading: isMenuLoading,
    } = useMenu(selectedMenuId);
    const createMenu = useCreateMenu();
    const updateMenu = useUpdateMenu();
    const deleteMenu = useDeleteMenu();
    const createMenuItem = useCreateMenuItem();
    const updateMenuItem = useUpdateMenuItem();
    const deleteMenuItem = useDeleteMenuItem();
    const reorderMenuItems = useReorderMenuItems();

    const menuList = menus || [];

    const handleSelectMenu = (menuId) => {
        setSelectedMenuId(menuId);
        setIsEditingMenu(false);
    };

    const handleDeleteMenu = async () => {
        if (menuToDelete) {
            await deleteMenu.mutateAsync(menuToDelete.id);
            if (selectedMenuId === menuToDelete.id) {
                setSelectedMenuId(null);
            }
            setIsDeleteMenuModalOpen(false);
            setMenuToDelete(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-1 text-sm text-gray-500">
                <Link to="/" className="hover:text-gray-700">
                    Головна
                </Link>
                <ChevronRight className="h-4 w-4" />
                <span className="text-gray-700">CMS</span>
                <ChevronRight className="h-4 w-4" />
                <span className="text-gray-900 font-medium">Меню</span>
            </nav>

            {/* Page header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Меню</h1>
                    <p className="text-gray-500">Управління навігацією сайту</p>
                </div>
                <Button size="sm" onClick={() => setIsCreateModalOpen(true)}>
                    <Plus className="h-4 w-4" />
                    Створити меню
                </Button>
            </div>

            {/* Content */}
            {isMenusLoading ? (
                <div className="flex justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
            ) : isMenusError ? (
                <Card>
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <p className="text-red-600 font-medium">
                            Помилка завантаження даних
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            Спробуйте оновити сторінку
                        </p>
                    </div>
                </Card>
            ) : menuList.length === 0 ? (
                <Card>
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <Menu className="h-12 w-12 text-gray-300" />
                        <p className="mt-3 text-gray-600 font-medium">
                            Ще немає меню
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            Створіть перше меню.
                        </p>
                        <Button
                            size="sm"
                            className="mt-4"
                            onClick={() => setIsCreateModalOpen(true)}
                        >
                            <Plus className="h-4 w-4" />
                            Створити меню
                        </Button>
                    </div>
                </Card>
            ) : (
                <div className="flex flex-col gap-6 lg:flex-row">
                    {/* Left panel - Menu list */}
                    <div className="space-y-3 lg:w-[30%]">
                        {menuList.map((menu) => (
                            <Card
                                key={menu.id}
                                className={cn(
                                    'cursor-pointer transition-colors',
                                    selectedMenuId === menu.id
                                        ? 'border-blue-300 ring-1 ring-blue-300'
                                        : 'hover:border-gray-300'
                                )}
                                onClick={() => handleSelectMenu(menu.id)}
                            >
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h3 className="font-medium text-gray-900">
                                                {menu.name}
                                            </h3>
                                            <p className="mt-0.5 text-xs text-gray-500">
                                                {menu.location === 'header'
                                                    ? 'Шапка сайту'
                                                    : menu.location === 'footer'
                                                    ? 'Підвал сайту'
                                                    : menu.location === 'sidebar'
                                                    ? 'Бокова панель'
                                                    : menu.location}
                                            </p>
                                            <p className="mt-1 text-xs text-gray-400">
                                                {menu.items_count != null
                                                    ? `${menu.items_count} пунктів`
                                                    : ''}
                                            </p>
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setMenuToDelete(menu);
                                                setIsDeleteMenuModalOpen(true);
                                            }}
                                            className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {/* Right panel - Menu editor */}
                    <div className="flex-1 lg:w-[70%]">
                        {!selectedMenuId ? (
                            <Card>
                                <div className="flex flex-col items-center justify-center py-16 text-center">
                                    <Menu className="h-10 w-10 text-gray-300" />
                                    <p className="mt-3 text-sm text-gray-500">
                                        Оберіть меню для редагування
                                    </p>
                                </div>
                            </Card>
                        ) : isMenuLoading ? (
                            <div className="flex justify-center py-12">
                                <LoadingSpinner size="lg" />
                            </div>
                        ) : (
                            <MenuEditor
                                menu={selectedMenu}
                                onUpdate={updateMenu}
                                onCreateItem={createMenuItem}
                                onUpdateItem={updateMenuItem}
                                onDeleteItem={deleteMenuItem}
                                onReorderItems={reorderMenuItems}
                            />
                        )}
                    </div>
                </div>
            )}

            {/* Create menu modal */}
            <CreateMenuModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onCreate={createMenu}
                onCreated={(newMenu) => {
                    setSelectedMenuId(newMenu.id);
                    setIsCreateModalOpen(false);
                }}
            />

            {/* Delete menu modal */}
            <Modal
                isOpen={isDeleteMenuModalOpen}
                onClose={() => setIsDeleteMenuModalOpen(false)}
                title="Видалити меню?"
                size="sm"
            >
                <p className="text-gray-600">
                    Ви впевнені, що хочете видалити меню "{menuToDelete?.name}"?
                    Всі пункти меню також будуть видалені.
                </p>
                <ModalFooter>
                    <Button
                        variant="ghost"
                        onClick={() => setIsDeleteMenuModalOpen(false)}
                    >
                        Скасувати
                    </Button>
                    <Button
                        variant="danger"
                        onClick={handleDeleteMenu}
                        isLoading={deleteMenu.isPending}
                    >
                        Видалити
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
}

function CreateMenuModal({ isOpen, onClose, onCreate, onCreated }) {
    const [formData, setFormData] = useState({
        name: '',
        location: 'header',
        custom_location: '',
    });
    const [useCustomLocation, setUseCustomLocation] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = {
            name: formData.name,
            location: useCustomLocation ? formData.custom_location : formData.location,
        };
        const result = await onCreate.mutateAsync(payload);
        onCreated(result);
        setFormData({ name: '', location: 'header', custom_location: '' });
        setUseCustomLocation(false);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Створити меню">
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Назва меню"
                    value={formData.name}
                    onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Наприклад: Головне меню"
                    required
                />

                <div className="space-y-2">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Розташування
                    </label>
                    <div className="flex items-center gap-4">
                        <label className="inline-flex items-center gap-2 text-sm">
                            <input
                                type="radio"
                                checked={!useCustomLocation}
                                onChange={() => setUseCustomLocation(false)}
                                className="text-blue-600"
                            />
                            Стандартне
                        </label>
                        <label className="inline-flex items-center gap-2 text-sm">
                            <input
                                type="radio"
                                checked={useCustomLocation}
                                onChange={() => setUseCustomLocation(true)}
                                className="text-blue-600"
                            />
                            Довільне
                        </label>
                    </div>
                    {useCustomLocation ? (
                        <Input
                            value={formData.custom_location}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    custom_location: e.target.value,
                                })
                            }
                            placeholder="Введіть назву розташування"
                            required
                        />
                    ) : (
                        <Select
                            options={locationOptions}
                            value={formData.location}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    location: e.target.value,
                                })
                            }
                        />
                    )}
                </div>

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

function MenuEditor({
    menu,
    onUpdate,
    onCreateItem,
    onUpdateItem,
    onDeleteItem,
    onReorderItems,
}) {
    const [isAddingItem, setIsAddingItem] = useState(false);
    const [editingItemId, setEditingItemId] = useState(null);
    const [menuName, setMenuName] = useState(menu?.name || '');
    const [newItem, setNewItem] = useState({
        title: '',
        url: '',
        type: 'url',
        target: '_self',
    });

    const items = menu?.items || [];

    const handleSaveMenuName = async () => {
        if (menuName !== menu?.name) {
            await onUpdate.mutateAsync({
                id: menu.id,
                data: { name: menuName },
            });
        }
    };

    const handleAddItem = async (e) => {
        e.preventDefault();
        await onCreateItem.mutateAsync({
            menuId: menu.id,
            data: {
                ...newItem,
                order: items.length,
            },
        });
        setNewItem({ title: '', url: '', type: 'url', target: '_self' });
        setIsAddingItem(false);
    };

    const handleUpdateItem = async (itemId, data) => {
        await onUpdateItem.mutateAsync({
            menuId: menu.id,
            itemId,
            data,
        });
        setEditingItemId(null);
    };

    const handleDeleteItem = async (itemId) => {
        await onDeleteItem.mutateAsync({
            menuId: menu.id,
            itemId,
        });
    };

    const handleMoveItem = async (index, direction) => {
        const newItems = [...items];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= newItems.length) return;
        [newItems[index], newItems[targetIndex]] = [
            newItems[targetIndex],
            newItems[index],
        ];
        const reordered = newItems.map((item, i) => ({
            id: item.id,
            order: i,
        }));
        await onReorderItems.mutateAsync({
            menuId: menu.id,
            items: reordered,
        });
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                    <input
                        type="text"
                        value={menuName}
                        onChange={(e) => setMenuName(e.target.value)}
                        onBlur={handleSaveMenuName}
                        className="border-0 bg-transparent text-lg font-semibold text-gray-900 focus:outline-none focus:ring-0"
                    />
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
                {items.length === 0 && !isAddingItem && (
                    <div className="rounded-lg border-2 border-dashed border-gray-200 py-8 text-center">
                        <Menu className="mx-auto h-8 w-8 text-gray-300" />
                        <p className="mt-2 text-sm text-gray-500">
                            Меню порожнє. Додайте перший пункт.
                        </p>
                    </div>
                )}

                {items.map((item, index) => (
                    <MenuItemRow
                        key={item.id}
                        item={item}
                        index={index}
                        totalItems={items.length}
                        isEditing={editingItemId === item.id}
                        onEdit={() => setEditingItemId(item.id)}
                        onCancelEdit={() => setEditingItemId(null)}
                        onUpdate={(data) => handleUpdateItem(item.id, data)}
                        onDelete={() => handleDeleteItem(item.id)}
                        onMove={(direction) => handleMoveItem(index, direction)}
                        isDeleting={onDeleteItem.isPending}
                    />
                ))}

                {isAddingItem && (
                    <form
                        onSubmit={handleAddItem}
                        className="rounded-lg border border-blue-200 bg-blue-50/50 p-4 space-y-3"
                    >
                        <div className="grid grid-cols-2 gap-3">
                            <Input
                                label="Назва"
                                value={newItem.title}
                                onChange={(e) =>
                                    setNewItem({
                                        ...newItem,
                                        title: e.target.value,
                                    })
                                }
                                placeholder="Назва пункту меню"
                                required
                            />
                            <Input
                                label="URL"
                                value={newItem.url}
                                onChange={(e) =>
                                    setNewItem({
                                        ...newItem,
                                        url: e.target.value,
                                    })
                                }
                                placeholder="https://..."
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <Select
                                label="Тип"
                                options={menuItemTypeOptions}
                                value={newItem.type}
                                onChange={(e) =>
                                    setNewItem({
                                        ...newItem,
                                        type: e.target.value,
                                    })
                                }
                            />
                            <Select
                                label="Відкривати в"
                                options={[
                                    { value: '_self', label: 'Тому ж вікні' },
                                    { value: '_blank', label: 'Новому вікні' },
                                ]}
                                value={newItem.target}
                                onChange={(e) =>
                                    setNewItem({
                                        ...newItem,
                                        target: e.target.value,
                                    })
                                }
                            />
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                type="button"
                                onClick={() => setIsAddingItem(false)}
                            >
                                Скасувати
                            </Button>
                            <Button
                                size="sm"
                                type="submit"
                                isLoading={onCreateItem.isPending}
                            >
                                Додати
                            </Button>
                        </div>
                    </form>
                )}
            </CardContent>
            <CardFooter>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsAddingItem(true)}
                    disabled={isAddingItem}
                >
                    <Plus className="h-4 w-4" />
                    Додати пункт меню
                </Button>
            </CardFooter>
        </Card>
    );
}

function MenuItemRow({
    item,
    index,
    totalItems,
    isEditing,
    onEdit,
    onCancelEdit,
    onUpdate,
    onDelete,
    onMove,
    isDeleting,
}) {
    const [editData, setEditData] = useState({
        title: item.title || '',
        url: item.url || '',
        type: item.type || 'url',
        target: item.target || '_self',
    });

    const handleSave = () => {
        onUpdate(editData);
    };

    if (isEditing) {
        return (
            <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                    <Input
                        label="Назва"
                        value={editData.title}
                        onChange={(e) =>
                            setEditData({ ...editData, title: e.target.value })
                        }
                    />
                    <Input
                        label="URL"
                        value={editData.url}
                        onChange={(e) =>
                            setEditData({ ...editData, url: e.target.value })
                        }
                    />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <Select
                        label="Тип"
                        options={menuItemTypeOptions}
                        value={editData.type}
                        onChange={(e) =>
                            setEditData({ ...editData, type: e.target.value })
                        }
                    />
                    <Select
                        label="Відкривати в"
                        options={[
                            { value: '_self', label: 'Тому ж вікні' },
                            { value: '_blank', label: 'Новому вікні' },
                        ]}
                        value={editData.target}
                        onChange={(e) =>
                            setEditData({ ...editData, target: e.target.value })
                        }
                    />
                </div>
                <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={onCancelEdit}>
                        Скасувати
                    </Button>
                    <Button size="sm" onClick={handleSave}>
                        <Save className="h-4 w-4" />
                        Зберегти
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="group flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 transition-colors hover:border-gray-300">
            <GripVertical className="h-4 w-4 flex-shrink-0 text-gray-300" />
            <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{item.title}</p>
                <p className="text-xs text-gray-400 truncate">{item.url}</p>
            </div>
            {item.target === '_blank' && (
                <ExternalLink className="h-3.5 w-3.5 flex-shrink-0 text-gray-300" />
            )}
            <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                    onClick={() => onMove('up')}
                    disabled={index === 0}
                    className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:opacity-30"
                >
                    <ChevronUp className="h-4 w-4" />
                </button>
                <button
                    onClick={() => onMove('down')}
                    disabled={index === totalItems - 1}
                    className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:opacity-30"
                >
                    <ChevronDown className="h-4 w-4" />
                </button>
                <button
                    onClick={onEdit}
                    className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                    <Edit2 className="h-4 w-4" />
                </button>
                <button
                    onClick={onDelete}
                    className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}
