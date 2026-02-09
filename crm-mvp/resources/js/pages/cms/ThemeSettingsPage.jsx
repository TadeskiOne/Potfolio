import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    ChevronRight,
    Palette,
    Check,
    Save,
    Monitor,
    Settings,
    User,
    Info,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Badge from '@/components/ui/Badge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import {
    useThemes,
    useActivateTheme,
    useThemeConfig,
    useUpdateThemeConfig,
} from '@/hooks/useThemes';
import { cn } from '@/utils/cn';

const tabs = [
    { id: 'themes', label: 'Доступні теми', icon: Palette },
    { id: 'settings', label: 'Налаштування теми', icon: Settings },
];

export default function ThemeSettingsPage() {
    const [activeTab, setActiveTab] = useState('themes');
    const [toast, setToast] = useState(null);

    const { data: themes, isLoading: isThemesLoading, isError: isThemesError } = useThemes();
    const activateTheme = useActivateTheme();

    const themeList = themes || [];
    const activeTheme = themeList.find((t) => t.is_active);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleActivateTheme = async (themeId) => {
        try {
            await activateTheme.mutateAsync(themeId);
            showToast('Тему активовано');
        } catch (error) {
            showToast(
                error?.response?.data?.message || 'Помилка активації теми',
                'error'
            );
        }
    };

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
                <span className="text-gray-900 font-medium">Теми</span>
            </nav>

            {/* Page header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Теми</h1>
                <p className="text-gray-500">Управління темами оформлення сайту</p>
            </div>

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
            {activeTab === 'themes' && (
                <ThemesGrid
                    themes={themeList}
                    isLoading={isThemesLoading}
                    isError={isThemesError}
                    onActivate={handleActivateTheme}
                    isActivating={activateTheme.isPending}
                />
            )}

            {activeTab === 'settings' && (
                <ThemeConfigPanel
                    activeTheme={activeTheme}
                    showToast={showToast}
                />
            )}
        </div>
    );
}

function ThemesGrid({ themes, isLoading, isError, onActivate, isActivating }) {
    if (isLoading) {
        return (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                        <div className="animate-pulse">
                            <div className="aspect-video rounded-t-xl bg-gray-200" />
                            <div className="space-y-3 p-4">
                                <div className="h-5 w-1/2 rounded bg-gray-200" />
                                <div className="h-4 w-3/4 rounded bg-gray-200" />
                                <div className="h-4 w-1/3 rounded bg-gray-200" />
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <Card>
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <p className="text-red-600 font-medium">
                        Помилка завантаження тем
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                        Спробуйте оновити сторінку
                    </p>
                </div>
            </Card>
        );
    }

    if (themes.length === 0) {
        return (
            <Card>
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Palette className="h-12 w-12 text-gray-300" />
                    <p className="mt-3 text-gray-600 font-medium">
                        Немає доступних тем
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                        Встановіть теми для оформлення сайту
                    </p>
                </div>
            </Card>
        );
    }

    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {themes.map((theme) => (
                <Card
                    key={theme.id}
                    className={cn(
                        'overflow-hidden transition-shadow hover:shadow-md',
                        theme.is_active && 'border-blue-300 ring-1 ring-blue-300'
                    )}
                >
                    {/* Theme screenshot placeholder */}
                    <div className="relative aspect-video bg-gradient-to-br from-gray-100 to-gray-200">
                        {theme.screenshot ? (
                            <img
                                src={theme.screenshot}
                                alt={theme.name}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full items-center justify-center">
                                <Monitor className="h-12 w-12 text-gray-300" />
                            </div>
                        )}
                        {theme.is_active && (
                            <div className="absolute right-3 top-3">
                                <Badge variant="primary">
                                    <Check className="mr-1 h-3 w-3" />
                                    Активна
                                </Badge>
                            </div>
                        )}
                    </div>

                    <CardContent className="p-4">
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-gray-900">
                                    {theme.name}
                                </h3>
                                {theme.version && (
                                    <span className="text-xs text-gray-400">
                                        v{theme.version}
                                    </span>
                                )}
                            </div>
                            {theme.author && (
                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                    <User className="h-3 w-3" />
                                    {theme.author}
                                </div>
                            )}
                            {theme.description && (
                                <p className="text-sm text-gray-600 line-clamp-2">
                                    {theme.description}
                                </p>
                            )}
                        </div>
                    </CardContent>

                    {!theme.is_active && (
                        <CardFooter className="p-4 pt-0">
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full"
                                onClick={() => onActivate(theme.id)}
                                isLoading={isActivating}
                            >
                                Активувати
                            </Button>
                        </CardFooter>
                    )}
                </Card>
            ))}
        </div>
    );
}

