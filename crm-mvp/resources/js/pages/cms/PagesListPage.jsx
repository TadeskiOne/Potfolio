import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    FileText,
    ChevronRight,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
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
import Select from '@/components/ui/Select';
import Badge from '@/components/ui/Badge';
import Pagination from '@/components/ui/Pagination';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { usePages, useDeletePage } from '@/hooks/usePages';
import { formatDate } from '@/utils/cn';

const statusOptions = [
    { value: '', label: 'Всі статуси' },
    { value: 'draft', label: 'Чернетка' },
    { value: 'published', label: 'Опубліковано' },
    { value: 'archived', label: 'Архівовано' },
];

const sortOptions = [
    { value: '', label: 'За замовчуванням' },
    { value: 'title_asc', label: 'Назва (А-Я)' },
    { value: 'title_desc', label: 'Назва (Я-А)' },
    { value: 'updated_at_desc', label: 'Нові спочатку' },
    { value: 'updated_at_asc', label: 'Старі спочатку' },
];

const statusConfig = {
    draft: { label: 'Чернетка', variant: 'warning' },
    published: { label: 'Опубліковано', variant: 'success' },
    archived: { label: 'Архівовано', variant: 'default' },
};

function PageStatusBadge({ status }) {
    const config = statusConfig[status] || statusConfig.draft;
    return <Badge variant={config.variant}>{config.label}</Badge>;
}

export default function PagesListPage() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedPage, setSelectedPage] = useState(null);

    const page = parseInt(searchParams.get('page') || '1');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const sort = searchParams.get('sort') || '';

    const { data, isLoading, isError } = usePages({ page, search, status, sort });
    const deletePage = useDeletePage();

    const pages = data?.data || [];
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
        if (selectedPage) {
            await deletePage.mutateAsync(selectedPage.id);
            setIsDeleteModalOpen(false);
            setSelectedPage(null);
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
                <span className="text-gray-900 font-medium">Сторінки</span>
            </nav>

            {/* Page header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Сторінки</h1>
                    <p className="text-gray-500">Управління сторінками сайту</p>
                </div>
                <Button size="sm" onClick={() => navigate('/cms/pages/create')}>
                    <Plus className="h-4 w-4" />
                    Створити сторінку
                </Button>
            </div>

            {/* Filter bar */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Пошук за назвою або URL..."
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
                                className="w-44"
                            />
                            <Select
                                options={sortOptions}
                                value={sort}
                                onChange={(e) => handleFilterChange('sort', e.target.value)}
                                className="w-48"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Data table */}
            <Card>
                {isLoading ? (
                    <div className="space-y-4 p-6">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="flex items-center gap-4">
                                <div className="h-10 w-10 animate-pulse rounded-lg bg-gray-200" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 w-1/3 animate-pulse rounded bg-gray-200" />
                                    <div className="h-3 w-1/4 animate-pulse rounded bg-gray-200" />
                                </div>
                                <div className="h-6 w-20 animate-pulse rounded-full bg-gray-200" />
                                <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
                            </div>
                        ))}
                    </div>
                ) : isError ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <p className="text-red-600 font-medium">
                            Помилка завантаження даних
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            Спробуйте оновити сторінку
                        </p>
                    </div>
                ) : (
                    <>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableHeader>Назва</TableHeader>
                                    <TableHeader>URL</TableHeader>
                                    <TableHeader>Статус</TableHeader>
                                    <TableHeader>Шаблон</TableHeader>
                                    <TableHeader>Дата оновлення</TableHeader>
                                    <TableHeader>Дії</TableHeader>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {pages.length === 0 ? (
                                    <TableEmpty
                                        message="Ще немає сторінок. Створіть першу сторінку."
                                        colSpan={6}
                                    />
                                ) : (
                                    pages.map((pageItem) => (
                                        <TableRow
                                            key={pageItem.id}
                                            isClickable
                                            onClick={() =>
                                                navigate(`/cms/pages/${pageItem.id}/edit`)
                                            }
                                        >
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                                                        <FileText className="h-5 w-5 text-gray-400" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900">
                                                            {pageItem.title}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-gray-500">
                                                    /{pageItem.slug}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <PageStatusBadge
                                                    status={pageItem.status}
                                                />
                                            </TableCell>
                                            <TableCell className="text-gray-600">
                                                {pageItem.template || 'default'}
                                            </TableCell>
                                            <TableCell className="text-gray-500">
                                                {pageItem.updated_at
                                                    ? formatDate(pageItem.updated_at)
                                                    : '---'}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            navigate(
                                                                `/cms/pages/${pageItem.id}/edit`
                                                            );
                                                        }}
                                                        className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                                                    >
                                                        <Edit2 className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedPage(pageItem);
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

            {/* Delete confirmation modal */}
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Видалити сторінку?"
                size="sm"
            >
                <p className="text-gray-600">
                    Ви впевнені, що хочете видалити сторінку "{selectedPage?.title}"?
                    Цю дію неможливо скасувати.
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
                        onClick={handleDelete}
                        isLoading={deletePage.isPending}
                    >
                        Видалити
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
}
