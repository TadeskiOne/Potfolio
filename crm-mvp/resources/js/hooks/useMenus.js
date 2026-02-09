import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';

export function useMenus() {
    return useQuery({
        queryKey: ['menus'],
        queryFn: async () => {
            const response = await api.get('/menus');
            return response.data.data;
        },
    });
}

export function useMenu(id) {
    return useQuery({
        queryKey: ['menus', id],
        queryFn: async () => {
            const response = await api.get(`/menus/${id}`);
            return response.data.data;
        },
        enabled: !!id,
    });
}

export function useCreateMenu() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data) => {
            const response = await api.post('/menus', data);
            return response.data.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['menus'] });
        },
    });
}

export function useUpdateMenu() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await api.put(`/menus/${id}`, data);
            return response.data.data;
        },
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['menus'] });
            queryClient.invalidateQueries({ queryKey: ['menus', id] });
        },
    });
}

export function useDeleteMenu() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            await api.delete(`/menus/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['menus'] });
        },
    });
}

export function useMenuItems(menuId) {
    return useQuery({
        queryKey: ['menus', menuId, 'items'],
        queryFn: async () => {
            const response = await api.get(`/menus/${menuId}/items`);
            return response.data.data;
        },
        enabled: !!menuId,
    });
}

export function useCreateMenuItem() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ menuId, data }) => {
            const response = await api.post(`/menus/${menuId}/items`, data);
            return response.data.data;
        },
        onSuccess: (_, { menuId }) => {
            queryClient.invalidateQueries({ queryKey: ['menus', menuId, 'items'] });
            queryClient.invalidateQueries({ queryKey: ['menus', menuId] });
        },
    });
}

export function useUpdateMenuItem() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ menuId, itemId, data }) => {
            const response = await api.put(`/menus/${menuId}/items/${itemId}`, data);
            return response.data.data;
        },
        onSuccess: (_, { menuId }) => {
            queryClient.invalidateQueries({ queryKey: ['menus', menuId, 'items'] });
            queryClient.invalidateQueries({ queryKey: ['menus', menuId] });
        },
    });
}

export function useDeleteMenuItem() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ menuId, itemId }) => {
            await api.delete(`/menus/${menuId}/items/${itemId}`);
        },
        onSuccess: (_, { menuId }) => {
            queryClient.invalidateQueries({ queryKey: ['menus', menuId, 'items'] });
            queryClient.invalidateQueries({ queryKey: ['menus', menuId] });
        },
    });
}

export function useReorderMenuItems() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ menuId, items }) => {
            const response = await api.post(`/menus/${menuId}/items/reorder`, { items });
            return response.data;
        },
        onSuccess: (_, { menuId }) => {
            queryClient.invalidateQueries({ queryKey: ['menus', menuId, 'items'] });
            queryClient.invalidateQueries({ queryKey: ['menus', menuId] });
        },
    });
}