function ThemeConfigPanel({ activeTheme, showToast }) {
    const {
        data: themeConfig,
        isLoading: isConfigLoading,
    } = useThemeConfig(activeTheme?.id);
    const updateThemeConfig = useUpdateThemeConfig();

    const [configValues, setConfigValues] = useState({});

    useEffect(() => {
        if (themeConfig) {
            setConfigValues(themeConfig.settings || themeConfig || {});
        }
    }, [themeConfig]);

    const handleSave = async () => {
        if (!activeTheme) return;
        try {
            await updateThemeConfig.mutateAsync({
                id: activeTheme.id,
                settings: configValues,
            });
            showToast('Налаштування теми збережено');
        } catch (error) {
            showToast(
                error?.response?.data?.message ||
                    'Помилка збереження налаштувань',
                'error'
            );
        }
    };

    const handleConfigChange = (key, value) => {
        setConfigValues((prev) => ({ ...prev, [key]: value }));
    };

    if (!activeTheme) {
        return (
            <Card>
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Info className="h-10 w-10 text-gray-300" />
                    <p className="mt-3 text-gray-600 font-medium">
                        Спочатку активуйте тему
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                        Перейдіть на вкладку "Доступні теми" та активуйте одну з
                        них
                    </p>
                </div>
            </Card>
        );
    }

    if (isConfigLoading) {
        return (
            <Card>
                <div className="space-y-4 p-6">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="space-y-2">
                            <div className="h-4 w-1/4 animate-pulse rounded bg-gray-200" />
                            <div className="h-10 w-full animate-pulse rounded bg-gray-200" />
                        </div>
                    ))}
                </div>
            </Card>
        );
    }

    const configEntries = Object.entries(configValues);

    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    Налаштування теми: {activeTheme.name}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {configEntries.length === 0 ? (
                    <div className="py-8 text-center">
                        <Settings className="mx-auto h-8 w-8 text-gray-300" />
                        <p className="mt-2 text-sm text-gray-500">
                            Ця тема не має налаштувань
                        </p>
                    </div>
                ) : (
                    configEntries.map(([key, value]) => {
                        const label = key
                            .replace(/_/g, ' ')
                            .replace(/\b\w/g, (l) => l.toUpperCase());

                        if (typeof value === 'boolean') {
                            return (
                                <div
                                    key={key}
                                    className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
                                >
                                    <div>
                                        <p className="font-medium text-gray-900">
                                            {label}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleConfigChange(key, !value)
                                        }
                                        className={cn(
                                            'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                                            value
                                                ? 'bg-blue-600'
                                                : 'bg-gray-200'
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                                                value
                                                    ? 'translate-x-6'
                                                    : 'translate-x-1'
                                            )}
                                        />
                                    </button>
                                </div>
                            );
                        }

                        if (
                            typeof value === 'string' &&
                            value.startsWith('#') &&
                            value.length <= 9
                        ) {
                            return (
                                <div key={key} className="space-y-1">
                                    <label className="block text-sm font-medium text-gray-700">
                                        {label}
                                    </label>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="color"
                                            value={value}
                                            onChange={(e) =>
                                                handleConfigChange(
                                                    key,
                                                    e.target.value
                                                )
                                            }
                                            className="h-10 w-14 cursor-pointer rounded border border-gray-300"
                                        />
                                        <Input
                                            value={value}
                                            onChange={(e) =>
                                                handleConfigChange(
                                                    key,
                                                    e.target.value
                                                )
                                            }
                                            className="flex-1"
                                        />
                                    </div>
                                </div>
                            );
                        }

                        return (
                            <Input
                                key={key}
                                label={label}
                                value={value || ''}
                                onChange={(e) =>
                                    handleConfigChange(key, e.target.value)
                                }
                            />
                        );
                    })
                )}
            </CardContent>
            {configEntries.length > 0 && (
                <CardFooter>
                    <Button
                        onClick={handleSave}
                        isLoading={updateThemeConfig.isPending}
                    >
                        <Save className="h-4 w-4" />
                        Зберегти
                    </Button>
                </CardFooter>
            )}
        </Card>
    );
}
