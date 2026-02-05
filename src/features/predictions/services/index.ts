// Predictions API services
import { apiClient, ENDPOINTS } from '../../../shared/services';
import { ApiResponse, Prediction } from '../../../shared/types';

export const predictionService = {
    getPrediction: (symbol: string, riskProfile: string = 'moderate') =>
        apiClient.post<ApiResponse<Prediction>>(ENDPOINTS.PREDICTIONS.PREDICT, { symbol, risk_profile: riskProfile }),

    getBatch: (symbols: string[], riskProfile: string = 'moderate') =>
        apiClient.post<ApiResponse<Prediction[]>>(ENDPOINTS.PREDICTIONS.BATCH, { symbols, risk_profile: riskProfile }),
};
