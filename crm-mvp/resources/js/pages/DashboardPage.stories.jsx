import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { TrendingUp, TrendingDown, Users, ShoppingCart, DollarSign, Package } from 'lucide-react';

export default {
    title: 'Pages/DashboardPage',
    tags: ['autodocs'],
    parameters: {
        layout: 'fullscreen',
    },
};

const mockStats = [
    { title: 'Загальний дохід', value: '$45,231', change: '+20.1%', trend: 'up', icon: DollarSign },
    { title: 'Замовлення', value: '1,247', change: '+12.5%', trend: 'up', icon: ShoppingCart },
    { title: 'Клієнти', value: '2,350', change: '+8.2%', trend: 'up', icon: Users },
    { title: 'Товари', value: '456', change: '-2.4%', trend: 'down', icon: Package },
];

const recentOrders = [
    { id: '#ORD-001', customer: 'John Doe', total: '$234.00', status: 'delivered', date: '2 хв тому' },
    { id: '#ORD-002', customer: 'Jane Smith', total: '$156.00', status: 'shipped', date: '15 хв тому' },
    { id: '#ORD-003', customer: 'Bob Johnson', total: '$89.00', status: 'processing', date: '1 год тому' },
    { id: '#ORD-004', customer: 'Alice Brown', total: '$412.00', status: 'pending', date: '2 год тому' },
    { id: '#ORD-005', customer: 'Charlie Wilson', total: '$67.00', status: 'new', date: '3 год тому' },
];

const topProducts = [
    { name: 'iPhone 15 Pro', sales: 234, revenue: '$280,800' },
    { name: 'MacBook Air M3', sales: 156, revenue: '$187,200' },
    { name: 'AirPods Pro 2', sales: 312, revenue: '$77,688' },
    { name: 'iPad Pro 12.9', sales: 89, revenue: '$106,711' },
    { name: 'Apple Watch S9', sales: 145, revenue: '$57,855' },
];

const DashboardPageMockup = () => (
    <div className="min-h-screen bg-gray-50 p-6">
        <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Дашборд</h1>
            <p className="text-gray-500">Огляд ключових показників вашого магазину</p>
        </div>

        {/* Stats Grid */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {mockStats.map((stat) => (
                <Card key={stat.title}>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                                <p className="mt-2 text-3xl font-bold text-gray-900">{stat.value}</p>
                                <div className={`mt-2 flex items-center text-sm ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                                    {stat.trend === 'up' ? <TrendingUp className="mr-1 h-4 w-4" /> : <TrendingDown className="mr-1 h-4 w-4" />}
                                    {stat.change} від минулого місяця
                                </div>
                            </div>
                            <div className="rounded-lg bg-blue-50 p-3">
                                <stat.icon className="h-6 w-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Revenue Chart Placeholder */}
            <Card>
                <CardHeader>
                    <CardTitle>Дохід за останні 30 днів</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                        <div className="text-center">
                            <div className="text-4xl mb-2">📈</div>
                            <p className="text-gray-500">Line Chart - Revenue Over Time</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Orders by Status Placeholder */}
            <Card>
                <CardHeader>
                    <CardTitle>Замовлення за статусом</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                        <div className="text-center">
                            <div className="text-4xl mb-2">🥧</div>
                            <p className="text-gray-500">Pie Chart - Orders by Status</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Recent Orders */}
            <Card>
                <CardHeader>
                    <CardTitle>Останні замовлення</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {recentOrders.map((order) => (
                            <div key={order.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                                <div>
                                    <div className="font-medium">{order.id}</div>
                                    <div className="text-sm text-gray-500">{order.customer}</div>
                                </div>
                                <div className="text-right">
                                    <div className="font-medium">{order.total}</div>
                                    <Badge status={order.status}>{order.status}</Badge>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Top Products */}
            <Card>
                <CardHeader>
                    <CardTitle>Топ товари</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {topProducts.map((product, index) => (
                            <div key={product.name} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-sm font-medium">
                                        {index + 1}
                                    </div>
                                    <div>
                                        <div className="font-medium">{product.name}</div>
                                        <div className="text-sm text-gray-500">{product.sales} продажів</div>
                                    </div>
                                </div>
                                <div className="font-medium text-green-600">{product.revenue}</div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    </div>
);

export const Default = {
    render: () => <DashboardPageMockup />,
};

export const Mobile = {
    parameters: {
        viewport: {
            defaultViewport: 'mobile1',
        },
    },
    render: () => <DashboardPageMockup />,
};

export const Tablet = {
    parameters: {
        viewport: {
            defaultViewport: 'tablet',
        },
    },
    render: () => <DashboardPageMockup />,
};
