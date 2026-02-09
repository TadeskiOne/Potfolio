import { useState, useCallback, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
    Upload,
    Search,
    Grid,
    List,
    ChevronRight,
    Image,
    FileText,
    Film,
    File,
    Trash2,
    Save,
    Copy,
    X,
    Check,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import {
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableHeader,
    TableCell,
    TableEmpty,
} from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Pagination from '@/components/ui/Pagination';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useMediaList, useUploadMedia, useUpdateMedia, useDeleteMedia } from '@/hooks/useMedia';
import { formatDate } from '@/utils/cn';
import { cn } from '@/utils/cn';

const typeOptions = [
    { value: '', label: 'Всі типи' },
    { value: 'image', label: 'Зображення' },
    { value: 'document', label: 'Документи' },
    { value: 'video', label: 'Відео' },
];

function formatFileSize(bytes) {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function getFileIcon(mimeType) {
    if (!mimeType) return File;
    if (mimeType.startsWith('image/')) return Image;
    if (mimeType.startsWith('video/')) return Film;
    return FileText;
}

function isImageType(mimeType) {
    return mimeType && mimeType.startsWith('image/');
}

export default function MediaLibraryPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [viewMode, setViewMode] = useState('grid');
    const [selectedMedia, setSelectedMedia] = useState(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [editFields, setEditFields] = useState({
        alt_text: '',
        caption: '',
        description: '',
    });
    const [copiedUrl, setCopiedUrl] = useState(false);
    const fileInputRef = useRef(null);

    const page = parseInt(searchParams.get('page') || '1');
    const search = searchParams.get('search') || '';
    const type = searchParams.get('type') || '';

    const { data, isLoading, isError } = useMediaList({ page, search, type });
    const uploadMedia = useUploadMedia();
    const updateMedia = useUpdateMedia();
    const deleteMedia = useDeleteMedia();

    const mediaItems = data?.data || [];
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

    const handleUpload = async (files) => {
        if (!files || files.length === 0) return;
        try {
            await uploadMedia.mutateAsync(Array.from(files));
        } catch (error) {
            // Error handled by react-query
        }
    };

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback(
        (e) => {
            e.preventDefault();
            setIsDragging(false);
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleUpload(files);
            }
        },
        [handleUpload]
    );

    const openDetail = (item) => {
        setSelectedMedia(item);
        setEditFields({
            alt_text: item.alt_text || '',
            caption: item.caption || '',
            description: item.description || '',
        });
        setIsDetailOpen(true);
    };

    const handleUpdateMedia = async () => {
        if (!selectedMedia) return;
        try {
            await updateMedia.mutateAsync({
                id: selectedMedia.id,
                data: editFields,
            });
            setIsDetailOpen(false);
        } catch (error) {
            // Error handled by react-query
        }
    };

    const handleDeleteMedia = async () => {
        if (!selectedMedia) return;
        try {
            await deleteMedia.mutateAsync(selectedMedia.id);
            setIsDeleteModalOpen(false);
            setIsDetailOpen(false);
            setSelectedMedia(null);
        } catch (error) {
            // Error handled by react-query
        }
    };

    const handleCopyUrl = () => {
        if (selectedMedia?.url) {
            navigator.clipboard.writeText(selectedMedia.url);
            setCopiedUrl(true);
            setTimeout(() => setCopiedUrl(false), 2000);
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
                <span className="text-gray-900 font-medium">Медіа</span>
            </nav>

            {/* Page header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Медіа бібліотека
                    </h1>
                    <p className="text-gray-500">
                        Управління файлами та зображеннями
                    </p>
                </div>
                <Button
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    isLoading={uploadMedia.isPending}
                >
                    <Upload className="h-4 w-4" />
                    Завантажити
                </Button>
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={(e) => handleUpload(e.target.files)}
                    className="hidden"
                    accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx"
                />
            </div>

            {/* Upload drop zone */}
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                    'rounded-xl border-2 border-dashed p-8 text-center transition-colors',
                    isDragging
                        ? 'border-blue-400 bg-blue-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                )}
            >
                <Upload
                    className={cn(
                        'mx-auto h-10 w-10',
                        isDragging ? 'text-blue-500' : 'text-gray-300'
                    )}
                />
                <p className="mt-2 text-sm text-gray-600">
                    {isDragging
                        ? 'Відпустіть файли для завантаження'
                        : 'Перетягніть файли сюди або'}
                </p>
                {!isDragging && (
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-1 text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                        оберіть з комп'ютера
                    </button>
                )}
                {uploadMedia.isPending && (
                    <div className="mt-3 flex items-center justify-center gap-2">
                        <LoadingSpinner size="sm" />
                        <span className="text-sm text-gray-500">
                            Завантаження...
                        </span>
                    </div>
                )}
            </div>

            {/* Filter bar */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Пошук за назвою файлу..."
                                defaultValue={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <Select
                                options={typeOptions}
                                value={type}
                                onChange={(e) =>
                                    handleFilterChange('type', e.target.value)
                                }
                                className="w-44"
                            />
                            <div className="flex rounded-lg border border-gray-300">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={cn(
                                        'rounded-l-lg p-2 transition-colors',
                                        viewMode === 'grid'
                                            ? 'bg-blue-50 text-blue-600'
                                            : 'text-gray-400 hover:text-gray-600'
                                    )}
                                >
                                    <Grid className="h-4 w-4" />
                                </button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={cn(
                                        'rounded-r-lg p-2 transition-colors',
                                        viewMode === 'list'
                                            ? 'bg-blue-50 text-blue-600'
                                            : 'text-gray-400 hover:text-gray-600'
                                    )}
                                >
                                    <List className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Media content */}
            {isLoading ? (
                <div className="space-y-4">
                    {viewMode === 'grid' ? (
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                            {[...Array(8)].map((_, i) => (
                                <div
                                    key={i}
                                    className="animate-pulse rounded-xl border border-gray-200 bg-white"
                                >
                                    <div className="aspect-square rounded-t-xl bg-gray-200" />
                                    <div className="space-y-2 p-3">
                                        <div className="h-4 w-3/4 rounded bg-gray-200" />
                                        <div className="h-3 w-1/2 rounded bg-gray-200" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <Card>
                            <div className="space-y-4 p-6">
                                {[...Array(5)].map((_, i) => (
                                    <div key={i} className="flex items-center gap-4">
                                        <div className="h-10 w-10 animate-pulse rounded bg-gray-200" />
                                        <div className="flex-1 space-y-2">
                                            <div className="h-4 w-1/3 animate-pulse rounded bg-gray-200" />
                                            <div className="h-3 w-1/4 animate-pulse rounded bg-gray-200" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}
                </div>
            ) : isError ? (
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
            ) : mediaItems.length === 0 ? (
                <Card>
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <Image className="h-12 w-12 text-gray-300" />
                        <p className="mt-3 text-gray-600 font-medium">
                            Медіа бібліотека порожня
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            Завантажте перший файл.
                        </p>
                        <Button
                            size="sm"
                            className="mt-4"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Upload className="h-4 w-4" />
                            Завантажити файл
                        </Button>
                    </div>
                </Card>
            ) : viewMode === 'grid' ? (
                /* Grid view */
                <div>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                        {mediaItems.map((item) => {
                            const FileIcon = getFileIcon(item.mime_type);
                            return (
                                <div
                                    key={item.id}
                                    onClick={() => openDetail(item)}
                                    className="cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md"
                                >
                                    <div className="aspect-square bg-gray-50">
                                        {isImageType(item.mime_type) &&
                                        item.thumbnail_url ? (
                                            <img
                                                src={
                                                    item.thumbnail_url || item.url
                                                }
                                                alt={item.alt_text || item.filename}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center">
                                                <FileIcon className="h-12 w-12 text-gray-300" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-3">
                                        <p className="truncate text-sm font-medium text-gray-900">
                                            {item.filename}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {formatFileSize(item.size)}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-6">
                        <Pagination
                            currentPage={meta.current_page}
                            totalPages={meta.last_page}
                            onPageChange={handlePageChange}
                        />
                    </div>
                </div>
            ) : (
                /* List view */
                <Card>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableHeader>Файл</TableHeader>
                                <TableHeader>Назва</TableHeader>
                                <TableHeader>Тип</TableHeader>
                                <TableHeader>Розмір</TableHeader>
                                <TableHeader>Дата</TableHeader>
                                <TableHeader>Дії</TableHeader>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {mediaItems.map((item) => {
                                const FileIcon = getFileIcon(item.mime_type);
                                return (
                                    <TableRow
                                        key={item.id}
                                        isClickable
                                        onClick={() => openDetail(item)}
                                    >
                                        <TableCell>
                                            <div className="h-10 w-10 overflow-hidden rounded bg-gray-100">
                                                {isImageType(item.mime_type) &&
                                                item.thumbnail_url ? (
                                                    <img
                                                        src={
                                                            item.thumbnail_url ||
                                                            item.url
                                                        }
                                                        alt={
                                                            item.alt_text ||
                                                            item.filename
                                                        }
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-full items-center justify-center">
                                                        <FileIcon className="h-5 w-5 text-gray-400" />
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <p className="font-medium text-gray-900">
                                                {item.filename}
                                            </p>
                                        </TableCell>
                                        <TableCell className="text-gray-500">
                                            {item.mime_type || '---'}
                                        </TableCell>
                                        <TableCell className="text-gray-500">
                                            {formatFileSize(item.size)}
                                        </TableCell>
                                        <TableCell className="text-gray-500">
                                            {item.created_at
                                                ? formatDate(item.created_at)
                                                : '---'}
                                        </TableCell>
                                        <TableCell>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedMedia(item);
                                                    setIsDeleteModalOpen(true);
                                                }}
                                                className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                    <div className="border-t border-gray-200 px-6 py-4">
                        <Pagination
                            currentPage={meta.current_page}
                            totalPages={meta.last_page}
                            onPageChange={handlePageChange}
                        />
                    </div>
                </Card>
            )}

            {/* Media detail modal */}
            <Modal
                isOpen={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
                title="Деталі файлу"
                size="xl"
            >
                {selectedMedia && (
                    <div className="flex flex-col gap-6 lg:flex-row">
                        {/* Preview */}
                        <div className="lg:w-1/2">
                            <div className="overflow-hidden rounded-lg bg-gray-100">
                                {isImageType(selectedMedia.mime_type) ? (
                                    <img
                                        src={selectedMedia.url}
                                        alt={
                                            selectedMedia.alt_text ||
                                            selectedMedia.filename
                                        }
                                        className="w-full object-contain"
                                        style={{ maxHeight: '400px' }}
                                    />
                                ) : (
                                    <div className="flex h-64 items-center justify-center">
                                        {(() => {
                                            const FileIcon = getFileIcon(
                                                selectedMedia.mime_type
                                            );
                                            return (
                                                <FileIcon className="h-16 w-16 text-gray-300" />
                                            );
                                        })()}
                                    </div>
                                )}
                            </div>

                            {/* Read-only info */}
                            <div className="mt-4 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">
                                        Назва файлу:
                                    </span>
                                    <span className="font-medium text-gray-900">
                                        {selectedMedia.filename}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-500">URL:</span>
                                    <div className="flex items-center gap-1">
                                        <span className="max-w-[200px] truncate text-gray-900">
                                            {selectedMedia.url}
                                        </span>
                                        <button
                                            onClick={handleCopyUrl}
                                            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                                        >
                                            {copiedUrl ? (
                                                <Check className="h-4 w-4 text-green-500" />
                                            ) : (
                                                <Copy className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                </div>
                                {selectedMedia.dimensions && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">
                                            Розміри:
                                        </span>
                                        <span className="text-gray-900">
                                            {selectedMedia.dimensions}
                                        </span>
                                    </div>
                                )}
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Розмір:</span>
                                    <span className="text-gray-900">
                                        {formatFileSize(selectedMedia.size)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Тип:</span>
                                    <span className="text-gray-900">
                                        {selectedMedia.mime_type}
                                    </span>
                                </div>
                                {selectedMedia.uploaded_by && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">
                                            Завантажив:
                                        </span>
                                        <span className="text-gray-900">
                                            {selectedMedia.uploaded_by}
                                        </span>
                                    </div>
                                )}
                                {selectedMedia.created_at && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">
                                            Дата:
                                        </span>
                                        <span className="text-gray-900">
                                            {formatDate(selectedMedia.created_at)}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Edit fields */}
                        <div className="space-y-4 lg:w-1/2">
                            <Input
                                label="Альтернативний текст"
                                value={editFields.alt_text}
                                onChange={(e) =>
                                    setEditFields((prev) => ({
                                        ...prev,
                                        alt_text: e.target.value,
                                    }))
                                }
                                placeholder="Опис зображення для SEO"
                            />
                            <Input
                                label="Підпис"
                                value={editFields.caption}
                                onChange={(e) =>
                                    setEditFields((prev) => ({
                                        ...prev,
                                        caption: e.target.value,
                                    }))
                                }
                                placeholder="Підпис до файлу"
                            />
                            <div className="w-full">
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Опис
                                </label>
                                <textarea
                                    value={editFields.description}
                                    onChange={(e) =>
                                        setEditFields((prev) => ({
                                            ...prev,
                                            description: e.target.value,
                                        }))
                                    }
                                    placeholder="Детальний опис файлу"
                                    rows={4}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition-colors placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    </div>
                )}
                <ModalFooter>
                    <Button
                        variant="danger"
                        onClick={() => setIsDeleteModalOpen(true)}
                    >
                        <Trash2 className="h-4 w-4" />
                        Видалити
                    </Button>
                    <div className="flex-1" />
                    <Button
                        variant="ghost"
                        onClick={() => setIsDetailOpen(false)}
                    >
                        Скасувати
                    </Button>
                    <Button
                        onClick={handleUpdateMedia}
                        isLoading={updateMedia.isPending}
                    >
                        <Save className="h-4 w-4" />
                        Зберегти
                    </Button>
                </ModalFooter>
            </Modal>

            {/* Delete confirmation modal */}
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Видалити файл?"
                size="sm"
            >
                <p className="text-gray-600">
                    Ви впевнені, що хочете видалити файл "
                    {selectedMedia?.filename}"? Цю дію неможливо скасувати.
                </p>
                <ModalFooter>
                    <Button
                        variant="ghost"
                        onClick={() => setIsDeleteModalOpen(false)}
                    >
                        Скасувати
                    </Button>
                    <Button
                        variant="danger"
                        onClick={handleDeleteMedia}
                        isLoading={deleteMedia.isPending}
                    >
                        Видалити
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
}
