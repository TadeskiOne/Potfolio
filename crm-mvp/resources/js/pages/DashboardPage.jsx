import {
    TrendingUp,
    TrendingDown,
    ShoppingCart,
    Users,
    DollarSign,
    Package,
    ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useDashboardStats, useDashboardRevenue, useDashboardOrdersByStatus, useDashboardTopProducts, useDashboardRecentActivity } from '@/hooks/useDashboard';
import { formatCurrency, formatDateTime } from '@/utils/cn';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

function StatCard({ title, value, change, changeType, icon: Icon, color }) {
    const isPositive = changeType === 'positive';

    return (
        <Card>
            <CardContent className="p-6">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500">{title}</p>
                        <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
                        {change && (
                            <div className="mt-2 flex items-center gap-1">
                                {isPositive ? (
                                    <TrendingUp className="h-4 w-4 text-green-500" />
                                ) : (
                                    <TrendingDown className="h-4 w-4 text-red-500" />
                                )}
                                <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                                    {change}
                                </span>
                                <span className="text-sm text-gray-500">vs минулий період</span>
                            </div>
                        )}
                    </div>
                    <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${color}`}>
                        <Icon className="h-6 w-6 text-white" />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export default function DashboardPage() {
    const { data: stats, isLoading: statsLoading } = useDashboardStats();
    const { data: revenue, isLoading: revenueLoading } = useDashboardRevenue();
    const { data: ordersByStatus, isLoading: statusLoading } = useDashboardOrdersByStatus();
    const { data: topProducts, isLoading: productsLoading } = useDashboardTopProducts();
    const { data: recentActivity, isLoading: activityLoading } = useDashboardRecentActivity();

    if (statsLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    const mockStats = stats || {
        totalOrders: 156,
        totalRevenue: 125680,
        averageOrderValue: 806,
        newCustomers: 42,
        ordersChange: '+12%',
        revenueChange: '+8%',
        aovChange: '-3%',
        customersChange: '+15%',
    };

    const mockRevenue = revenue || [
        { date: '01.02', amount: 4500 },
        { date: '02.02', amount: 5200 },
        { date: '03.02', amount: 4800 },
        { date: '04.02', amount: 6100 },
        { date: '05.02', amount: 5800 },
        { date: '06.02', amount: 7200 },
        { date: '07.02', amount: 6500 },
    ];

    const mockOrdersByStatus = ordersByStatus || [
        { name: 'Нові', value: 25, color: '#3B82F6' },
        { name: 'В обробці', value: 35, color: '#8B5CF6' },
        { name: 'Відправлено', value: 20, color: '#10B981' },
        { name: 'Доставлено', value: 15, color: '#F59E0B' },
        { name: 'Скасовано', value: 5, color: '#EF4444' },
    ];

    const mockTopProducts = topProducts || [
        { name: 'Товар A', sales: 45 },
        { name: 'Товар B', sales: 38 },
        { name: 'Товар C', sales: 32 },
        { name: 'Товар D', sales: 28 },
        { name: 'Товар E', sales: 22 },
    ];

    const mockRecentActivity = recentActivity || [
        { id: 1, type: 'order', message: 'Нове замовлення #1234', time: new Date().toISOString() },
        { id: 2, type: 'customer', message: 'Новий клієнт: Іван Петров', time: new Date().toISOString() },
        { id: 3, type: 'order', message: 'Замовлення #1233 відправлено', time: new Date().toISOString() },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Дашборд</h1>
                <p className="text-gray-500">Огляд ключових показників магазину</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Замовлень"
                    value={mockStats.totalOrders}
                    change={mockStats.ordersChange}
                    changeType="positive"
                    icon={ShoppingCart}
                    color="bg-blue-500"
                />
                <StatCard
                    title="Дохід"
                    value={formatCurrency(mockStats.totalRevenue)}
                    change={mockStats.revenueChange}
                    changeType="positive"
                    icon={DollarSign}
                    color="bg-green-500"
                />
                <StatCard
                    title="Середній чек"
                    value={formatCurrency(mockStats.averageOrderValue)}
                    change={mockStats.aovChange}
                    changeType="negative"
                    icon={Package}
                    color="bg-purple-500"
                />
                <StatCard
                    title="Нових клієнтів"
                    value={mockStats.newCustomers}
                    change={mockStats.customersChange}
                    changeType="positive"
                    icon={Users}
                    color="bg-orange-500"
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Графік продажів</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={mockRevenue}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                    <XAxis dataKey="date" stroke="#6B7280" fontSize={12} />
                                    <YAxis stroke="#6B7280" fontSize={12} />
                                    <Tooltip
                                        formatter={(value) => formatCurrency(value)}
                                        contentStyle={{
                                            borderRadius: '8px',
                                            border: '1px solid #E5E7EB',
                                        }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="amount"
                                        stroke="#3B82F6"
                                        strokeWidth={2}
                                        dot={{ fill: '#3B82F6', strokeWidth: 2 }}
                                        activeDot={{ r: 6 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Замовлення за статусом</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={mockOrdersByStatus}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={50}
                                        outerRadius={80}
                                        paddingAngle={2}
                                        dataKey="value"
                                    >
                                        {mockOrdersByStatus.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="mt-4 flex flex-wrap justify-center gap-4">
                            {mockOrdersByStatus.map((status, index) => (
                                <div key={status.name} className="flex items-center gap-2">
                                    <div
                                        className="h-3 w-3 rounded-full"
                                        style={{ backgroundColor: status.color || COLORS[index % COLORS.length] }}
                                    />
                                    <span className="text-sm text-gray-600">{status.name}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Топ товарів</CardTitle>
                        <Link to="/products" className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
                            Всі товари <ArrowRight className="h-4 w-4" />
                        </Link>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={mockTopProducts} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                    <XAxis type="number" stroke="#6B7280" fontSize={12} />
                                    <YAxis dataKey="name" type="category" stroke="#6B7280" fontSize={12} width={80} />
                                    <Tooltip />
                                    <Bar dataKey="sales" fill="#3B82F6" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Остання активність</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {mockRecentActivity.map((activity) => (
                                <div key={activity.id} className="flex items-start gap-3">
                                    <div className={`mt-1 h-2 w-2 rounded-full ${
                                        activity.type === 'order' ? 'bg-blue-500' : 'bg-green-500'
                                    }`} />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-900">{activity.message}</p>
                                        <p className="text-xs text-gray-500">
                                            {formatDateTime(activity.time)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
