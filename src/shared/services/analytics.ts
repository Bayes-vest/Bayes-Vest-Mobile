// ═══════════════════════════════════════════════════════════════
//  BayesVest Analytics Service
//  Centralized event logging for the mobile app.
//  All events are logged to the console/terminal with structured
//  formatting for easy debugging and monitoring.
// ═══════════════════════════════════════════════════════════════

type EventCategory =
    | 'NAVIGATION'
    | 'AUTH'
    | 'PORTFOLIO'
    | 'PREDICTION'
    | 'WATCHLIST'
    | 'ALERT'
    | 'SETTINGS'
    | 'API'
    | 'ERROR'
    | 'USER_ACTION'
    | 'LIFECYCLE';

interface AnalyticsEvent {
    category: EventCategory;
    action: string;
    label?: string;
    metadata?: Record<string, any>;
    timestamp: string;
}

// In-memory event buffer for session history
const eventBuffer: AnalyticsEvent[] = [];
const MAX_BUFFER_SIZE = 200;

// Color/icon mapping for categories (for structured terminal output)
const CATEGORY_ICONS: Record<EventCategory, string> = {
    NAVIGATION: '🧭',
    AUTH: '🔐',
    PORTFOLIO: '💼',
    PREDICTION: '🧠',
    WATCHLIST: '👀',
    ALERT: '🔔',
    SETTINGS: '⚙️',
    API: '🌐',
    ERROR: '❌',
    USER_ACTION: '👆',
    LIFECYCLE: '♻️',
};

function formatTimestamp(): string {
    const now = new Date();
    return now.toISOString().replace('T', ' ').substring(0, 23);
}

function formatMeta(metadata?: Record<string, any>): string {
    if (!metadata || Object.keys(metadata).length === 0) return '';
    const parts = Object.entries(metadata)
        .map(([k, v]) => `${k}=${typeof v === 'object' ? JSON.stringify(v) : v}`)
        .join(', ');
    return ` | ${parts}`;
}

/**
 * Log an analytics event to the terminal.
 */
function logEvent(
    category: EventCategory,
    action: string,
    label?: string,
    metadata?: Record<string, any>
): void {
    const timestamp = formatTimestamp();
    const icon = CATEGORY_ICONS[category] || '📌';
    const labelStr = label ? ` → ${label}` : '';
    const metaStr = formatMeta(metadata);

    const event: AnalyticsEvent = { category, action, label, metadata, timestamp };

    // Buffer management
    eventBuffer.push(event);
    if (eventBuffer.length > MAX_BUFFER_SIZE) {
        eventBuffer.shift();
    }

    // Structured terminal output
    console.log(
        `[${timestamp}] ${icon} [${category}] ${action}${labelStr}${metaStr}`
    );
}

// ─── Public API ───────────────────────────────────────────────

