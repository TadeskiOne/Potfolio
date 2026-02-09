import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';

export function usePages(params = {}) {
    return useQuery({
        queryKey: ['pages', params],
        queryFn: async () => {
            const response = await api.get('/pages', { params });
            return response.data;
        },
    });
}

export function usePage(id) {
    return useQuery({
        queryKey: ['pages', id],
        queryFn: async () => {
            const response = await api.get(`/pages/${id}`);
            return response.data.data;
        },
        enabled: !!id,
    });
}

export function useCreatePage() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data) => {
            const response = await api.post('/pages', data);
            return response.data.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pages'] });
        },
    });
}

export function useUpdatePage() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await api.put(`/pages/${id}`, data);
            return response.data.data;
        },
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['pages'] });
            queryClient.invalidateQueries({ queryKey: ['pages', id] });
        },
    });
}

export function useDeletePage() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            await api.delete(`/pages/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pages'] });
        },
    });
}

export function useRestorePage() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            const response = await api.post(`/pages/${id}/restore`);
            return response.data.data;
        },
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['pages'] });
            queryClient.invalidateQueries({ queryKey: ['pages', id] });
        },
    });
}

export function usePageRevisions(pageId) {
    return useQuery({
        queryKey: ['pages', pageId, 'revisions'],
        queryFn: async () => {
            const response = await api.get(`/pages/${pageId}/revisions`);
            return response.data.data;
        },
        enabled: !!pageId,
    });
}

export function useReorderPages() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (pages) => {
            const response = await api.post('/pages/reorder', { pages });
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pages'] });
        },
    });
}
