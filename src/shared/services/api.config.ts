// API Configuration

export const API_CONFIG = {

    BASE_URL: 'http://172.20.10.6:3000/api',



    TIMEOUT: 10000,
};

// Endpoint paths organized by feature
export const ENDPOINTS = {
    AUTH: {
        REGISTER: '/auth/register',
        LOGIN: '/auth/login',
        VERIFY_EMAIL: '/auth/verify-email',
        RESEND_OTP: '/auth/resend-otp',
        FORGOT_PASSWORD: '/auth/forgot-password',
        RESET_PASSWORD: '/auth/reset-password',
        LOGOUT: '/auth/logout',
    },
    USER: {
        PROFILE: '/users/me',
        RISK_PROFILE: '/users/risk-profile',
    },
    PREDICTIONS: {
        PREDICT: '/predictions/predict',
        BATCH: '/predictions/batch',
    },
    WATCHLIST: '/watchlist',
    PORTFOLIOS: '/portfolios',
    ALERTS: '/alerts',
    STOCKS: {
        SEARCH: '/stocks/search',
    },
};
