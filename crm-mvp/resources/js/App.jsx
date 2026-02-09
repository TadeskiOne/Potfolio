import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import Layout from '@/components/layout/Layout';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import CustomersPage from '@/pages/CustomersPage';
import CustomerDetailPage from '@/pages/CustomerDetailPage';
import OrdersPage from '@/pages/OrdersPage';
import OrderDetailPage from '@/pages/OrderDetailPage';
import ProductsPage from '@/pages/ProductsPage';
import UsersPage from '@/pages/UsersPage';
import SettingsPage from '@/pages/SettingsPage';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

// CMS Pages
import PagesListPage from '@/pages/cms/PagesListPage';
import PageEditorPage from '@/pages/cms/PageEditorPage';
import MediaLibraryPage from '@/pages/cms/MediaLibraryPage';
import MenusPage from '@/pages/cms/MenusPage';
import ThemeSettingsPage from '@/pages/cms/ThemeSettingsPage';
import SiteSettingsPage from '@/pages/cms/SiteSettingsPage';

function PrivateRoute({ children }) {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default function App() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
                path="/*"
                element={
                    <PrivateRoute>
                        <Layout>
                            <Routes>
                                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                                <Route path="/dashboard" element={<DashboardPage />} />
                                <Route path="/customers" element={<CustomersPage />} />
                                <Route path="/customers/:id" element={<CustomerDetailPage />} />
                                <Route path="/orders" element={<OrdersPage />} />
                                <Route path="/orders/:id" element={<OrderDetailPage />} />
                                <Route path="/products" element={<ProductsPage />} />
                                <Route path="/users" element={<UsersPage />} />
                                <Route path="/settings" element={<SettingsPage />} />

                                {/* CMS Routes */}
                                <Route path="/cms/pages" element={<PagesListPage />} />
                                <Route path="/cms/pages/create" element={<PageEditorPage />} />
                                <Route path="/cms/pages/:id/edit" element={<PageEditorPage />} />
                                <Route path="/cms/media" element={<MediaLibraryPage />} />
                                <Route path="/cms/menus" element={<MenusPage />} />
                                <Route path="/cms/themes" element={<ThemeSettingsPage />} />
                                <Route path="/cms/site-settings" element={<SiteSettingsPage />} />
                            </Routes>
                        </Layout>
                    </PrivateRoute>
                }
            />
        </Routes>
    );
}
