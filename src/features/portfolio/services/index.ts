// Portfolio API services
import { apiClient, ENDPOINTS } from '../../../shared/services';
import { ApiResponse, Portfolio, Holding, Trade } from '../../../shared/types';

const BASE = ENDPOINTS.PORTFOLIOS;

export const portfolioService = {
    // Portfolios
    getAll: () =>
        apiClient.get<ApiResponse<Portfolio[]>>(BASE),

    getById: (id: string) =>
        apiClient.get<ApiResponse<{ portfolio: Portfolio; holdings: Holding[]; summary: any }>>(`${BASE}/${id}`),

    create: (data: { name: string; description?: string; currency?: string }) =>
        apiClient.post<ApiResponse<Portfolio>>(BASE, data),

    update: (id: string, data: Partial<Portfolio>) =>
        apiClient.put<ApiResponse<Portfolio>>(`${BASE}/${id}`, data),

    delete: (id: string) =>
        apiClient.delete<ApiResponse>(`${BASE}/${id}`),

    // Holdings
    getHoldings: (portfolioId: string) =>
        apiClient.get<ApiResponse<Holding[]>>(`${BASE}/${portfolioId}/holdings`),

    addHolding: (portfolioId: string, data: { symbol: string; shares: number; avgCostBasis: number }) =>
        apiClient.post<ApiResponse<Holding>>(`${BASE}/${portfolioId}/holdings`, data),

    updateHolding: (portfolioId: string, symbol: string, data: Partial<Holding>) =>
        apiClient.put<ApiResponse<Holding>>(`${BASE}/${portfolioId}/holdings/${symbol}`, data),

    removeHolding: (portfolioId: string, symbol: string) =>
        apiClient.delete<ApiResponse>(`${BASE}/${portfolioId}/holdings/${symbol}`),

    // Trades
    getTrades: (portfolioId: string) =>
        apiClient.get<ApiResponse<Trade[]>>(`${BASE}/${portfolioId}/trades`),

    logTrade: (portfolioId: string, data: { symbol: string; action: 'bought' | 'sold'; shares: number; pricePerShare: number }) =>
        apiClient.post<ApiResponse<{ trade: Trade; updatedHolding: Holding }>>(`${BASE}/${portfolioId}/trades`, data),

    // Analysis
    getAnalysis: (portfolioId: string) =>
        apiClient.get<ApiResponse<any>>(`${BASE}/${portfolioId}/analysis`),

    getHealthScore: (portfolioId: string) =>
        apiClient.get<ApiResponse<{ score: number; rating: string }>>(`${BASE}/${portfolioId}/health-score`),

    getRebalance: (portfolioId: string) =>
        apiClient.get<ApiResponse<any>>(`${BASE}/${portfolioId}/rebalance`),
};
