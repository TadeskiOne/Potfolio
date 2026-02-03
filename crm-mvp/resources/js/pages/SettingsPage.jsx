import { useState } from 'react';
import { Save, Store, Mail, Bell, Shield, Database } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { cn } from '@/utils/cn';

const tabs = [
    { id: 'general', label: 'Загальні', icon: Store },
    { id: 'email', label: 'Email', icon: Mail },
    { id: 'notifications', label: 'Сповіщення', icon: Bell },
    { id: 'security', label: 'Безпека', icon: Shield },
    { id: 'backup', label: 'Резервні копії', icon: Database },
];

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState('general');
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setIsSaving(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Налаштування</h1>
                    <p className="text-gray-500">Конфігурація системи CRM</p>
                </div>
                <Button onClick={handleSave} isLoading={isSaving}>
                    <Save className="h-4 w-4" />
                    Зберегти зміни
                </Button>
            </div>

            <div className="flex flex-col gap-6 lg:flex-row">
                <Card className="lg:w-64">
                    <CardContent className="p-2">
                        <nav className="space-y-1">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={cn(
                                        'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                                        activeTab === tab.id
                                            ? 'bg-blue-50 text-blue-700'
                                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                    )}
                                >
                                    <tab.icon className="h-5 w-5" />
                                    {tab.label}
                                </button>
                            ))}
                        </nav>
                    </CardContent>
                </Card>

                <div className="flex-1">
                    {activeTab === 'general' && <GeneralSettings />}
                    {activeTab === 'email' && <EmailSettings />}
                    {activeTab === 'notifications' && <NotificationSettings />}
                    {activeTab === 'security' && <SecuritySettings />}
                    {activeTab === 'backup' && <BackupSettings />}
                </div>
            </div>
        </div>
    );
}

function GeneralSettings() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Загальні налаштування</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <Input label="Назва компанії" defaultValue="Мій інтернет-магазин" />
                <Input label="Email компанії" type="email" defaultValue="info@myshop.com" />
                <Input label="Телефон" defaultValue="+380 44 123 4567" />
                <Input label="Адреса" defaultValue="м. Київ, вул. Хрещатик, 1" />
                <Select
                    label="Часовий пояс"
                    options={[
                        { value: 'Europe/Kyiv', label: 'Київ (UTC+2)' },
                        { value: 'Europe/London', label: 'Лондон (UTC+0)' },
                    ]}
                    defaultValue="Europe/Kyiv"
                />
                <Select
                    label="Валюта"
                    options={[
                        { value: 'UAH', label: 'Гривня (₴)' },
                        { value: 'USD', label: 'Долар ($)' },
                        { value: 'EUR', label: 'Євро (€)' },
                    ]}
                    defaultValue="UAH"
                />
            </CardContent>
        </Card>
    );
}

function EmailSettings() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Налаштування Email</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <Select
                    label="Провайдер"
                    options={[
                        { value: 'smtp', label: 'SMTP' },
                        { value: 'mailgun', label: 'Mailgun' },
                        { value: 'sendgrid', label: 'SendGrid' },
                    ]}
                    defaultValue="smtp"
                />
                <Input label="SMTP хост" defaultValue="smtp.gmail.com" />
                <Input label="SMTP порт" type="number" defaultValue="587" />
                <Input label="SMTP користувач" defaultValue="noreply@myshop.com" />
                <Input label="SMTP пароль" type="password" />
                <Input label="Email відправника" defaultValue="noreply@myshop.com" />
                <Input label="Ім'я відправника" defaultValue="Мій магазин" />
            </CardContent>
        </Card>
    );
}

