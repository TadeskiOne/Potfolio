import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
    ChevronRight,
    Save,
    Settings,
    Search as SearchIcon,
    Share2,
    Code,
    Image,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useSiteSettings, useUpdateSiteSettings } from '@/hooks/useSiteSettings';
import { cn } from '@/utils/cn';

const tabs = [
    { id: 'general', label: 'Загальні', icon: Settings },
    { id: 'seo', label: 'SEO', icon: SearchIcon },
    { id: 'social', label: 'Соціальні мережі', icon: Share2 },
    { id: 'code', label: 'Код', icon: Code },
];

export default function SiteSettingsPage() {
    const [activeTab, setActiveTab] = useState('general');
    const [toast, setToast] = useState(null);

    const { data: settings, isLoading, isError } = useSiteSettings();
    const updateSettings = useUpdateSiteSettings();

    const [formData, setFormData] = useState({
        // General
        site_name: '',
        tagline: '',
        logo: '',
        favicon: '',
        footer_text: '',
        email: '',
        phone: '',
        address: '',
        // SEO
        default_meta_title: '',
        meta_title_template: '',
        default_meta_description: '',
        robots_txt: '',
        // Social
        facebook_url: '',
        instagram_url: '',
        twitter_url: '',
        youtube_url: '',
        tiktok_url: '',
        google_analytics_id: '',
        facebook_pixel_id: '',
        // Code
        head_code: '',
        body_code: '',
    });

    useEffect(() => {
        if (settings) {
            // Settings can be an array of {key, value} or an object
            const settingsMap = {};
            if (Array.isArray(settings)) {
                settings.forEach((item) => {
                    settingsMap[item.key] = item.value || '';
                });
            } else if (typeof settings === 'object') {
                Object.assign(settingsMap, settings);
            }

            setFormData((prev) => {
                const updated = { ...prev };
                Object.keys(updated).forEach((key) => {
                    if (settingsMap[key] !== undefined) {
                        updated[key] = settingsMap[key] || '';
                    }
                });
                return updated;
            });
        }
    }, [settings]);

    const showToast = useCallback((message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }, []);

    const handleFieldChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        // Collect only the fields relevant to the active tab
        let fieldsToSave = {};
        if (activeTab === 'general') {
            fieldsToSave = {
                site_name: formData.site_name,
                tagline: formData.tagline,
                logo: formData.logo,
                favicon: formData.favicon,
                footer_text: formData.footer_text,
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
            };
        } else if (activeTab === 'seo') {
            fieldsToSave = {
                default_meta_title: formData.default_meta_title,
                meta_title_template: formData.meta_title_template,
                default_meta_description: formData.default_meta_description,
                robots_txt: formData.robots_txt,
            };
        } else if (activeTab === 'social') {
            fieldsToSave = {
                facebook_url: formData.facebook_url,
                instagram_url: formData.instagram_url,
                twitter_url: formData.twitter_url,
                youtube_url: formData.youtube_url,
                tiktok_url: formData.tiktok_url,
                google_analytics_id: formData.google_analytics_id,
                facebook_pixel_id: formData.facebook_pixel_id,
            };
        } else if (activeTab === 'code') {
            fieldsToSave = {
                head_code: formData.head_code,
                body_code: formData.body_code,
            };
        }

        try {
            await updateSettings.mutateAsync(fieldsToSave);
            showToast('Налаштування збережено');
        } catch (error) {
            showToast(
                error?.response?.data?.message ||
                    'Помилка збереження налаштувань',
                'error'
            );
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <nav className="flex items-center gap-1 text-sm text-gray-500">
                    <Link to="/" className="hover:text-gray-700">
                        Головна
                    </Link>
                    <ChevronRight className="h-4 w-4" />
                    <span className="text-gray-700">CMS</span>
                    <ChevronRight className="h-4 w-4" />
                    <span className="text-gray-900 font-medium">Налаштування</span>
                </nav>
                <div className="flex justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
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
                <span className="text-gray-900 font-medium">Налаштування</span>
            </nav>

            {/* Page header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    Налаштування сайту
                </h1>
                <p className="text-gray-500">
                    Загальні налаштування вашого веб-сайту
                </p>
            </div>

            {isError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                    <p className="text-red-600 font-medium">
                        Помилка завантаження налаштувань
                    </p>
                    <p className="mt-1 text-sm text-red-500">
                        Спробуйте оновити сторінку
                    </p>
                </div>
            )}

            {/* Tabs */}
            <div className="border-b border-gray-200">
                <nav className="flex gap-6">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                'flex items-center gap-2 border-b-2 pb-3 pt-1 text-sm font-medium transition-colors',
                                activeTab === tab.id
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                            )}
                        >
                            <tab.icon className="h-4 w-4" />
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Tab content */}
            {activeTab === 'general' && (
                <GeneralTab
                    formData={formData}
                    onChange={handleFieldChange}
                />
            )}
            {activeTab === 'seo' && (
                <SeoTab formData={formData} onChange={handleFieldChange} />
            )}
            {activeTab === 'social' && (
                <SocialTab formData={formData} onChange={handleFieldChange} />
            )}
            {activeTab === 'code' && (
                <CodeTab formData={formData} onChange={handleFieldChange} />
            )}

            {/* Save button */}
            <div className="flex justify-end">
                <Button
                    onClick={handleSave}
                    isLoading={updateSettings.isPending}
                >
                    <Save className="h-4 w-4" />
                    Зберегти
                </Button>
            </div>
        </div>
    );
}

