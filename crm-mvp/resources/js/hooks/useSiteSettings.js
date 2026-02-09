import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';

export function useSiteSettings(group = null) {
    return useQuery({
        queryKey: ['site-settings', group],
        queryFn: async () => {
            const params = group ? { group } : {};
            const response = await api.get('/site-settings', { params });
            return response.data.data;
        },
        staleTime: 1000 * 60 * 5,
    });
}

export function useSiteSetting(key) {
    return useQuery({
        queryKey: ['site-settings', 'key', key],
        queryFn: async () => {
            const response = await api.get(`/site-settings/${key}`);
            return response.data.data;
        },
        enabled: !!key,
        staleTime: 1000 * 60 * 5,
    });
}

export function useUpdateSiteSettings() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (settings) => {
            const response = await api.put('/site-settings', { settings });
            return response.data.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['site-settings'] });
        },
    });
}
