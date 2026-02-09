import { useState, useMemo } from 'react';
import { Search, Image as ImageIcon, FileText, Film, Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useMediaList } from '@/hooks/useMedia';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';

const filterTypes = [
    { key: 'all', label: 'Всі', icon: null },
    { key: 'image', label: 'Зображення', icon: ImageIcon },
    { key: 'document', label: 'Документи', icon: FileText },
    { key: 'video', label: 'Відео', icon: Film },
];

function isImageUrl(url) {
    return /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url);
}

export default function MediaPicker({ isOpen, onClose, onSelect, multiple = false }) {
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [selected, setSelected] = useState([]);

    const { data: mediaData, isLoading } = useMediaList({
        search: search || undefined,
        type: typeFilter !== 'all' ? typeFilter : undefined,
    });

    const mediaItems = useMemo(() => {
        return mediaData?.data || [];
    }, [mediaData]);

    const handleToggleSelect = (item) => {
        if (multiple) {
            setSelected((prev) => {
                const exists = prev.find((s) => s.id === item.id);
                if (exists) {
                    return prev.filter((s) => s.id !== item.id);
                }
                return [...prev, item];
            });
        } else {
            setSelected([item]);
        }
    };

    const isSelected = (item) => {
        return selected.some((s) => s.id === item.id);
    };

    const handleConfirm = () => {
        if (selected.length > 0) {
            onSelect(multiple ? selected : selected[0]);
            setSelected([]);
            onClose();
        }
    };

    const handleClose = () => {
        setSelected([]);
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title="Медіа бібліотека"
            size="xl"
        >
            <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Пошук медіа..."
                            className="pl-9"
                        />
                    </div>
                    <div className="flex gap-1">
                        {filterTypes.map((ft) => (
                            <button
                                key={ft.key}
                                onClick={() => setTypeFilter(ft.key)}
                                className={cn(
                                    'rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                                    typeFilter === ft.key
                                        ? 'bg-blue-100 text-blue-700'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                )}
                            >
                                <span className="flex items-center gap-1">
                                    {ft.icon && <ft.icon className="h-3.5 w-3.5" />}
                                    {ft.label}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <LoadingSpinner size="lg" />
                    </div>
                ) : mediaItems.length === 0 ? (
                    <EmptyState
                        icon={ImageIcon}
                        title="Медіа не знайдено"
                        description="Спробуйте змінити параметри пошуку або завантажте нові файли"
                    />
                ) : (
                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                        {mediaItems.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleToggleSelect(item)}
                                className={cn(
                                    'group relative aspect-square overflow-hidden rounded-lg border-2 transition-all',
                                    isSelected(item)
                                        ? 'border-blue-500 ring-2 ring-blue-200'
                                        : 'border-gray-200 hover:border-gray-300'
                                )}
                            >
                                {isImageUrl(item.url || item.path) ? (
                                    <img
                                        src={item.url || item.path}
                                        alt={item.alt || item.filename}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full w-full flex-col items-center justify-center bg-gray-50 p-2">
                                        <FileText className="h-8 w-8 text-gray-400" />
                                        <span className="mt-1 truncate text-xs text-gray-500">
                                            {item.filename || item.name}
                                        </span>
                                    </div>
                                )}
                                {isSelected(item) && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-blue-500/20">
                                        <div className="rounded-full bg-blue-500 p-1">
                                            <Check className="h-4 w-4 text-white" />
                                        </div>
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <ModalFooter>
                <Button variant="secondary" onClick={handleClose}>
                    Скасувати
                </Button>
                <Button
                    onClick={handleConfirm}
                    disabled={selected.length === 0}
                >
                    Вибрати {selected.length > 0 ? `(${selected.length})` : ''}
                </Button>
            </ModalFooter>
        </Modal>
    );
}
