import { useState, useCallback } from 'react';
import {
    Plus,
    Trash2,
    ChevronUp,
    ChevronDown,
    Type,
    Heading,
    Image as ImageIcon,
    Images,
    Video,
    MousePointerClick,
    Code,
    Minus,
    ShoppingBag,
    LayoutGrid,
    Megaphone,
    Sparkles,
    GripVertical,
    X,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';

// --------------- Block type definitions ---------------

const BLOCK_TYPES = [
    { type: 'text', label: 'Текст', icon: Type },
    { type: 'heading', label: 'Заголовок', icon: Heading },
    { type: 'image', label: 'Зображення', icon: ImageIcon },
    { type: 'gallery', label: 'Галерея', icon: Images },
    { type: 'video', label: 'Відео', icon: Video },
    { type: 'button', label: 'Кнопка', icon: MousePointerClick },
    { type: 'html', label: 'HTML код', icon: Code },
    { type: 'spacer', label: 'Відступ', icon: Minus },
    { type: 'product_card', label: 'Картка товару', icon: ShoppingBag },
    { type: 'product_grid', label: 'Сітка товарів', icon: LayoutGrid },
    { type: 'banner', label: 'Банер', icon: Megaphone },
    { type: 'cta', label: 'Заклик до дії', icon: Sparkles },
];

function getBlockLabel(type) {
    return BLOCK_TYPES.find((b) => b.type === type)?.label || type;
}

function getBlockIcon(type) {
    return BLOCK_TYPES.find((b) => b.type === type)?.icon || Type;
}

// --------------- Individual block editors ---------------

function TextBlock({ data, onChange, readOnly }) {
    return (
        <Textarea
            value={data.content || ''}
            onChange={(e) => onChange({ ...data, content: e.target.value })}
            placeholder="Введіть текст..."
            rows={4}
            disabled={readOnly}
        />
    );
}

function HeadingBlock({ data, onChange, readOnly }) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row">
            <Input
                value={data.text || ''}
                onChange={(e) => onChange({ ...data, text: e.target.value })}
                placeholder="Текст заголовку"
                disabled={readOnly}
                className="flex-1"
            />
            <Select
                value={data.level || 'h2'}
                onChange={(e) => onChange({ ...data, level: e.target.value })}
                disabled={readOnly}
                options={[
                    { value: 'h1', label: 'H1' },
                    { value: 'h2', label: 'H2' },
                    { value: 'h3', label: 'H3' },
                    { value: 'h4', label: 'H4' },
                    { value: 'h5', label: 'H5' },
                    { value: 'h6', label: 'H6' },
                ]}
                className="w-24"
            />
        </div>
    );
}

