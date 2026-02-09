import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';

export function useThemes() {
    return useQuery({
        queryKey: ['themes'],
        queryFn: async () => {
            const response = await api.get('/themes');
            return response.data.data;
        },
        staleTime: 1000 * 60 * 5,
    });
}

export function useTheme(id) {
    return useQuery({
        queryKey: ['themes', id],
        queryFn: async () => {
            const response = await api.get(`/themes/${id}`);
            return response.data.data;
        },
        enabled: !!id,
        staleTime: 1000 * 60 * 5,
    });
}

export function useActivateTheme() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            const response = await api.post(`/themes/${id}/activate`);
            return response.data.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['themes'] });
        },
    });
}

export function useThemeConfig(id) {
    return useQuery({
        queryKey: ['themes', id, 'config'],
        queryFn: async () => {
            const response = await api.get(`/themes/${id}/config`);
            return response.data.data;
        },
        enabled: !!id,
        staleTime: 1000 * 60 * 5,
    });
}

export function useUpdateThemeConfig() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, settings }) => {
            const response = await api.put(`/themes/${id}/config`, { settings });
            return response.data.data;
        },
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['themes'] });
            queryClient.invalidateQueries({ queryKey: ['themes', id] });
            queryClient.invalidateQueries({ queryKey: ['themes', id, 'config'] });
        },
    });
}
