import { useQuery } from '@tanstack/react-query';
import api from '@/utils/api';

export function useDashboardStats(period = 'week') {
    return useQuery({
        queryKey: ['dashboard', 'stats', period],
        queryFn: async () => {
            const response = await api.get('/dashboard/stats', { params: { period } });
            return response.data.data;
        },
        refetchInterval: 1000 * 60 * 5,
    });
}

export function useDashboardOrders() {
    return useQuery({
        queryKey: ['dashboard', 'orders'],
        queryFn: async () => {
            const response = await api.get('/dashboard/orders');
            return response.data.data;
        },
    });
}

export function useDashboardRevenue(period = 'month') {
    return useQuery({
        queryKey: ['dashboard', 'revenue', period],
        queryFn: async () => {
            const response = await api.get('/dashboard/revenue', { params: { period } });
            return response.data.data;
        },
    });
}

export function useDashboardTopProducts(limit = 5) {
    return useQuery({
        queryKey: ['dashboard', 'top-products', limit],
        queryFn: async () => {
            const response = await api.get('/dashboard/top-products', { params: { limit } });
            return response.data.data;
        },
    });
}

export function useDashboardOrdersByStatus() {
    return useQuery({
        queryKey: ['dashboard', 'orders-by-status'],
        queryFn: async () => {
            const response = await api.get('/dashboard/orders-by-status');
            return response.data.data;
        },
    });
}

export function useDashboardRecentActivity(limit = 10) {
    return useQuery({
        queryKey: ['dashboard', 'recent-activity', limit],
        queryFn: async () => {
            const response = await api.get('/dashboard/recent-activity', { params: { limit } });
            return response.data.data;
        },
        refetchInterval: 1000 * 60,
    });
}
