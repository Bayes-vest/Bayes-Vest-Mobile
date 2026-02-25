// API Client with axios

import axios, { AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import { API_CONFIG } from './api.config';
import { storage } from './storage';
import { analytics } from './analytics';

class ApiClient {
    private client: AxiosInstance;

    constructor() {
        this.client = axios.create({
            baseURL: API_CONFIG.BASE_URL,
            timeout: API_CONFIG.TIMEOUT,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        this.setupInterceptors();
    }

    private setupInterceptors() {
        // Request interceptor - add auth token + log
        this.client.interceptors.request.use(
            async (config: InternalAxiosRequestConfig) => {
                const token = await storage.getToken();
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
                // Record start time for duration tracking
                (config as any)._startTime = Date.now();
                analytics.apiRequestStarted(config.url || 'unknown', config.method?.toUpperCase() || 'GET');
                return config;
            },
            (error) => Promise.reject(error)
        );

        // Response interceptor - handle errors + log
        this.client.interceptors.response.use(
            (response) => {
                const duration = (response.config as any)._startTime
                    ? Date.now() - (response.config as any)._startTime
                    : undefined;
                analytics.apiRequestSuccess(
                    response.config.url || 'unknown',
                    response.config.method?.toUpperCase() || 'GET',
                    duration
                );
                return response;
            },
            async (error) => {
                const config = error.config || {};
                const duration = config._startTime ? Date.now() - config._startTime : undefined;
                analytics.apiRequestFailed(
                    config.url || 'unknown',
                    config.method?.toUpperCase() || 'GET',
                    error.message,
                    error.response?.status
                );
                if (error.response?.status === 401) {
                    analytics.sessionExpired();
                    await storage.clearAuth();
                }
                return Promise.reject(error);
            }
        );
    }

    async get<T>(url: string, config?: AxiosRequestConfig) {
        const response = await this.client.get<T>(url, config);
        return response.data;
    }

    async post<T>(url: string, data?: any, config?: AxiosRequestConfig) {
        const response = await this.client.post<T>(url, data, config);
        return response.data;
    }

    async put<T>(url: string, data?: any, config?: AxiosRequestConfig) {
        const response = await this.client.put<T>(url, data, config);
        return response.data;
    }

    async delete<T>(url: string, config?: AxiosRequestConfig) {
        const response = await this.client.delete<T>(url, config);
        return response.data;
    }
}

export const apiClient = new ApiClient();
