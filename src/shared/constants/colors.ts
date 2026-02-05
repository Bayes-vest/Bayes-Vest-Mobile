// Design System Colors - Based on Upper design system

export const Colors = {
    // ============ Base Colors ============
    primary: '#613DE4',           // Purple 5
    primaryHover: '#4E31B6',      // Purple 6 (hover/focused)
    primaryOutline: '#8164E9',    // Purple 4 (for outline states)
    primaryFocused: '#A08BEF',    // Purple 3 (focused for outline)

    attention: '#FACC15',         // Yellow 5
    warning: '#F59E0B',           // Orange 5
    error: '#EF4444',             // Red 5
    success: '#22C55E',           // Green 6
    info: '#3B82F6',              // Blue Shades 5

    // ============ Background ============
    background: '#1F1F21',        // Blue Shades 2 (dark bg)
    surface: '#2E2E30',           // Blue Shades 5 (surfaces)
    surfacePrimary: '#613DE4',    // Purple 5 (primary surfaces)

    // ============ Text ============
    onPrimary: '#FFFFFF',         // Text on primary (white on purple)
    textPrimary: '#111112',       // Black Shades 10 (primary body - for light backgrounds)
    textBody: '#ECECEE',          // Light text for dark backgrounds
    textSecondary: '#A1A1AA',     // Blue Shades 6 (secondary body)
    textMuted: '#67676D',         // Muted text

    // ============ Border & Divider ============
    border: '#4B4B4F',            // Blue Shades 6
    divider: '#3C3C40',           // Subtle divider

    // ============ Neutral Colors ============
    white: '#FFFFFF',
    black: '#111112',

    // Neutral Scale (0 to 10)
    neutral0: '#FFFFFF',
    neutral05: '#F6F6F7',
    neutral1: '#ECECEE',
    neutral15: '#E3E3E6',
    neutral2: '#D9D9DD',
    neutral3: '#C7C7CC',
    neutral4: '#B4B4BB',
    neutral5: '#A1A1AA',
    neutral6: '#67676D',
    neutral7: '#4B4B4F',
    neutral8: '#3C3C40',
    neutral85: '#2E2E30',
    neutral9: '#1F1F21',
    neutral95: '#111112',

    // ============ Purple Scale ============
    purple05: '#EFEDF7',
    purple1: '#DFD8FA',
    purple15: '#D0C5F7',
    purple2: '#A08BEF',
    purple3: '#8164E9',
    purple4: '#613DE4',
    purple5: '#4E31B6',
    purple6: '#3A2589',
    purple7: '#271858',
    purple8: '#1D1244',

    // ============ Utility ============
    overlay: 'rgba(0, 0, 0, 0.5)',
    transparent: 'transparent',
} as const;

// Semantic color aliases for easier usage
export const SemanticColors = {
    // Backgrounds
    screenBackground: Colors.background,
    cardBackground: Colors.surface,

    // Interactive
    buttonPrimary: Colors.primary,
    buttonPrimaryPressed: Colors.primaryHover,
    buttonSecondary: Colors.surface,

    // Status
    successText: Colors.success,
    errorText: Colors.error,
    warningText: Colors.warning,

    // Content
    headingText: Colors.textBody,
    bodyText: Colors.textBody,
    captionText: Colors.textSecondary,
    placeholderText: Colors.textMuted,

    // Borders
    inputBorder: Colors.border,
    cardBorder: Colors.divider,
} as const;
