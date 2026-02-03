import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';

export function useOrders(params = {}) {
    return useQuery({
        queryKey: ['orders', params],
        queryFn: async () => {
            const response = await api.get('/orders', { params });
            return response.data;
        },
    });
}

export function useOrder(id) {
    return useQuery({
        queryKey: ['orders', id],
        queryFn: async () => {
            const response = await api.get(`/orders/${id}`);
            return response.data.data;
        },
        enabled: !!id,
    });
}

export function useOrderStatuses() {
    return useQuery({
        queryKey: ['order-statuses'],
        queryFn: async () => {
            const response = await api.get('/orders/statuses');
            return response.data.data;
        },
        staleTime: Infinity,
    });
}

export function useOrderHistory(id) {
    return useQuery({
        queryKey: ['orders', id, 'history'],
        queryFn: async () => {
            const response = await api.get(`/orders/${id}/history`);
            return response.data.data;
        },
        enabled: !!id,
    });
}

export function useCreateOrder() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data) => {
            const response = await api.post('/orders', data);
            return response.data.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useUpdateOrder() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await api.put(`/orders/${id}`, data);
            return response.data.data;
        },
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            queryClient.invalidateQueries({ queryKey: ['orders', id] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useUpdateOrderStatus() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, status, comment }) => {
            const response = await api.patch(`/orders/${id}/status`, { status, comment });
            return response.data.data;
        },
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            queryClient.invalidateQueries({ queryKey: ['orders', id] });
            queryClient.invalidateQueries({ queryKey: ['orders', id, 'history'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useDeleteOrder() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            await api.delete(`/orders/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useBulkUpdateOrderStatus() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ ids, status }) => {
            const response = await api.patch('/orders/bulk/status', { ids, status });
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useAddOrderComment() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ orderId, content, isInternal }) => {
            const response = await api.post(`/orders/${orderId}/comments`, { content, is_internal: isInternal });
            return response.data.data;
        },
        onSuccess: (_, { orderId }) => {
            queryClient.invalidateQueries({ queryKey: ['orders', orderId] });
            queryClient.invalidateQueries({ queryKey: ['orders', orderId, 'history'] });
        },
    });
}
