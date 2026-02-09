import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';

export function useMediaList(params = {}) {
    return useQuery({
        queryKey: ['media', params],
        queryFn: async () => {
            const response = await api.get('/media', { params });
            return response.data;
        },
    });
}

export function useMediaItem(id) {
    return useQuery({
        queryKey: ['media', id],
        queryFn: async () => {
            const response = await api.get(`/media/${id}`);
            return response.data.data;
        },
        enabled: !!id,
    });
}

export function useUploadMedia() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (files) => {
            const formData = new FormData();
            if (Array.isArray(files)) {
                files.forEach((file) => {
                    formData.append('files[]', file);
                });
            } else {
                formData.append('files[]', files);
            }
            const response = await api.post('/media', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['media'] });
        },
    });
}

export function useUpdateMedia() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await api.put(`/media/${id}`, data);
            return response.data.data;
        },
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['media'] });
            queryClient.invalidateQueries({ queryKey: ['media', id] });
        },
    });
}

export function useDeleteMedia() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            await api.delete(`/media/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['media'] });
        },
    });
}