function ImageBlock({ data, onChange, readOnly }) {
    return (
        <div className="space-y-3">
            <div className="flex gap-2">
                <Input
                    label="URL зображення"
                    value={data.url || ''}
                    onChange={(e) => onChange({ ...data, url: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                    disabled={readOnly}
                    className="flex-1"
                />
                <div className="flex items-end">
                    <Button variant="outline" type="button" disabled={readOnly}>
                        <ImageIcon className="h-4 w-4" />
                    </Button>
                </div>
            </div>
            <Input
                label="Альтернативний текст"
                value={data.alt || ''}
                onChange={(e) => onChange({ ...data, alt: e.target.value })}
                placeholder="Опис зображення"
                disabled={readOnly}
            />
            {data.url && (
                <img
                    src={data.url}
                    alt={data.alt || ''}
                    className="mt-2 max-h-48 rounded-lg border border-gray-200 object-contain"
                />
            )}
        </div>
    );
}

function GalleryBlock({ data, onChange, readOnly }) {
    const images = data.images || [];

    const addImage = () => {
        onChange({ ...data, images: [...images, ''] });
    };

    const removeImage = (index) => {
        onChange({ ...data, images: images.filter((_, i) => i !== index) });
    };

    const updateImage = (index, url) => {
        const updated = [...images];
        updated[index] = url;
        onChange({ ...data, images: updated });
    };

    return (
        <div className="space-y-2">
            {images.map((url, index) => (
                <div key={index} className="flex items-center gap-2">
                    <Input
                        value={url}
                        onChange={(e) => updateImage(index, e.target.value)}
                        placeholder={`URL зображення ${index + 1}`}
                        disabled={readOnly}
                        className="flex-1"
                    />
                    {!readOnly && (
                        <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="rounded p-1.5 text-gray-400 transition-colors hover:bg-red-100 hover:text-red-600"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            ))}
            {!readOnly && (
                <Button variant="outline" size="sm" type="button" onClick={addImage}>
                    <Plus className="mr-1 h-4 w-4" />
                    Додати зображення
                </Button>
            )}
        </div>
    );
}

function VideoBlock({ data, onChange, readOnly }) {
    return (
        <Input
            label="URL відео"
            value={data.url || ''}
            onChange={(e) => onChange({ ...data, url: e.target.value })}
            placeholder="https://youtube.com/watch?v=... або https://vimeo.com/..."
            disabled={readOnly}
        />
    );
}

function ButtonBlock({ data, onChange, readOnly }) {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
                label="Текст кнопки"
                value={data.text || ''}
                onChange={(e) => onChange({ ...data, text: e.target.value })}
                placeholder="Натисніть тут"
                disabled={readOnly}
            />
            <Input
                label="URL посилання"
                value={data.url || ''}
                onChange={(e) => onChange({ ...data, url: e.target.value })}
                placeholder="https://example.com"
                disabled={readOnly}
            />
            <Select
                label="Відкриття"
                value={data.target || '_self'}
                onChange={(e) => onChange({ ...data, target: e.target.value })}
                disabled={readOnly}
                options={[
                    { value: '_self', label: 'У поточному вікні' },
                    { value: '_blank', label: 'У новому вікні' },
                ]}
            />
        </div>
    );
}

function HtmlBlock({ data, onChange, readOnly }) {
    return (
        <Textarea
            label="HTML код"
            value={data.html || ''}
            onChange={(e) => onChange({ ...data, html: e.target.value })}
            placeholder="<div>Ваш HTML код...</div>"
            rows={6}
            disabled={readOnly}
            className="font-mono text-xs"
        />
    );
}

function SpacerBlock({ data, onChange, readOnly }) {
    return (
        <div className="flex items-center gap-2">
            <Input
                label="Висота (px)"
                type="number"
                value={data.height || 24}
                onChange={(e) => onChange({ ...data, height: Number(e.target.value) })}
                min={0}
                max={500}
                disabled={readOnly}
                className="w-32"
            />
            <div
                className="mt-6 flex-1 rounded border border-dashed border-gray-300 bg-gray-50"
                style={{ height: `${Math.min(data.height || 24, 100)}px` }}
            />
        </div>
    );
}

function ProductCardBlock({ data, onChange, readOnly }) {
    return (
        <Input
            label="ID товару"
            value={data.product_id || ''}
            onChange={(e) => onChange({ ...data, product_id: e.target.value })}
            placeholder="Введіть ID товару"
            disabled={readOnly}
        />
    );
}

function ProductGridBlock({ data, onChange, readOnly }) {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
                label="Категорія"
                value={data.category || ''}
                onChange={(e) => onChange({ ...data, category: e.target.value })}
                placeholder="ID або slug категорії"
                disabled={readOnly}
            />
            <Input
                label="Кількість товарів"
                type="number"
                value={data.limit || 4}
                onChange={(e) => onChange({ ...data, limit: Number(e.target.value) })}
                min={1}
                max={50}
                disabled={readOnly}
            />
        </div>
    );
}

function BannerBlock({ data, onChange, readOnly }) {
    return (
        <div className="space-y-3">
            <div className="flex gap-2">
                <Input
                    label="URL зображення"
                    value={data.image_url || ''}
                    onChange={(e) => onChange({ ...data, image_url: e.target.value })}
                    placeholder="https://example.com/banner.jpg"
                    disabled={readOnly}
                    className="flex-1"
                />
                <div className="flex items-end">
                    <Button variant="outline" type="button" disabled={readOnly}>
                        <ImageIcon className="h-4 w-4" />
                    </Button>
                </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                    label="Заголовок"
                    value={data.title || ''}
                    onChange={(e) => onChange({ ...data, title: e.target.value })}
                    placeholder="Заголовок банера"
                    disabled={readOnly}
                />
                <Input
                    label="Підзаголовок"
                    value={data.subtitle || ''}
                    onChange={(e) => onChange({ ...data, subtitle: e.target.value })}
                    placeholder="Підзаголовок банера"
                    disabled={readOnly}
                />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                    label="Текст кнопки"
                    value={data.button_text || ''}
                    onChange={(e) => onChange({ ...data, button_text: e.target.value })}
                    placeholder="Детальніше"
                    disabled={readOnly}
                />
                <Input
                    label="URL кнопки"
                    value={data.button_url || ''}
                    onChange={(e) => onChange({ ...data, button_url: e.target.value })}
                    placeholder="https://example.com"
                    disabled={readOnly}
                />
            </div>
            {data.image_url && (
                <img
                    src={data.image_url}
                    alt={data.title || 'Банер'}
                    className="mt-2 max-h-40 w-full rounded-lg border border-gray-200 object-cover"
                />
            )}
        </div>
    );
}

function CtaBlock({ data, onChange, readOnly }) {
    return (
        <div className="space-y-3">
            <Input
                label="Заголовок"
                value={data.title || ''}
                onChange={(e) => onChange({ ...data, title: e.target.value })}
                placeholder="Заголовок заклику до дії"
                disabled={readOnly}
            />
            <Textarea
                label="Опис"
                value={data.description || ''}
                onChange={(e) => onChange({ ...data, description: e.target.value })}
                placeholder="Детальний опис..."
                rows={3}
                disabled={readOnly}
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                    label="Текст кнопки"
                    value={data.button_text || ''}
                    onChange={(e) => onChange({ ...data, button_text: e.target.value })}
                    placeholder="Почати зараз"
                    disabled={readOnly}
                />
                <Input
                    label="URL кнопки"
                    value={data.button_url || ''}
                    onChange={(e) => onChange({ ...data, button_url: e.target.value })}
                    placeholder="https://example.com"
                    disabled={readOnly}
                />
            </div>
        </div>
    );
}

// --------------- Block editor map ---------------

const BLOCK_EDITORS = {
    text: TextBlock,
    heading: HeadingBlock,
    image: ImageBlock,
    gallery: GalleryBlock,
    video: VideoBlock,
    button: ButtonBlock,
    html: HtmlBlock,
    spacer: SpacerBlock,
    product_card: ProductCardBlock,
    product_grid: ProductGridBlock,
    banner: BannerBlock,
    cta: CtaBlock,
};

// --------------- Add block popover ---------------

function AddBlockPopover({ onAdd, className }) {
    const [isOpen, setIsOpen] = useState(false);

    const handleAdd = (type) => {
        onAdd(type);
        setIsOpen(false);
    };

    return (
        <div className={cn('relative flex justify-center', className)}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="group flex items-center gap-1 rounded-full border border-dashed border-gray-300 bg-white px-3 py-1 text-xs text-gray-400 transition-all hover:border-blue-400 hover:text-blue-500"
            >
                <Plus className="h-3.5 w-3.5" />
                <span>Додати блок</span>
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute top-full z-20 mt-2 w-72 rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
                        <p className="mb-2 px-2 text-xs font-semibold text-gray-500">
                            Оберіть тип блоку
                        </p>
                        <div className="grid grid-cols-2 gap-1">
                            {BLOCK_TYPES.map((bt) => {
                                const Icon = bt.icon;
                                return (
                                    <button
                                        key={bt.type}
                                        type="button"
                                        onClick={() => handleAdd(bt.type)}
                                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-blue-50 hover:text-blue-700"
                                    >
                                        <Icon className="h-4 w-4 flex-shrink-0" />
                                        <span>{bt.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

// --------------- Single block wrapper ---------------

function BlockWrapper({ block, index, total, onUpdate, onDelete, onMoveUp, onMoveDown, readOnly }) {
    const BlockIcon = getBlockIcon(block.type);
    const BlockEditorComponent = BLOCK_EDITORS[block.type];
    const label = getBlockLabel(block.type);

    const handleDataChange = (newData) => {
        onUpdate(block.id, { ...block, data: newData });
    };

    return (
        <Card className="transition-shadow hover:shadow-md">
            <CardHeader className="py-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <GripVertical className="h-4 w-4 text-gray-300" />
                        <BlockIcon className="h-4 w-4 text-gray-500" />
                        <span className="text-sm font-medium text-gray-700">{label}</span>
                    </div>
                    {!readOnly && (
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => onMoveUp(block.id)}
                                disabled={index === 0}
                                className="rounded p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 disabled:opacity-30"
                                title="Перемістити вгору"
                            >
                                <ChevronUp className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => onMoveDown(block.id)}
                                disabled={index === total - 1}
                                className="rounded p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 disabled:opacity-30"
                                title="Перемістити вниз"
                            >
                                <ChevronDown className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => onDelete(block.id)}
                                className="rounded p-1 text-gray-400 transition-colors hover:bg-red-100 hover:text-red-600"
                                title="Видалити блок"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                {BlockEditorComponent ? (
                    <BlockEditorComponent
                        data={block.data || {}}
                        onChange={handleDataChange}
                        readOnly={readOnly}
                    />
                ) : (
                    <p className="text-sm text-gray-500">
                        Невідомий тип блоку: {block.type}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}

// --------------- Main BlockEditor ---------------

export default function BlockEditor({ value = [], onChange, readOnly = false }) {
    const addBlock = useCallback(
        (type, afterIndex = -1) => {
            const newBlock = {
                id: crypto.randomUUID(),
                type,
                data: {},
            };

            const newBlocks = [...value];
            if (afterIndex >= 0) {
                newBlocks.splice(afterIndex + 1, 0, newBlock);
            } else {
                newBlocks.push(newBlock);
            }
            onChange(newBlocks);
        },
        [value, onChange]
    );

    const updateBlock = useCallback(
        (id, updatedBlock) => {
            onChange(value.map((b) => (b.id === id ? updatedBlock : b)));
        },
        [value, onChange]
    );

    const deleteBlock = useCallback(
        (id) => {
            onChange(value.filter((b) => b.id !== id));
        },
        [value, onChange]
    );

    const moveBlockUp = useCallback(
        (id) => {
            const idx = value.findIndex((b) => b.id === id);
            if (idx <= 0) return;
            const newBlocks = [...value];
            [newBlocks[idx - 1], newBlocks[idx]] = [newBlocks[idx], newBlocks[idx - 1]];
            onChange(newBlocks);
        },
        [value, onChange]
    );

    const moveBlockDown = useCallback(
        (id) => {
            const idx = value.findIndex((b) => b.id === id);
            if (idx < 0 || idx >= value.length - 1) return;
            const newBlocks = [...value];
            [newBlocks[idx], newBlocks[idx + 1]] = [newBlocks[idx + 1], newBlocks[idx]];
            onChange(newBlocks);
        },
        [value, onChange]
    );

    return (
        <div className="space-y-3">
            {value.length === 0 && !readOnly && (
                <div className="rounded-xl border-2 border-dashed border-gray-200 p-8 text-center">
                    <p className="mb-3 text-sm text-gray-500">
                        Контент порожній. Додайте перший блок.
                    </p>
                    <AddBlockPopover onAdd={(type) => addBlock(type)} />
                </div>
            )}

            {value.length === 0 && readOnly && (
                <p className="py-8 text-center text-sm text-gray-400">
                    Контент відсутній
                </p>
            )}

            {value.map((block, index) => (
                <div key={block.id}>
                    <BlockWrapper
                        block={block}
                        index={index}
                        total={value.length}
                        onUpdate={updateBlock}
                        onDelete={deleteBlock}
                        onMoveUp={moveBlockUp}
                        onMoveDown={moveBlockDown}
                        readOnly={readOnly}
                    />
                    {!readOnly && (
                        <AddBlockPopover
                            onAdd={(type) => addBlock(type, index)}
                            className="my-2"
                        />
                    )}
                </div>
            ))}
        </div>
    );
}
