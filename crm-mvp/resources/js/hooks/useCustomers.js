import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';

export function useCustomers(params = {}) {
    return useQuery({
        queryKey: ['customers', params],
        queryFn: async () => {
            const response = await api.get('/customers', { params });
            return response.data;
        },
    });
}

export function useCustomer(id) {
    return useQuery({
        queryKey: ['customers', id],
        queryFn: async () => {
            const response = await api.get(`/customers/${id}`);
            return response.data.data;
        },
        enabled: !!id,
    });
}

export function useCustomerTimeline(id) {
    return useQuery({
        queryKey: ['customers', id, 'timeline'],
        queryFn: async () => {
            const response = await api.get(`/customers/${id}/timeline`);
            return response.data.data;
        },
        enabled: !!id,
    });
}

export function useCreateCustomer() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data) => {
            const response = await api.post('/customers', data);
            return response.data.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['customers'] });
        },
    });
}

export function useUpdateCustomer() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await api.put(`/customers/${id}`, data);
            return response.data.data;
        },
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['customers'] });
            queryClient.invalidateQueries({ queryKey: ['customers', id] });
        },
    });
}

export function useDeleteCustomer() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            await api.delete(`/customers/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['customers'] });
        },
    });
}

export function useCustomerNotes(customerId) {
    return useQuery({
        queryKey: ['customers', customerId, 'notes'],
        queryFn: async () => {
            const response = await api.get(`/customers/${customerId}/notes`);
            return response.data.data;
        },
        enabled: !!customerId,
    });
}

export function useAddCustomerNote() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ customerId, content }) => {
            const response = await api.post(`/customers/${customerId}/notes`, { content });
            return response.data.data;
        },
        onSuccess: (_, { customerId }) => {
            queryClient.invalidateQueries({ queryKey: ['customers', customerId, 'notes'] });
            queryClient.invalidateQueries({ queryKey: ['customers', customerId, 'timeline'] });
        },
    });
}

export function useCustomerTags(customerId) {
    return useQuery({
        queryKey: ['customers', customerId, 'tags'],
        queryFn: async () => {
            const response = await api.get(`/customers/${customerId}/tags`);
            return response.data.data;
        },
        enabled: !!customerId,
    });
}
