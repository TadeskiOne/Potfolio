import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Save, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import BlockEditor from '@/components/cms/BlockEditor';
import { usePage, useCreatePage, useUpdatePage, usePages } from '@/hooks/usePages';
import { cn } from '@/utils/cn';

function slugify(text) {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
}

const statusOptions = [
    { value: 'draft', label: 'Чернетка' },
    { value: 'published', label: 'Опубліковано' },
    { value: 'archived', label: 'Архівовано' },
];

const templateOptions = [
    { value: 'default', label: 'За замовчуванням' },
    { value: 'home', label: 'Головна' },
    { value: 'full-width', label: 'На всю ширину' },
    { value: 'sidebar-left', label: 'Бокова панель зліва' },
    { value: 'sidebar-right', label: 'Бокова панель справа' },
    { value: 'landing', label: 'Лендінг' },
    { value: 'contact', label: 'Контакти' },
    { value: 'blank', label: 'Без шаблону' },
];

export default function PageEditorPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;

    const { data: pageData, isLoading: isPageLoading } = usePage(id);
    const { data: pagesData } = usePages({ per_page: 100 });
    const createPage = useCreatePage();
    const updatePage = useUpdatePage();

    const parentPages = useMemo(() => {
        const allPages = pagesData?.data || [];
        return allPages.filter((p) => p.id !== parseInt(id));
    }, [pagesData, id]);

    const parentOptions = useMemo(
        () => [
            { value: '', label: 'Без батьківської сторінки' },
            ...parentPages.map((p) => ({ value: p.id.toString(), label: p.title })),
        ],
        [parentPages]
    );

    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        status: 'draft',
        template: 'default',
        parent_id: '',
        excerpt: '',
        meta_title: '',
        meta_description: '',
        og_image: '',
        canonical_url: '',
        scheduled_at: '',
    });

    const [content, setContent] = useState([]);
    const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
    const [seoExpanded, setSeoExpanded] = useState(false);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        if (pageData && isEditMode) {
            setFormData({
                title: pageData.title || '',
                slug: pageData.slug || '',
                status: pageData.status || 'draft',
                template: pageData.template || 'default',
                parent_id: pageData.parent_id ? pageData.parent_id.toString() : '',
                excerpt: pageData.excerpt || '',
                meta_title: pageData.meta_title || '',
                meta_description: pageData.meta_description || '',
                og_image: pageData.og_image || '',
                canonical_url: pageData.canonical_url || '',
                scheduled_at: pageData.scheduled_at || '',
            });
            setContent(pageData.content || []);
            setSlugManuallyEdited(true);
        }
    }, [pageData, isEditMode]);

    useEffect(() => {
        if (!slugManuallyEdited && formData.title) {
            const timer = setTimeout(() => {
                setFormData((prev) => ({ ...prev, slug: slugify(prev.title) }));
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [formData.title, slugManuallyEdited]);

    const showToast = useCallback((message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }, []);

    const handleSave = async () => {
        const payload = {
            ...formData,
            parent_id: formData.parent_id ? parseInt(formData.parent_id) : null,
            content,
        };

        try {
            if (isEditMode) {
                await updatePage.mutateAsync({ id, data: payload });
                showToast('Сторінку успішно оновлено');
            } else {
                const created = await createPage.mutateAsync(payload);
                showToast('Сторінку успішно створено');
                navigate(`/cms/pages/${created.id}/edit`, { replace: true });
            }
        } catch (error) {
            showToast(
                error?.response?.data?.message || 'Помилка збереження сторінки',
                'error'
            );
        }
    };

    const isSaving = createPage.isPending || updatePage.isPending;

    const handleFieldChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    if (isEditMode && isPageLoading) {
        return (
            <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Toast notification */}
            {toast && (
                <div
                    className={cn(
                        'fixed right-4 top-4 z-50 rounded-lg px-4 py-3 shadow-lg transition-all',
                        toast.type === 'error'
                            ? 'bg-red-600 text-white'
                            : 'bg-green-600 text-white'
                    )}
                >
                    {toast.message}
                </div>
            )}

            {/* Breadcrumb */}
            <nav className="flex items-center gap-1 text-sm text-gray-500">
                <Link to="/" className="hover:text-gray-700">
                    Головна
                </Link>
                <ChevronRight className="h-4 w-4" />
                <span className="text-gray-700">CMS</span>
                <ChevronRight className="h-4 w-4" />
                <Link to="/cms/pages" className="hover:text-gray-700">
                    Сторінки
                </Link>
                <ChevronRight className="h-4 w-4" />
                <span className="font-medium text-gray-900">
                    {isEditMode ? formData.title || 'Редагування' : 'Створення сторінки'}
                </span>
            </nav>

            {/* Page header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-2xl font-bold text-gray-900">
                    {isEditMode ? 'Редагування сторінки' : 'Створення сторінки'}
                </h1>
            </div>

            {/* Two-column layout */}
            <div className="flex flex-col gap-6 lg:flex-row">
                {/* Left column - Main content */}
                <div className="flex-1 space-y-6 lg:w-[65%]">
                    {/* Title & slug */}
                    <Card>
                        <CardContent className="space-y-4 p-6">
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => handleFieldChange('title', e.target.value)}
                                placeholder="Назва сторінки"
                                className="w-full border-0 bg-transparent text-2xl font-bold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-0"
                            />
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-500">URL:</span>
                                <span className="text-sm text-gray-400">/</span>
                                <input
                                    type="text"
                                    value={formData.slug}
                                    onChange={(e) => {
                                        setSlugManuallyEdited(true);
                                        handleFieldChange('slug', e.target.value);
                                    }}
                                    placeholder="url-storinky"
                                    className="flex-1 border-0 bg-transparent text-sm text-blue-600 placeholder:text-gray-400 focus:outline-none focus:ring-0"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Block editor */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Контент</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <BlockEditor value={content} onChange={setContent} />
                        </CardContent>
                    </Card>
                </div>

                {/* Right column - Sidebar */}
                <div className="space-y-6 lg:w-[35%]">
                    {/* Status card */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Публікація</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Select
                                label="Статус"
                                options={statusOptions}
                                value={formData.status}
                                onChange={(e) => handleFieldChange('status', e.target.value)}
                            />
                            <Input
                                label="Запланувати публікацію"
                                type="datetime-local"
                                value={formData.scheduled_at}
                                onChange={(e) =>
                                    handleFieldChange('scheduled_at', e.target.value)
                                }
                            />
                        </CardContent>
                        <CardFooter>
                            <Button
                                className="w-full"
                                onClick={handleSave}
                                isLoading={isSaving}
                            >
                                <Save className="h-4 w-4" />
                                Зберегти
                            </Button>
                        </CardFooter>
                    </Card>

                    {/* Template card */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Шаблон</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Select
                                options={templateOptions}
                                value={formData.template}
                                onChange={(e) =>
                                    handleFieldChange('template', e.target.value)
                                }
                            />
                        </CardContent>
                    </Card>

                    {/* Parent page card */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Батьківська сторінка</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Select
                                options={parentOptions}
                                value={formData.parent_id}
                                onChange={(e) =>
                                    handleFieldChange('parent_id', e.target.value)
                                }
                            />
                        </CardContent>
                    </Card>

                    {/* SEO card (collapsible) */}
                    <Card>
                        <CardHeader
                            className="cursor-pointer"
                            onClick={() => setSeoExpanded(!seoExpanded)}
                        >
                            <div className="flex items-center justify-between">
                                <CardTitle>SEO налаштування</CardTitle>
                                {seoExpanded ? (
                                    <ChevronUp className="h-5 w-5 text-gray-400" />
                                ) : (
                                    <ChevronDown className="h-5 w-5 text-gray-400" />
                                )}
                            </div>
                        </CardHeader>
                        {seoExpanded && (
                            <CardContent className="space-y-4">
                                <Input
                                    label="Meta заголовок"
                                    value={formData.meta_title}
                                    onChange={(e) =>
                                        handleFieldChange('meta_title', e.target.value)
                                    }
                                    placeholder="SEO заголовок сторінки"
                                />
                                <div className="w-full">
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        Meta опис
                                    </label>
                                    <textarea
                                        value={formData.meta_description}
                                        onChange={(e) =>
                                            handleFieldChange(
                                                'meta_description',
                                                e.target.value
                                            )
                                        }
                                        placeholder="SEO опис сторінки (до 160 символів)"
                                        rows={3}
                                        maxLength={500}
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition-colors placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    />
                                    <p className="mt-1 text-xs text-gray-400">
                                        {formData.meta_description.length}/160 символів
                                    </p>
                                </div>
                                <Input
                                    label="OG зображення"
                                    value={formData.og_image}
                                    onChange={(e) =>
                                        handleFieldChange('og_image', e.target.value)
                                    }
                                    placeholder="URL зображення для соціальних мереж"
                                />
                                <Input
                                    label="Canonical URL"
                                    value={formData.canonical_url}
                                    onChange={(e) =>
                                        handleFieldChange('canonical_url', e.target.value)
                                    }
                                    placeholder="https://example.com/page"
                                />
                            </CardContent>
                        )}
                    </Card>

                    {/* Excerpt card */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Уривок</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Textarea
                                value={formData.excerpt}
                                onChange={(e) =>
                                    handleFieldChange('excerpt', e.target.value)
                                }
                                placeholder="Короткий опис сторінки..."
                                rows={3}
                            />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
