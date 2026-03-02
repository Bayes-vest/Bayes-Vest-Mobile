import { apiClient } from './api.client';
import { ENDPOINTS } from './api.config';

export const watchlistService = {
    getWatchlist: async () => {
        return apiClient.get<any>(ENDPOINTS.WATCHLIST);
    },

    addToWatchlist: async (symbol: string, notes?: string) => {
        return apiClient.post<any>(ENDPOINTS.WATCHLIST, { symbol, notes });
    },

    removeFromWatchlist: async (symbol: string) => {
        return apiClient.delete<any>(`${ENDPOINTS.WATCHLIST}/${symbol}`);
    }
};
