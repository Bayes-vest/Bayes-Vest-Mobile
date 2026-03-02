import { apiClient } from './api.client';
import { ENDPOINTS } from './api.config';
import { Alert } from '../types';

export const alertsService = {
    getAlerts: async (unreadOnly: boolean = false) => {
        return apiClient.get<Alert[]>(`${ENDPOINTS.ALERTS}?unreadOnly=${unreadOnly}`);
    },

    getUnreadCount: async () => {
        return apiClient.get<{ count: number }>(`${ENDPOINTS.ALERTS}/unread-count`);
    },

    markAsRead: async (id: string) => {
        return apiClient.put<Alert>(`${ENDPOINTS.ALERTS}/${id}/read`);
    },

    markAllRead: async () => {
        return apiClient.put<any>(`${ENDPOINTS.ALERTS}/mark-all-read`);
    }
};
