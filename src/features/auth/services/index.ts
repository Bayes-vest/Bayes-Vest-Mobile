// Auth API services
import { apiClient, ENDPOINTS } from '../../../shared/services';
import { ApiResponse, User } from '../../../shared/types';

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export const authService = {
    login: (data: LoginRequest) =>
        apiClient.post<ApiResponse<AuthResponse>>(ENDPOINTS.AUTH.LOGIN, data),

    register: (data: RegisterRequest) =>
        apiClient.post<ApiResponse<AuthResponse>>(ENDPOINTS.AUTH.REGISTER, data),

    verifyEmail: (email: string, otp: string) =>
        apiClient.post<ApiResponse<User>>(ENDPOINTS.AUTH.VERIFY_EMAIL, { email, otp }),

    resendOtp: (email: string) =>
        apiClient.post<ApiResponse>(ENDPOINTS.AUTH.RESEND_OTP, { email }),

    logout: () =>
        apiClient.post<ApiResponse>(ENDPOINTS.AUTH.LOGOUT),
};
