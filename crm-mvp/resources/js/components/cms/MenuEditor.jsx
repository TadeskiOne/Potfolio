import { useState } from 'react';
import {
    Plus,
    Trash2,
    Pencil,
    ChevronUp,
    ChevronDown,
    GripVertical,
    ExternalLink,
    FileText,
    FolderOpen,
    Link2,
    X,
    Check,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

const itemTypes = [
    { value: 'page', label: 'Сторінка' },
    { value: 'category', label: 'Категорія' },
    { value: 'external', label: 'Зовнішнє посилання' },
    { value: 'custom', label: 'Довільне' },
];

const targetOptions = [
    { value: '_self', label: 'У поточному вікні' },
    { value: '_blank', label: 'У новому вікні' },
];

const typeBadgeConfig = {
    page: { variant: 'primary', icon: FileText },
    category: { variant: 'info', icon: FolderOpen },
    external: { variant: 'warning', icon: ExternalLink },
    custom: { variant: 'default', icon: Link2 },
};

function buildTree(items) {
    const map = {};
    const roots = [];

    items.forEach((item) => {
        map[item.id] = { ...item, children: [] };
    });

    items.forEach((item) => {
        if (item.parent_id && map[item.parent_id]) {
            map[item.parent_id].children.push(map[item.id]);
        } else {
            roots.push(map[item.id]);
        }
    });

    return roots;
}

function flattenTree(items) {
    const result = [];
    function walk(list) {
        list.forEach((item) => {
            const { children, ...rest } = item;
            result.push(rest);
            if (children && children.length > 0) {
                walk(children);
            }
        });
    }
    walk(items);
    return result;
}

function getDepth(items, itemId) {
    let depth = 0;
    let currentId = itemId;
    const itemMap = {};
    items.forEach((item) => {
        itemMap[item.id] = item;
    });
    while (currentId) {
        const item = itemMap[currentId];
        if (item && item.parent_id) {
            depth++;
            currentId = item.parent_id;
        } else {
            break;
        }
    }
    return depth;
}

function getAvailableParents(items, currentId) {
    const result = [{ value: '', label: '--- Кореневий рівень ---' }];

    function addItems(list, prefix = '') {
        list.forEach((item) => {
            if (item.id === currentId) return;
            const depth = getDepth(items, item.id);
            if (depth >= 2) return;
            result.push({
                value: item.id,
                label: `${prefix}${item.label}`,
            });
        });
    }

    addItems(items);
    return result;
}

function MenuItemRow({ item, items, depth, onEdit, onDelete, onMoveUp, onMoveDown, isFirst, isLast }) {
    const typeConfig = typeBadgeConfig[item.type] || typeBadgeConfig.custom;
    const TypeIcon = typeConfig.icon;

    return (
        <div
            className={cn(
                'group flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 transition-colors hover:bg-gray-50'
            )}
            style={{ marginLeft: `${depth * 24}px` }}
        >
            <GripVertical className="h-4 w-4 flex-shrink-0 text-gray-300" />

            <div className="flex flex-1 items-center gap-2 min-w-0">
                <span className="text-sm font-medium text-gray-900 truncate">
                    {item.label}
                </span>
                <Badge variant={typeConfig.variant} className="flex-shrink-0">
                    <TypeIcon className="mr-1 h-3 w-3" />
                    {itemTypes.find((t) => t.value === item.type)?.label || item.type}
                </Badge>
                {item.url && (
                    <span className="truncate text-xs text-gray-400">{item.url}</span>
                )}
            </div>

            <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                    type="button"
                    onClick={() => onMoveUp(item.id)}
                    disabled={isFirst}
                    className="rounded p-1 text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-600 disabled:opacity-30"
                    title="Вгору"
                >
                    <ChevronUp className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() => onMoveDown(item.id)}
                    disabled={isLast}
                    className="rounded p-1 text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-600 disabled:opacity-30"
                    title="Вниз"
                >
                    <ChevronDown className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() => onEdit(item)}
                    className="rounded p-1 text-gray-400 transition-colors hover:bg-blue-100 hover:text-blue-600"
                    title="Редагувати"
                >
                    <Pencil className="h-4 w-4" />
                </button>
                <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    className="rounded p-1 text-gray-400 transition-colors hover:bg-red-100 hover:text-red-600"
                    title="Видалити"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}

