import { apiClient } from './api.client';
import { ENDPOINTS } from './api.config';
import { Prediction } from '../types';

export const predictionsService = {
    getPrediction: async (symbol: string) => {
        return apiClient.get<Prediction>(`${ENDPOINTS.PREDICTIONS.PREDICT}/${symbol}`);
    },

    getBatchPredictions: async (symbols: string[]) => {
        return apiClient.post<Record<string, any>>(ENDPOINTS.PREDICTIONS.BATCH, { symbols });
    }
};
