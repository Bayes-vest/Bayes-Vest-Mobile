// Typography - Based on Upper design system
// Using Plus Jakarta Sans from Google Fonts

// Font families
export const FontFamily = {
    // Plus Jakarta Sans - Primary font
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semiBold: 'PlusJakartaSans_600SemiBold',
    bold: 'PlusJakartaSans_700Bold',
    extraBold: 'PlusJakartaSans_800ExtraBold',

    // System fallbacks (used if Google Fonts fail to load)
    systemRegular: 'System',
    systemBold: 'System',
} as const;

// ============ Mobile Landing Typography ============
export const LandingTypography = {
    headlineLarge: {
        fontFamily: FontFamily.bold,
        fontSize: 48,
        lineHeight: 64,
        letterSpacing: 0.25,
    },
    headlineMedium: {
        fontFamily: FontFamily.bold,
        fontSize: 32,
        lineHeight: 40,
        letterSpacing: 0.25,
    },
    headlineSmall: {
        fontFamily: FontFamily.semiBold,
        fontSize: 20,
        lineHeight: 28,
        letterSpacing: 0.25,
    },
    titleLarge: {
        fontFamily: FontFamily.semiBold,
        fontSize: 32,
        lineHeight: 40,
        letterSpacing: 0,
    },
    titleMedium: {
        fontFamily: FontFamily.medium,
        fontSize: 20,
        lineHeight: 28,
        letterSpacing: 0.25,
    },
    titleSmall: {
        fontFamily: FontFamily.medium,
        fontSize: 16,
        lineHeight: 24,
        letterSpacing: 0.01,
    },
    titleUppercase: {
        fontFamily: FontFamily.medium,
        fontSize: 14,
        lineHeight: 24,
        letterSpacing: 0.5,
        textTransform: 'uppercase' as const,
    },
    body: {
        fontFamily: FontFamily.regular,
        fontSize: 16,
        lineHeight: 24,
        letterSpacing: 0.01,
    },
} as const;

// ============ App Typography ============
export const AppTypography = {
    headlineLarge: {
        fontFamily: FontFamily.bold,
        fontSize: 32,
        lineHeight: 40,
        letterSpacing: 0,
    },
    headlineMedium: {
        fontFamily: FontFamily.bold,
        fontSize: 28,
        lineHeight: 36,
        letterSpacing: 0,
    },
    headlineSmall: {
        fontFamily: FontFamily.semiBold,
        fontSize: 24,
        lineHeight: 32,
        letterSpacing: 0,
    },
    titleLarge: {
        fontFamily: FontFamily.medium,
        fontSize: 20,
        lineHeight: 24,
        letterSpacing: 0,
    },
    titleMedium: {
        fontFamily: FontFamily.medium,
        fontSize: 16,
        lineHeight: 20,
        letterSpacing: 0.15,
    },
    titleSmall: {
        fontFamily: FontFamily.medium,
        fontSize: 14,
        lineHeight: 20,
        letterSpacing: 0.1,
    },
    labelLarge: {
        fontFamily: FontFamily.medium,
        fontSize: 14,
        lineHeight: 20,
        letterSpacing: 0.1,
    },
    labelMedium: {
        fontFamily: FontFamily.medium,
        fontSize: 12,
        lineHeight: 16,
        letterSpacing: 0.5,
    },
    labelSmall: {
        fontFamily: FontFamily.medium,
        fontSize: 11,
        lineHeight: 16,
        letterSpacing: 0.5,
    },
    bodyLarge: {
        fontFamily: FontFamily.regular,
        fontSize: 16,
        lineHeight: 24,
        letterSpacing: 0.5,
    },
    bodyMedium: {
        fontFamily: FontFamily.regular,
        fontSize: 14,
        lineHeight: 20,
        letterSpacing: 0.25,
    },
    bodySmall: {
        fontFamily: FontFamily.regular,
        fontSize: 12,
        lineHeight: 16,
        letterSpacing: 0.4,
    },
} as const;

// Legacy FontSize for backward compatibility
export const FontSize = {
    xs: 10,
    sm: 12,
    md: 14,
    base: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    display: 48,
} as const;

// Font weight mapping (for use with fontWeight style prop as fallback)
export const FontWeight = {
    regular: '400' as const,
    medium: '500' as const,
    semiBold: '600' as const,
    bold: '700' as const,
    extraBold: '800' as const,
} as const;
