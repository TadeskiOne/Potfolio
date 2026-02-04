import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '@/contexts/AuthContext';
import Sidebar from './Sidebar';

export default {
    title: 'Layout/Sidebar',
    component: Sidebar,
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

const AuthProvider = ({ children, user = mockUser, permissions = [] }) => {
    const hasPermission = (permission) => {
        return user.permissions?.includes(permission) || user.roles?.some(r => r.name === 'admin');
    };
    const hasRole = (role) => user.roles?.some(r => r.name === role);

    return (
        <AuthContext.Provider value={{ user, hasPermission, hasRole, logout: () => {} }}>
            {children}
        </AuthContext.Provider>
    );
};

export const Open = {
    render: () => (
        <AuthProvider>
            <div className="flex h-screen">
                <Sidebar isOpen={true} onClose={() => {}} />
            </div>
        </AuthProvider>
    ),
};

export const Closed = {
    render: () => (
        <AuthProvider>
            <div className="flex h-screen">
                <Sidebar isOpen={false} onClose={() => {}} />
            </div>
        </AuthProvider>
    ),
};

export const AdminUser = {
    render: () => (
        <AuthProvider
            user={{
                name: 'Admin User',
                email: 'admin@example.com',
                roles: [{ name: 'admin' }],
                permissions: ['users.view', 'settings.view'],
            }}
        >
            <div className="flex h-screen">
                <Sidebar isOpen={true} onClose={() => {}} />
            </div>
        </AuthProvider>
    ),
};

export const ManagerUser = {
    render: () => (
        <AuthProvider
            user={{
                name: 'Manager User',
                email: 'manager@example.com',
                roles: [{ name: 'manager' }],
                permissions: ['users.view'],
            }}
        >
            <div className="flex h-screen">
                <Sidebar isOpen={true} onClose={() => {}} />
            </div>
        </AuthProvider>
    ),
};

export const SupportUser = {
    render: () => (
        <AuthProvider
            user={{
                name: 'Support User',
                email: 'support@example.com',
                roles: [{ name: 'support' }],
                permissions: [],
            }}
        >
            <div className="flex h-screen">
                <Sidebar isOpen={true} onClose={() => {}} />
            </div>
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
            <div className="flex h-screen relative">
                <Sidebar isOpen={true} onClose={() => {}} />
            </div>
        </AuthProvider>
    ),
};