export const analytics = {
    // ── Navigation ──
    screenView(screenName: string, params?: Record<string, any>) {
        logEvent('NAVIGATION', 'screen_view', screenName, params);
    },

    navigate(from: string, to: string) {
        logEvent('NAVIGATION', 'navigate', `${from} → ${to}`);
    },

    // ── Auth Events ──
    signUpStarted() {
        logEvent('AUTH', 'sign_up_started');
    },

    signUpSubmitted(email: string) {
        logEvent('AUTH', 'sign_up_submitted', undefined, { email: email.replace(/(.{2})(.*)(@.*)/, '$1***$3') });
    },

    signUpSuccess(email: string) {
        logEvent('AUTH', 'sign_up_success', undefined, { email: email.replace(/(.{2})(.*)(@.*)/, '$1***$3') });
    },

    signUpFailed(error: string) {
        logEvent('AUTH', 'sign_up_failed', undefined, { error });
    },

    loginStarted() {
        logEvent('AUTH', 'login_started');
    },

    loginSubmitted(email: string) {
        logEvent('AUTH', 'login_submitted', undefined, { email: email.replace(/(.{2})(.*)(@.*)/, '$1***$3') });
    },

    loginSuccess(email: string) {
        logEvent('AUTH', 'login_success', undefined, { email: email.replace(/(.{2})(.*)(@.*)/, '$1***$3') });
    },

    loginFailed(error: string) {
        logEvent('AUTH', 'login_failed', undefined, { error });
    },

    emailVerificationSent(email: string) {
        logEvent('AUTH', 'email_verification_sent', undefined, { email: email.replace(/(.{2})(.*)(@.*)/, '$1***$3') });
    },

    emailVerified(email: string) {
        logEvent('AUTH', 'email_verified', undefined, { email: email.replace(/(.{2})(.*)(@.*)/, '$1***$3') });
    },

    emailVerificationFailed(error: string) {
        logEvent('AUTH', 'email_verification_failed', undefined, { error });
    },

    otpResent(email: string) {
        logEvent('AUTH', 'otp_resent', undefined, { email: email.replace(/(.{2})(.*)(@.*)/, '$1***$3') });
    },

    forgotPasswordRequested(email: string) {
        logEvent('AUTH', 'forgot_password_requested', undefined, { email: email.replace(/(.{2})(.*)(@.*)/, '$1***$3') });
    },

    forgotPasswordFailed(error: string) {
        logEvent('AUTH', 'forgot_password_failed', undefined, { error });
    },

    passwordResetSuccess() {
        logEvent('AUTH', 'password_reset_success');
    },

    passwordResetFailed(error: string) {
        logEvent('AUTH', 'password_reset_failed', undefined, { error });
    },

    logoutCompleted() {
        logEvent('AUTH', 'logout_completed');
    },

    sessionRestored(username: string) {
        logEvent('AUTH', 'session_restored', undefined, { username });
    },

    sessionExpired() {
        logEvent('AUTH', 'session_expired');
    },

    // ── Onboarding ──
    onboardingStarted() {
        logEvent('LIFECYCLE', 'onboarding_started');
    },

    onboardingSlideViewed(slideIndex: number, totalSlides: number) {
        logEvent('LIFECYCLE', 'onboarding_slide_viewed', `${slideIndex + 1}/${totalSlides}`);
    },

    onboardingSkipped(atSlide: number) {
        logEvent('LIFECYCLE', 'onboarding_skipped', undefined, { atSlide });
    },

    onboardingCompleted() {
        logEvent('LIFECYCLE', 'onboarding_completed');
    },

    // ── App Lifecycle ──
    appStarted() {
        logEvent('LIFECYCLE', 'app_started', undefined, { timestamp: new Date().toISOString() });
    },

    splashScreenFinished() {
        logEvent('LIFECYCLE', 'splash_screen_finished');
    },

    fontsLoaded() {
        logEvent('LIFECYCLE', 'fonts_loaded');
    },

    // ── User Actions ──
    buttonTapped(buttonName: string, screen: string) {
        logEvent('USER_ACTION', 'button_tapped', buttonName, { screen });
    },

    // ── API Events ──
    apiRequestStarted(endpoint: string, method: string) {
        logEvent('API', 'request_started', endpoint, { method });
    },

    apiRequestSuccess(endpoint: string, method: string, durationMs?: number) {
        logEvent('API', 'request_success', endpoint, { method, durationMs });
    },

    apiRequestFailed(endpoint: string, method: string, error: string, statusCode?: number) {
        logEvent('API', 'request_failed', endpoint, { method, error, statusCode });
    },

    // ── Errors ──
    errorOccurred(context: string, error: string, metadata?: Record<string, any>) {
        logEvent('ERROR', 'error_occurred', context, { error, ...metadata });
    },

    // ── Portfolio (for future use) ──
    portfolioViewed(portfolioId?: string) {
        logEvent('PORTFOLIO', 'portfolio_viewed', portfolioId);
    },

    holdingAdded(symbol: string) {
        logEvent('PORTFOLIO', 'holding_added', symbol);
    },

    tradeLogged(symbol: string, type: 'buy' | 'sell') {
        logEvent('PORTFOLIO', 'trade_logged', symbol, { type });
    },

    // ── Predictions (for future use) ──
    predictionRequested(symbol: string) {
        logEvent('PREDICTION', 'prediction_requested', symbol);
    },

    predictionViewed(symbol: string) {
        logEvent('PREDICTION', 'prediction_viewed', symbol);
    },

    // ── Watchlist (for future use) ──
    stockAddedToWatchlist(symbol: string) {
        logEvent('WATCHLIST', 'stock_added', symbol);
    },

    stockRemovedFromWatchlist(symbol: string) {
        logEvent('WATCHLIST', 'stock_removed', symbol);
    },

    // ── Utility ──

    /** Get all events buffered in the current session. */
    getSessionEvents(): ReadonlyArray<AnalyticsEvent> {
        return [...eventBuffer];
    },

    /** Print a session summary to the terminal. */
    printSessionSummary(): void {
        const counts: Record<string, number> = {};
        for (const e of eventBuffer) {
            counts[e.category] = (counts[e.category] || 0) + 1;
        }
        console.log('\n═══════════════════════════════════════════');
        console.log('📊 SESSION ANALYTICS SUMMARY');
        console.log('═══════════════════════════════════════════');
        console.log(`Total events: ${eventBuffer.length}`);
        for (const [cat, count] of Object.entries(counts)) {
            const icon = CATEGORY_ICONS[cat as EventCategory] || '📌';
            console.log(`  ${icon} ${cat}: ${count}`);
        }
        console.log('═══════════════════════════════════════════\n');
    },
};
