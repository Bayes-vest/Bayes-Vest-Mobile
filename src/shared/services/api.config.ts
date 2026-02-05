// API Configuration

export const API_CONFIG = {
    // Development - replace with your local IP (not localhost!)
    BASE_URL: 'http://192.168.1.100:3000/api',

    // Production
    // BASE_URL: 'https://api.bayesvest.com/api',

    TIMEOUT: 10000,
};

// Endpoint paths organized by feature
export const ENDPOINTS = {
    AUTH: {
        REGISTER: '/auth/register',
        LOGIN: '/auth/login',
        VERIFY_EMAIL: '/auth/verify-email',
        RESEND_OTP: '/auth/resend-otp',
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
