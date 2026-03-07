// Global TypeScript types

// API Response
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    count?: number;
}

// User
export interface User {
    _id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    isEmailVerified: boolean;
    riskProfile: 'conservative' | 'moderate' | 'aggressive';
    createdAt: string;
}

// Portfolio
export interface Portfolio {
    _id: string;
    userId: string;
    name: string;
    description?: string;
    currency: string;
    isDefault: boolean;
    healthScore?: number;
    lastAnalyzedAt?: string;
    holdingCount?: number;
    totalValue?: number;
    totalPL?: number;
    createdAt: string;
}

// Holding
export interface Holding {
    _id: string;
    portfolioId: string;
    symbol: string;
    shares: number;
    avgCostBasis: number;
    totalInvested: number;
    broker?: string;
    notes?: string;
    currentPrice?: number;
    currentValue?: number;
    pl?: number;
    plPercent?: number;
}

// Trade
export interface Trade {
    _id: string;
    portfolioId: string;
    symbol: string;
    action: 'bought' | 'sold';
    shares: number;
    pricePerShare: number;
    totalAmount: number;
    executedAt: string;
}

// Prediction
export interface Prediction {
    symbol: string;
    action: 'buy' | 'hold' | 'sell';
    confidence: number;
    reasoning?: string;
    predictedPrice?: number;
    currentPrice?: number;
}

export interface PredictionResponse {
    symbol: string;
    target_date: string;
    current_price: {
        current_price: number;
        open?: number;
        low?: number;
    };
    prediction: {
        predicted_price: number;
        upper_bound: number;
        lower_bound: number;
        confidence: number;
    };
    recommendation: {
        action: string;
        confidence?: number;
        beginner_explanation?: {
            title: string;
            emoji: string;
            simple_explanation: string;
            reasoning: string;
            what_it_means: string;
            next_steps: string;
            money_advice: string;
        };
    };
}

// Alert
export interface Alert {
    _id: string;
    type: string;
    title: string;
    message: string;
    read: boolean;
    createdAt: string;
    symbol?: string;
}

// Navigation
export type RootStackParamList = {
    Auth: undefined;
    Main: undefined;
    Login: undefined;
    Register: undefined;
    VerifyOTP: { email: string };
    Dashboard: undefined;
    PortfolioDetails: { portfolioId: string };
    AddHolding: { portfolioId: string };
    StockPrediction: { symbol: string };
    Alerts: undefined;
    Settings: undefined;
    PersonalInfo: undefined;
    PersonalityTest: undefined;
    Recommendations: undefined;
    Insights: undefined;
    Security: undefined;
    Preferences: undefined;
    Support: undefined;
};
