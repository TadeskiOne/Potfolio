import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '@/contexts/AuthContext';
import Layout from './Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

export default {
    title: 'Layout/Layout',
    component: Layout,
    tags: ['autodocs'],
    decorators: [
        (Story) => (
            <MemoryRouter>
                <Story />
            </MemoryRouter>
        ),
    ],
    parameters: {
        layout: 'fullscreen',
    },
};

const mockUser = {
    name: 'John Doe',
    email: 'john@example.com',
    roles: [{ name: 'admin' }],
    permissions: ['users.view', 'settings.view'],
};

const AuthProvider = ({ children }) => {
    const hasPermission = () => true;
    const hasRole = () => true;

    return (
        <AuthContext.Provider value={{ user: mockUser, hasPermission, hasRole, logout: () => {} }}>
            {children}
        </AuthContext.Provider>
    );
};

export const Default = {
    render: () => (
        <AuthProvider>
            <Layout>
                <div className="space-y-6">
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-sm font-medium text-gray-500">Total Revenue</div>
                                <div className="mt-2 text-2xl font-bold">$45,231</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-sm font-medium text-gray-500">Customers</div>
                                <div className="mt-2 text-2xl font-bold">2,350</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-sm font-medium text-gray-500">Orders</div>
                                <div className="mt-2 text-2xl font-bold">1,247</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-sm font-medium text-gray-500">Conversion</div>
                                <div className="mt-2 text-2xl font-bold">3.2%</div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </Layout>
        </AuthProvider>
    ),
};

export const WithTable = {
    render: () => (
        <AuthProvider>
            <Layout>
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
                    </div>
                    <Card>
                        <CardHeader>
                            <CardTitle>Customer List</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <div key={i} className="flex items-center justify-between border-b pb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-gray-200" />
                                            <div>
                                                <div className="font-medium">Customer {i}</div>
                                                <div className="text-sm text-gray-500">customer{i}@example.com</div>
                                            </div>
                                        </div>
                                        <div className="text-sm text-gray-500">${(i * 234).toFixed(2)}</div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </Layout>
        </AuthProvider>
    ),
};

export const WithForm = {
    render: () => (
        <AuthProvider>
            <Layout>
                <div className="max-w-2xl space-y-6">
                    <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                    <Card>
                        <CardHeader>
                            <CardTitle>General Settings</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Store Name</label>
                                    <input
                                        type="text"
                                        className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm"
                                        defaultValue="My E-commerce Store"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Email</label>
                                    <input
                                        type="email"
                                        className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm"
                                        defaultValue="store@example.com"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </Layout>
        </AuthProvider>
    ),
};

export const MobileView = {
    parameters: {
        viewport: {
            defaultViewport: 'mobile1',
        },
    },
    render: () => (
        <AuthProvider>
            <Layout>
                <div className="space-y-4">
                    <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
                    <div className="grid grid-cols-2 gap-2">
                        <Card>
                            <CardContent className="p-4">
                                <div className="text-xs text-gray-500">Revenue</div>
                                <div className="text-lg font-bold">$45K</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="text-xs text-gray-500">Orders</div>
                                <div className="text-lg font-bold">1,247</div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </Layout>
        </AuthProvider>
    ),
};
