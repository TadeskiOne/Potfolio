import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';

export function useProducts(params = {}) {
    return useQuery({
        queryKey: ['products', params],
        queryFn: async () => {
            const response = await api.get('/products', { params });
            return response.data;
        },
    });
}

export function useProduct(id) {
    return useQuery({
        queryKey: ['products', id],
        queryFn: async () => {
            const response = await api.get(`/products/${id}`);
            return response.data.data;
        },
        enabled: !!id,
    });
}

export function useProductCategories() {
    return useQuery({
        queryKey: ['product-categories'],
        queryFn: async () => {
            const response = await api.get('/products/categories');
            return response.data.data;
        },
        staleTime: 1000 * 60 * 5,
    });
}

export function useCreateProduct() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data) => {
            const response = await api.post('/products', data);
            return response.data.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
        },
    });
}

export function useUpdateProduct() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await api.put(`/products/${id}`, data);
            return response.data.data;
        },
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            queryClient.invalidateQueries({ queryKey: ['products', id] });
        },
    });
}

export function useDeleteProduct() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            await api.delete(`/products/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
        },
    });
}

export function useUpdateProductStock() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, quantity, operation }) => {
            const response = await api.patch(`/products/${id}/stock`, { quantity, operation });
            return response.data.data;
        },
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            queryClient.invalidateQueries({ queryKey: ['products', id] });
        },
    });
}