function NotificationSettings() {
    const [settings, setSettings] = useState({
        newOrder: true,
        orderStatusChange: true,
        newCustomer: true,
        lowStock: true,
        dailyReport: false,
        weeklyReport: true,
    });

    const toggleSetting = (key) => {
        setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Сповіщення</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <NotificationToggle
                    label="Нове замовлення"
                    description="Отримувати сповіщення про нові замовлення"
                    checked={settings.newOrder}
                    onChange={() => toggleSetting('newOrder')}
                />
                <NotificationToggle
                    label="Зміна статусу замовлення"
                    description="Сповіщати про зміни статусів замовлень"
                    checked={settings.orderStatusChange}
                    onChange={() => toggleSetting('orderStatusChange')}
                />
                <NotificationToggle
                    label="Новий клієнт"
                    description="Сповіщати про реєстрацію нових клієнтів"
                    checked={settings.newCustomer}
                    onChange={() => toggleSetting('newCustomer')}
                />
                <NotificationToggle
                    label="Низький залишок товару"
                    description="Сповіщати коли залишок товару менше мінімуму"
                    checked={settings.lowStock}
                    onChange={() => toggleSetting('lowStock')}
                />
                <NotificationToggle
                    label="Щоденний звіт"
                    description="Отримувати щоденний звіт на email"
                    checked={settings.dailyReport}
                    onChange={() => toggleSetting('dailyReport')}
                />
                <NotificationToggle
                    label="Тижневий звіт"
                    description="Отримувати тижневий звіт на email"
                    checked={settings.weeklyReport}
                    onChange={() => toggleSetting('weeklyReport')}
                />
            </CardContent>
        </Card>
    );
}

function NotificationToggle({ label, description, checked, onChange }) {
    return (
        <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
            <div>
                <p className="font-medium text-gray-900">{label}</p>
                <p className="text-sm text-gray-500">{description}</p>
            </div>
            <button
                type="button"
                onClick={onChange}
                className={cn(
                    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                    checked ? 'bg-blue-600' : 'bg-gray-200'
                )}
            >
                <span
                    className={cn(
                        'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                        checked ? 'translate-x-6' : 'translate-x-1'
                    )}
                />
            </button>
        </div>
    );
}

function SecuritySettings() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Безпека</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <Select
                    label="Тривалість сесії"
                    options={[
                        { value: '30', label: '30 хвилин' },
                        { value: '60', label: '1 година' },
                        { value: '120', label: '2 години' },
                        { value: '480', label: '8 годин' },
                        { value: '1440', label: '24 години' },
                    ]}
                    defaultValue="120"
                />
                <Select
                    label="Мінімальна довжина пароля"
                    options={[
                        { value: '6', label: '6 символів' },
                        { value: '8', label: '8 символів' },
                        { value: '10', label: '10 символів' },
                        { value: '12', label: '12 символів' },
                    ]}
                    defaultValue="8"
                />
                <div className="rounded-lg border border-gray-200 p-4">
                    <p className="font-medium text-gray-900">Двофакторна автентифікація</p>
                    <p className="text-sm text-gray-500">Підвищений рівень безпеки для всіх користувачів</p>
                    <Button variant="outline" size="sm" className="mt-3">
                        Налаштувати 2FA
                    </Button>
                </div>
                <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
                    <p className="font-medium text-yellow-800">Журнал активності</p>
                    <p className="text-sm text-yellow-700">Переглянути всі дії користувачів у системі</p>
                    <Button variant="outline" size="sm" className="mt-3">
                        Переглянути журнал
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

function BackupSettings() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Резервні копії</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <Select
                    label="Автоматичне резервне копіювання"
                    options={[
                        { value: 'disabled', label: 'Вимкнено' },
                        { value: 'daily', label: 'Щодня' },
                        { value: 'weekly', label: 'Щотижня' },
                        { value: 'monthly', label: 'Щомісяця' },
                    ]}
                    defaultValue="daily"
                />
                <Select
                    label="Зберігати копії"
                    options={[
                        { value: '7', label: '7 днів' },
                        { value: '14', label: '14 днів' },
                        { value: '30', label: '30 днів' },
                        { value: '90', label: '90 днів' },
                    ]}
                    defaultValue="30"
                />
                <div className="rounded-lg border border-gray-200 p-4">
                    <p className="font-medium text-gray-900">Остання резервна копія</p>
                    <p className="text-sm text-gray-500">03.02.2026, 02:00</p>
                    <div className="mt-3 flex gap-2">
                        <Button variant="outline" size="sm">
                            Завантажити
                        </Button>
                        <Button variant="primary" size="sm">
                            Створити зараз
                        </Button>
                    </div>
                </div>
                <div className="rounded-lg border border-gray-200 p-4">
                    <p className="font-medium text-gray-900">Експорт даних</p>
                    <p className="text-sm text-gray-500">Експортувати всі дані системи</p>
                    <div className="mt-3 flex gap-2">
                        <Button variant="outline" size="sm">
                            Експорт CSV
                        </Button>
                        <Button variant="outline" size="sm">
                            Експорт JSON
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
