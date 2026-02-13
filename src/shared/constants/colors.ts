// Design System Colors - Warm Light Theme

export const Colors = {
    // ============ Primary Brand ============
    primary: '#5B4DFF',           // Electric Indigo - main CTA
    primaryLight: '#7B70FF',      // Lighter variant for hover/pressed
    primaryDark: '#4338CA',       // Darker variant
    primarySoft: '#EEF0FF',       // Very soft tint for backgrounds

    // ============ Semantic ============
    success: '#10B981',           // Emerald - positive returns
    successSoft: '#ECFDF5',       // Light green background
    error: '#EF4444',             // Red - losses, errors
    errorSoft: '#FEF2F2',         // Light red background
    warning: '#F59E0B',           // Amber - hold signals, caution
    warningSoft: '#FFFBEB',       // Light amber background
    info: '#3B82F6',              // Blue - informational

    // ============ Background ============
    background: '#FAFAF9',        // Warm off-white
    surface: '#FFFFFF',           // Pure white cards
    surfaceSecondary: '#F5F3F0',  // Warm grey for secondary surfaces
    elevated: '#FFFFFF',          // Elevated cards (with shadow)

    // ============ Text ============
    textPrimary: '#1C1917',       // Near black - headings, values
    textBody: '#292524',          // Dark warm grey - body text
    textSecondary: '#78716C',     // Warm grey - subtitles, captions
    textMuted: '#A8A29E',         // Light warm grey - placeholders
    textOnPrimary: '#FFFFFF',     // White text on primary buttons

    // ============ Border & Divider ============
    border: '#E7E5E4',            // Warm light border
    divider: '#F5F3F0',           // Subtle divider
    borderFocus: '#5B4DFF',       // Focus state border (primary)

    // ============ Neutral Warm Scale ============
    warm50: '#FAFAF9',
    warm100: '#F5F5F4',
    warm200: '#E7E5E4',
    warm300: '#D6D3D1',
    warm400: '#A8A29E',
    warm500: '#78716C',
    warm600: '#57534E',
    warm700: '#44403C',
    warm800: '#292524',
    warm900: '#1C1917',

    // ============ Utility ============
    white: '#FFFFFF',
    black: '#1C1917',
    overlay: 'rgba(28, 25, 23, 0.4)',
    transparent: 'transparent',
    shadow: '#1C1917',            // Shadow color (low opacity)
} as const;

// Semantic aliases
export const SemanticColors = {
    screenBackground: Colors.background,
    cardBackground: Colors.surface,
    buttonPrimary: Colors.primary,
    buttonPrimaryPressed: Colors.primaryDark,
    successText: Colors.success,
    errorText: Colors.error,
    warningText: Colors.warning,
    headingText: Colors.textPrimary,
    bodyText: Colors.textBody,
    captionText: Colors.textSecondary,
    placeholderText: Colors.textMuted,
    inputBorder: Colors.border,
    cardBorder: Colors.border,
} as const;