function MenuItemForm({ item, items, onSave, onCancel }) {
    const [form, setForm] = useState({
        label: item?.label || '',
        type: item?.type || 'page',
        url: item?.url || '',
        page_id: item?.page_id || '',
        target: item?.target || '_self',
        parent_id: item?.parent_id || '',
    });

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.label.trim()) return;
        onSave({
            ...item,
            ...form,
            id: item?.id || crypto.randomUUID(),
        });
    };

    const parentOptions = getAvailableParents(
        items.filter((i) => i.id !== item?.id),
        item?.id
    );

    const showUrlField = form.type === 'external' || form.type === 'custom';
    const showPageField = form.type === 'page';

    return (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-blue-200 bg-blue-50/50 p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                    label="Назва"
                    value={form.label}
                    onChange={(e) => handleChange('label', e.target.value)}
                    placeholder="Назва пункту меню"
                    required
                />
                <Select
                    label="Тип"
                    value={form.type}
                    onChange={(e) => handleChange('type', e.target.value)}
                    options={itemTypes}
                />
            </div>

            {showUrlField && (
                <Input
                    label="URL"
                    value={form.url}
                    onChange={(e) => handleChange('url', e.target.value)}
                    placeholder="https://example.com"
                />
            )}

            {showPageField && (
                <Input
                    label="ID сторінки"
                    value={form.page_id}
                    onChange={(e) => handleChange('page_id', e.target.value)}
                    placeholder="ID сторінки"
                />
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Select
                    label="Ціль відкриття"
                    value={form.target}
                    onChange={(e) => handleChange('target', e.target.value)}
                    options={targetOptions}
                />
                <Select
                    label="Батьківський елемент"
                    value={form.parent_id}
                    onChange={(e) => handleChange('parent_id', e.target.value)}
                    options={parentOptions}
                />
            </div>

            <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
                    <X className="mr-1 h-4 w-4" />
                    Скасувати
                </Button>
                <Button type="submit" size="sm">
                    <Check className="mr-1 h-4 w-4" />
                    {item?.id ? 'Зберегти' : 'Додати'}
                </Button>
            </div>
        </form>
    );
}

export default function MenuEditor({ menu, onSave }) {
    const [items, setItems] = useState(menu?.items || []);
    const [editingItem, setEditingItem] = useState(null);
    const [isAdding, setIsAdding] = useState(false);

    const tree = buildTree(items);

    const handleSaveItem = (savedItem) => {
        setItems((prev) => {
            const exists = prev.find((i) => i.id === savedItem.id);
            if (exists) {
                return prev.map((i) => (i.id === savedItem.id ? savedItem : i));
            }
            return [...prev, savedItem];
        });
        setEditingItem(null);
        setIsAdding(false);
    };

    const handleDelete = (id) => {
        setItems((prev) => prev.filter((i) => i.id !== id && i.parent_id !== id));
    };

    const handleMoveUp = (id) => {
        setItems((prev) => {
            const idx = prev.findIndex((i) => i.id === id);
            if (idx <= 0) return prev;
            const next = [...prev];
            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
            return next;
        });
    };

    const handleMoveDown = (id) => {
        setItems((prev) => {
            const idx = prev.findIndex((i) => i.id === id);
            if (idx < 0 || idx >= prev.length - 1) return prev;
            const next = [...prev];
            [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
            return next;
        });
    };

    const handleSaveMenu = () => {
        onSave({ ...menu, items });
    };

    function renderItems(treeItems, depth = 0) {
        return treeItems.map((item, index) => (
            <div key={item.id}>
                {editingItem?.id === item.id ? (
                    <div style={{ marginLeft: `${depth * 24}px` }}>
                        <MenuItemForm
                            item={editingItem}
                            items={items}
                            onSave={handleSaveItem}
                            onCancel={() => setEditingItem(null)}
                        />
                    </div>
                ) : (
                    <MenuItemRow
                        item={item}
                        items={items}
                        depth={depth}
                        onEdit={setEditingItem}
                        onDelete={handleDelete}
                        onMoveUp={handleMoveUp}
                        onMoveDown={handleMoveDown}
                        isFirst={index === 0}
                        isLast={index === treeItems.length - 1}
                    />
                )}
                {item.children && item.children.length > 0 && renderItems(item.children, depth + 1)}
            </div>
        ));
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle>Редактор меню</CardTitle>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setIsAdding(true);
                                setEditingItem(null);
                            }}
                        >
                            <Plus className="mr-1 h-4 w-4" />
                            Додати пункт
                        </Button>
                        <Button size="sm" onClick={handleSaveMenu}>
                            Зберегти меню
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    {tree.length === 0 && !isAdding && (
                        <p className="py-8 text-center text-sm text-gray-500">
                            Меню порожнє. Натисніть "Додати пункт" щоб почати.
                        </p>
                    )}
                    {renderItems(tree)}
                    {isAdding && (
                        <MenuItemForm
                            item={null}
                            items={items}
                            onSave={handleSaveItem}
                            onCancel={() => setIsAdding(false)}
                        />
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
