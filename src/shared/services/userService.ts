import { apiClient } from './api.client';
import { ENDPOINTS } from './api.config';

export interface PersonalityData {
    riskProfile?: 'conservative' | 'moderate' | 'aggressive' | 'very_aggressive';
    investmentGoals?: string[];
    investmentHorizonDays?: number;
    ageRange?: string;
    salaryRange?: string;
    incomeSources?: string[];
    wealthBracket?: string;
    riskAbility?: string;
}

export const userService = {
    getProfile: async () => {
        return apiClient.get<any>(ENDPOINTS.USER.PROFILE);
    },

    updatePersonality: async (data: PersonalityData) => {
        return apiClient.put<any>('/users/personality', data);
    }
};
