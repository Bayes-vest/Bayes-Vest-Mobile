// Alerts API services
import { apiClient, ENDPOINTS } from '../../../shared/services';
import { ApiResponse, Alert } from '../../../shared/types';

export const alertService = {
    getAll: (unreadOnly = false) =>
        apiClient.get<ApiResponse<Alert[]>>(`${ENDPOINTS.ALERTS}?unreadOnly=${unreadOnly}`),

    getUnreadCount: () =>
        apiClient.get<ApiResponse<{ count: number }>>(`${ENDPOINTS.ALERTS}/unread-count`),

    markAsRead: (id: string) =>
        apiClient.put<ApiResponse<Alert>>(`${ENDPOINTS.ALERTS}/${id}/read`),

    markAllAsRead: () =>
        apiClient.put<ApiResponse>(`${ENDPOINTS.ALERTS}/mark-all-read`),
};
