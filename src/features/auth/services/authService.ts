// Auth Service - connects screens to backend auth endpoints

import { apiClient } from '../../../shared/services/api.client';
import { storage } from '../../../shared/services/storage';
import { ENDPOINTS } from '../../../shared/services/api.config';

export interface RegisterData {
    username: string;
    email: string;
    password: string;
}

export interface LoginData {
    email: string;
    password: string;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    token?: string;
    user?: {
        id: string;
        username: string;
        email: string;
        isEmailVerified: boolean;
    };
}

export const authService = {
    /**
     * Register a new user
     * POST /api/auth/register { username, email, password }
     */
    async register(data: RegisterData): Promise<AuthResponse> {
        const response = await apiClient.post<AuthResponse>(ENDPOINTS.AUTH.REGISTER, {
            username: data.username,
            email: data.email,
            password: data.password,
        });
        return response;
    },

    /**
     * Login
     * POST /api/auth/login { email, password }
     * Returns { token, user }
     */
    async login(data: LoginData): Promise<AuthResponse> {
        const response = await apiClient.post<AuthResponse>(ENDPOINTS.AUTH.LOGIN, {
            email: data.email,
            password: data.password,
        });

        // Store token + user on success
        if (response.token) {
            await storage.setToken(response.token);
            if (response.user) {
                await storage.setUser(response.user);
            }
        }

        return response;
    },

    /**
     * Verify email with OTP
     * POST /api/auth/verify-email { email, otp }
     */
    async verifyEmail(email: string, otp: string): Promise<AuthResponse> {
        const response = await apiClient.post<AuthResponse>(ENDPOINTS.AUTH.VERIFY_EMAIL, {
            email,
            otp,
        });

        // Store token if returned after verification
        if (response.token) {
            await storage.setToken(response.token);
            if (response.user) {
                await storage.setUser(response.user);
            }
        }

        return response;
    },

    /**
     * Resend verification OTP
     * POST /api/auth/resend-otp { email }
     */
    async resendOTP(email: string): Promise<AuthResponse> {
        const response = await apiClient.post<AuthResponse>(ENDPOINTS.AUTH.RESEND_OTP, {
            email,
        });
        return response;
    },

    /**
     * Forgot password - sends OTP to email
     * POST /api/auth/forgot-password { email }
     */
    async forgotPassword(email: string): Promise<AuthResponse> {
        const response = await apiClient.post<AuthResponse>(ENDPOINTS.AUTH.FORGOT_PASSWORD, {
            email,
        });
        return response;
    },

    /**
     * Reset password with OTP
     * POST /api/auth/reset-password { email, otp, password }
     */
    async resetPassword(email: string, otp: string, newPassword: string): Promise<AuthResponse> {
        const response = await apiClient.post<AuthResponse>(ENDPOINTS.AUTH.RESET_PASSWORD, {
            email,
            otp,
            password: newPassword,
        });
        return response;
    },

    /**
     * Logout - clear stored auth data
     */
    async logout(): Promise<void> {
        await storage.clearAuth();
    },
};