function GeneralTab({ formData, onChange }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Загальні налаштування</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <Input
                    label="Назва сайту"
                    value={formData.site_name}
                    onChange={(e) => onChange('site_name', e.target.value)}
                    placeholder="Назва вашого сайту"
                />
                <Input
                    label="Слоган"
                    value={formData.tagline}
                    onChange={(e) => onChange('tagline', e.target.value)}
                    placeholder="Короткий опис сайту"
                />

                {/* Logo */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                        Логотип
                    </label>
                    <div className="flex items-center gap-4">
                        <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
                            {formData.logo ? (
                                <img
                                    src={formData.logo}
                                    alt="Логотип"
                                    className="h-full w-full rounded-lg object-contain p-2"
                                />
                            ) : (
                                <Image className="h-8 w-8 text-gray-300" />
                            )}
                        </div>
                        <div className="flex-1">
                            <Input
                                value={formData.logo}
                                onChange={(e) =>
                                    onChange('logo', e.target.value)
                                }
                                placeholder="URL логотипу або оберіть з медіа бібліотеки"
                            />
                        </div>
                    </div>
                </div>

                {/* Favicon */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                        Фавікон
                    </label>
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
                            {formData.favicon ? (
                                <img
                                    src={formData.favicon}
                                    alt="Фавікон"
                                    className="h-full w-full rounded-lg object-contain p-1"
                                />
                            ) : (
                                <Image className="h-5 w-5 text-gray-300" />
                            )}
                        </div>
                        <div className="flex-1">
                            <Input
                                value={formData.favicon}
                                onChange={(e) =>
                                    onChange('favicon', e.target.value)
                                }
                                placeholder="URL фавікону"
                            />
                        </div>
                    </div>
                </div>

                <div className="w-full">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Текст підвалу
                    </label>
                    <textarea
                        value={formData.footer_text}
                        onChange={(e) =>
                            onChange('footer_text', e.target.value)
                        }
                        placeholder="Текст для підвалу сайту"
                        rows={3}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition-colors placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                </div>

                <Input
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => onChange('email', e.target.value)}
                    placeholder="contact@example.com"
                />
                <Input
                    label="Телефон"
                    value={formData.phone}
                    onChange={(e) => onChange('phone', e.target.value)}
                    placeholder="+380 XX XXX XX XX"
                />
                <div className="w-full">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Адреса
                    </label>
                    <textarea
                        value={formData.address}
                        onChange={(e) => onChange('address', e.target.value)}
                        placeholder="Фізична адреса"
                        rows={2}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition-colors placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                </div>
            </CardContent>
        </Card>
    );
}

