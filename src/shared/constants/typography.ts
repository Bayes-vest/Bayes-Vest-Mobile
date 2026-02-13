// Typography - Plus Jakarta Sans + Urbanist
// Jakarta Sans: Headings, labels, buttons (geometric, modern)
// Urbanist: Body text, descriptions (friendly, readable)

export const FontFamily = {
    // Plus Jakarta Sans - Headings & UI elements
    heading: 'PlusJakartaSans_700Bold',
    headingSemiBold: 'PlusJakartaSans_600SemiBold',
    headingMedium: 'PlusJakartaSans_500Medium',
    headingExtraBold: 'PlusJakartaSans_800ExtraBold',

    // Urbanist - Body text & descriptions
    body: 'Urbanist_400Regular',
    bodyMedium: 'Urbanist_500Medium',
    bodySemiBold: 'Urbanist_600SemiBold',
    bodyBold: 'Urbanist_700Bold',

    // Aliases for convenience
    regular: 'Urbanist_400Regular',
    medium: 'Urbanist_500Medium',
    semiBold: 'PlusJakartaSans_600SemiBold',
    bold: 'PlusJakartaSans_700Bold',
    extraBold: 'PlusJakartaSans_800ExtraBold',

    // System fallbacks
    system: 'System',
} as const;

// ============ Landing Typography (Jakarta Sans heavy) ============
export const LandingTypography = {
    headlineLarge: {
        fontFamily: FontFamily.headingExtraBold,
        fontSize: 40,
        lineHeight: 52,
        letterSpacing: -0.5,
    },
    headlineMedium: {
        fontFamily: FontFamily.heading,
        fontSize: 28,
        lineHeight: 36,
        letterSpacing: -0.3,
    },
    headlineSmall: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 20,
        lineHeight: 28,
        letterSpacing: 0,
    },
    body: {
        fontFamily: FontFamily.body,
        fontSize: 16,
        lineHeight: 24,
        letterSpacing: 0.1,
    },
    bodySmall: {
        fontFamily: FontFamily.body,
        fontSize: 14,
        lineHeight: 20,
        letterSpacing: 0.1,
    },
} as const;

// ============ App Typography (Mixed) ============
export const AppTypography = {
    // Jakarta Sans for headings
    headlineLarge: {
        fontFamily: FontFamily.heading,
        fontSize: 28,
        lineHeight: 36,
        letterSpacing: -0.3,
    },
    headlineMedium: {
        fontFamily: FontFamily.heading,
        fontSize: 24,
        lineHeight: 32,
        letterSpacing: -0.2,
    },
    headlineSmall: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 20,
        lineHeight: 28,
        letterSpacing: 0,
    },
    // Jakarta Sans for titles/labels
    titleLarge: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 18,
        lineHeight: 24,
        letterSpacing: 0,
    },
    titleMedium: {
        fontFamily: FontFamily.headingMedium,
        fontSize: 16,
        lineHeight: 22,
        letterSpacing: 0.1,
    },
    labelLarge: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 14,
        lineHeight: 20,
        letterSpacing: 0.1,
    },
    labelMedium: {
        fontFamily: FontFamily.headingMedium,
        fontSize: 12,
        lineHeight: 16,
        letterSpacing: 0.3,
    },
    // Urbanist for body text
    bodyLarge: {
        fontFamily: FontFamily.body,
        fontSize: 16,
        lineHeight: 24,
        letterSpacing: 0.15,
    },
    bodyMedium: {
        fontFamily: FontFamily.body,
        fontSize: 14,
        lineHeight: 20,
        letterSpacing: 0.15,
    },
    bodySmall: {
        fontFamily: FontFamily.body,
        fontSize: 12,
        lineHeight: 16,
        letterSpacing: 0.2,
    },
} as const;

// Legacy FontSize
export const FontSize = {
    xs: 10,
    sm: 12,
    md: 14,
    base: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    display: 40,
} as const;
