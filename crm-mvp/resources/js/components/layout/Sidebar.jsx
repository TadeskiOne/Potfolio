import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    ShoppingCart,
    Package,
    UserCog,
    Settings,
    LogOut,
    Store,
    FileText,
    Image,
    Menu,
    Palette,
    Globe,
    ChevronDown,
    ChevronRight,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';

const navigation = [
    { name: 'Дашборд', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Клієнти', href: '/customers', icon: Users },
    { name: 'Замовлення', href: '/orders', icon: ShoppingCart },
    { name: 'Товари', href: '/products', icon: Package },
    {
        name: 'CMS',
        icon: Globe,
        children: [
            { name: 'Сторінки', href: '/cms/pages', icon: FileText },
            { name: 'Медіа', href: '/cms/media', icon: Image },
            { name: 'Меню', href: '/cms/menus', icon: Menu },
            { name: 'Теми', href: '/cms/themes', icon: Palette },
            { name: 'Налаштування сайту', href: '/cms/site-settings', icon: Settings },
        ],
    },
    { name: 'Користувачі', href: '/users', icon: UserCog, permission: 'users.view' },
    { name: 'Налаштування', href: '/settings', icon: Settings, permission: 'settings.view' },
];

function NavItem({ item, onClose }) {
    const [expanded, setExpanded] = useState(false);

    if (item.children) {
        return (
            <div>
                <button
                    onClick={() => setExpanded(!expanded)}
                    className={cn(
                        'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                        'text-gray-300 hover:bg-gray-800 hover:text-white'
                    )}
                >
                    <item.icon className="h-5 w-5" />
                    <span className="flex-1 text-left">{item.name}</span>
                    {expanded ? (
                        <ChevronDown className="h-4 w-4" />
                    ) : (
                        <ChevronRight className="h-4 w-4" />
                    )}
                </button>
                {expanded && (
                    <div className="ml-4 mt-1 space-y-1 border-l border-gray-800 pl-3">
                        {item.children.map((child) => (
                            <NavLink
                                key={child.name}
                                to={child.href}
                                onClick={onClose}
                                className={({ isActive }) =>
                                    cn(
                                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                        isActive
                                            ? 'bg-blue-600 text-white'
                                            : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                    )
                                }
                            >
                                <child.icon className="h-4 w-4" />
                                {child.name}
                            </NavLink>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <NavLink
            to={item.href}
            onClick={onClose}
            className={({ isActive }) =>
                cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                )
            }
        >
            <item.icon className="h-5 w-5" />
            {item.name}
        </NavLink>
    );
}

export default function Sidebar({ isOpen, onClose }) {
    const { user, logout, hasPermission } = useAuth();

    const filteredNavigation = navigation.filter(
        (item) => !item.permission || hasPermission(item.permission)
    );

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-gray-900 transition-transform duration-300 lg:static lg:translate-x-0',
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                )}
            >
                <div className="flex h-16 items-center gap-2 border-b border-gray-800 px-6">
                    <Store className="h-8 w-8 text-blue-500" />
                    <span className="text-xl font-bold text-white">CRM</span>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto p-4">
                    {filteredNavigation.map((item) => (
                        <NavItem key={item.name} item={item} onClose={onClose} />
                    ))}
                </nav>

                <div className="border-t border-gray-800 p-4">
                    <div className="mb-3 flex items-center gap-3 px-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-medium text-white">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="truncate text-sm font-medium text-white">
                                {user?.name}
                            </p>
                            <p className="truncate text-xs text-gray-400">
                                {user?.email}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-800 hover:text-white"
                    >
                        <LogOut className="h-5 w-5" />
                        Вийти
                    </button>
                </div>
            </aside>
        </>
    );
}