function SeoTab({ formData, onChange }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>SEO налаштування</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <Input
                    label="Meta заголовок за замовчуванням"
                    value={formData.default_meta_title}
                    onChange={(e) =>
                        onChange('default_meta_title', e.target.value)
                    }
                    placeholder="Заголовок сайту для пошукових систем"
                />
                <Input
                    label="Шаблон Meta заголовку"
                    value={formData.meta_title_template}
                    onChange={(e) =>
                        onChange('meta_title_template', e.target.value)
                    }
                    placeholder="%s | Site Name"
                />
                <p className="text-xs text-gray-400 -mt-4">
                    Використовуйте %s для підстановки заголовку сторінки
                </p>

                <div className="w-full">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Meta опис за замовчуванням
                    </label>
                    <textarea
                        value={formData.default_meta_description}
                        onChange={(e) =>
                            onChange('default_meta_description', e.target.value)
                        }
                        placeholder="Опис сайту для пошукових систем"
                        rows={3}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition-colors placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    {formData.default_meta_description && (
                        <p className="mt-1 text-xs text-gray-400">
                            {formData.default_meta_description.length}/160 символів
                        </p>
                    )}
                </div>

                <div className="w-full">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        robots.txt
                    </label>
                    <textarea
                        value={formData.robots_txt}
                        onChange={(e) =>
                            onChange('robots_txt', e.target.value)
                        }
                        placeholder={'User-agent: *\nAllow: /'}
                        rows={8}
                        className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 font-mono text-sm transition-colors placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                </div>
            </CardContent>
        </Card>
    );
}

function SocialTab({ formData, onChange }) {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Соціальні мережі</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Input
                        label="Facebook"
                        value={formData.facebook_url}
                        onChange={(e) =>
                            onChange('facebook_url', e.target.value)
                        }
                        placeholder="https://facebook.com/yourpage"
                    />
                    <Input
                        label="Instagram"
                        value={formData.instagram_url}
                        onChange={(e) =>
                            onChange('instagram_url', e.target.value)
                        }
                        placeholder="https://instagram.com/yourprofile"
                    />
                    <Input
                        label="Twitter / X"
                        value={formData.twitter_url}
                        onChange={(e) =>
                            onChange('twitter_url', e.target.value)
                        }
                        placeholder="https://x.com/yourprofile"
                    />
                    <Input
                        label="YouTube"
                        value={formData.youtube_url}
                        onChange={(e) =>
                            onChange('youtube_url', e.target.value)
                        }
                        placeholder="https://youtube.com/@yourchannel"
                    />
                    <Input
                        label="TikTok"
                        value={formData.tiktok_url}
                        onChange={(e) =>
                            onChange('tiktok_url', e.target.value)
                        }
                        placeholder="https://tiktok.com/@yourprofile"
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Аналітика</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Input
                        label="Google Analytics ID"
                        value={formData.google_analytics_id}
                        onChange={(e) =>
                            onChange('google_analytics_id', e.target.value)
                        }
                        placeholder="G-XXXXXXXXXX"
                    />
                    <Input
                        label="Facebook Pixel ID"
                        value={formData.facebook_pixel_id}
                        onChange={(e) =>
                            onChange('facebook_pixel_id', e.target.value)
                        }
                        placeholder="XXXXXXXXXXXXXXX"
                    />
                </CardContent>
            </Card>
        </div>
    );
}

function CodeTab({ formData, onChange }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Вставка коду</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="w-full">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Код для &lt;head&gt;
                    </label>
                    <p className="mb-2 text-xs text-gray-400">
                        Цей код буде вставлено перед закриваючим тегом
                        &lt;/head&gt;
                    </p>
                    <textarea
                        value={formData.head_code}
                        onChange={(e) =>
                            onChange('head_code', e.target.value)
                        }
                        placeholder={'Код для <head>'}
                        rows={10}
                        className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 font-mono text-sm transition-colors placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                </div>

                <div className="w-full">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Код для &lt;body&gt;
                    </label>
                    <p className="mb-2 text-xs text-gray-400">
                        Цей код буде вставлено перед закриваючим тегом
                        &lt;/body&gt;
                    </p>
                    <textarea
                        value={formData.body_code}
                        onChange={(e) =>
                            onChange('body_code', e.target.value)
                        }
                        placeholder={'Код для <body>'}
                        rows={10}
                        className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 font-mono text-sm transition-colors placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                </div>
            </CardContent>
        </Card>
    );
}
