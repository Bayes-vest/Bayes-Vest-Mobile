import React, { useState, useRef, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    Animated,
    FlatList,
    NativeSyntheticEvent,
    NativeScrollEvent,
    SafeAreaView,
} from 'react-native';
import { Colors, FontFamily, FontSize, Spacing } from '../../../shared/constants';
import { analytics } from '../../../shared/services/analytics';

const { width } = Dimensions.get('window');

interface OnboardingSlide {
    id: string;
    illustration: string;
    badge?: string;
    title: string;
    description: string;
    highlights?: { icon: string; text: string }[];
}

const SLIDES: OnboardingSlide[] = [
    {
        id: '1',
        illustration: '👋',
        title: 'Welcome to\nBayesVest',
        description: 'The smartest way to track, analyze, and grow your investment portfolio — all in one place.',
    },
    {
        id: '2',
        illustration: '📊',
        badge: 'Portfolio',
        title: 'See all your\nmoney in one place',
        description: 'Connect holdings from any broker — Robinhood, Fidelity, Charles Schwab, or your 401(k). One dashboard for everything.',
        highlights: [
            { icon: '💼', text: 'Multiple portfolios' },
            { icon: '📈', text: 'Live prices' },
            { icon: '📁', text: 'CSV import' },
        ],
    },
    {
        id: '3',
        illustration: '🧠',
        badge: 'AI Engine',
        title: 'Predictions you\ncan actually trust',
        description: 'Our Bayesian AI doesn\'t just guess — it measures its own confidence and gets smarter with every data point.',
        highlights: [
            { icon: '🎯', text: 'Confidence scores' },
            { icon: '📉', text: 'Price targets' },
            { icon: '🔔', text: 'Instant alerts' },
        ],
    },
    {
        id: '4',
        illustration: '⚖️',
        badge: 'Smart Tools',
        title: 'Stay balanced,\nstay ahead',
        description: 'Get personalized rebalancing advice tailored to your risk appetite. We tell you what to adjust, and exactly why.',
        highlights: [
            { icon: '🛡️', text: 'Risk profiling' },
            { icon: '💡', text: 'Smart suggestions' },
            { icon: '❤️', text: 'Health scores' },
        ],
    },
    {
        id: '5',
        illustration: '🔒',
        badge: 'Security',
        title: 'Your data is\nsafe with us',
        description: 'Bank-level encryption protects your information. We never sell your data, and you\'re always in control.',
        highlights: [
            { icon: '🔐', text: 'End-to-end encrypted' },
            { icon: '🚫', text: 'No data selling' },
            { icon: '✅', text: 'You own your data' },
        ],
    },
    {
        id: '6',
        illustration: '🚀',
        title: 'Ready to invest\nsmarter?',
        description: 'Join thousands of investors who use BayesVest to make confident, data-driven decisions every day.',
    },
];

const TOTAL_SLIDES = SLIDES.length;

interface OnboardingScreenProps {
    onComplete: () => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef<FlatList>(null);
    const scrollX = useRef(new Animated.Value(0)).current;

    // Log onboarding started on mount
    React.useEffect(() => {
        analytics.onboardingStarted();
        analytics.screenView('OnboardingScreen');
    }, []);

    const isLastSlide = currentIndex === TOTAL_SLIDES - 1;

    const handleNext = useCallback(() => {
        if (isLastSlide) {
            onComplete();
        } else {
            flatListRef.current?.scrollToIndex({
                index: currentIndex + 1,
                animated: true,
            });
        }
    }, [currentIndex, isLastSlide, onComplete]);

    const handleSkip = useCallback(() => {
        analytics.onboardingSkipped(currentIndex);
        onComplete();
    }, [onComplete, currentIndex]);

    const onScroll = Animated.event(
        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
        { useNativeDriver: false }
    );

    const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const index = Math.round(e.nativeEvent.contentOffset.x / width);
        setCurrentIndex(index);
        analytics.onboardingSlideViewed(index, TOTAL_SLIDES);
    };

    // Progress fills across all slides
    const progressWidth = scrollX.interpolate({
        inputRange: [0, (TOTAL_SLIDES - 1) * width],
        outputRange: ['0%', '100%'],
        extrapolate: 'clamp',
    });

    const renderSlide = ({ item }: { item: OnboardingSlide }) => {
        const isWelcome = item.id === '1';
        const isFinal = item.id === String(TOTAL_SLIDES);

        return (
            <View style={styles.slideContainer}>
                {/* Illustration Area */}
                <View style={[styles.illustrationArea, isWelcome && styles.illustrationAreaWelcome]}>
                    <View style={[
                        styles.illustrationCard,
                        isWelcome && styles.illustrationCardWelcome,
                        isFinal && styles.illustrationCardFinal,
                    ]}>
                        <Text style={[
                            styles.illustrationEmoji,
                            isWelcome && styles.illustrationEmojiLarge,
                        ]}>
                            {item.illustration}
                        </Text>
                    </View>
                </View>

                {/* Text Content */}
                <View style={styles.textArea}>
                    {/* Badge */}
                    {item.badge && (
                        <View style={styles.badgeContainer}>
                            <Text style={styles.badgeText}>{item.badge}</Text>
                        </View>
                    )}

                    <Text style={[styles.slideTitle, isWelcome && styles.slideTitleLarge]}>
                        {item.title}
                    </Text>
                    <Text style={styles.slideDescription}>{item.description}</Text>

                    {/* Feature highlights */}
                    {item.highlights && (
                        <View style={styles.highlightsContainer}>
                            {item.highlights.map((h, i) => (
                                <View key={i} style={styles.highlightRow}>
                                    <Text style={styles.highlightIcon}>{h.icon}</Text>
                                    <Text style={styles.highlightText}>{h.text}</Text>
                                </View>
                            ))}
                        </View>
                    )}
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Top Bar */}
            <View style={styles.topBar}>
                <Text style={styles.topLogo}>BayesVest</Text>
                {!isLastSlide && (
                    <TouchableOpacity onPress={handleSkip} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <Text style={styles.skipText}>Skip</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Progress Bar */}
            <View style={styles.progressBarTrack}>
                <Animated.View style={[styles.progressBarFill, { width: progressWidth }]} />
            </View>

            {/* Step counter */}
            <View style={styles.stepCounterRow}>
                <Text style={styles.stepCounterText}>
                    {currentIndex + 1} of {TOTAL_SLIDES}
                </Text>
            </View>

            {/* Slides */}
            <FlatList
                ref={flatListRef}
                data={SLIDES}
                renderItem={renderSlide}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                bounces={false}
                onScroll={onScroll}
                onMomentumScrollEnd={onMomentumScrollEnd}
                scrollEventThrottle={16}
                style={styles.flatList}
            />

            {/* Dot Indicators */}
            <View style={styles.dotsContainer}>
                {SLIDES.map((_, index) => {
                    const inputRange = [
                        (index - 1) * width,
                        index * width,
                        (index + 1) * width,
                    ];
                    const dotWidth = scrollX.interpolate({
                        inputRange,
                        outputRange: [8, 24, 8],
                        extrapolate: 'clamp',
                    });
                    const dotOpacity = scrollX.interpolate({
                        inputRange,
                        outputRange: [0.2, 1, 0.2],
                        extrapolate: 'clamp',
                    });
                    return (
                        <Animated.View
                            key={index}
                            style={[
                                styles.dot,
                                { width: dotWidth, opacity: dotOpacity, backgroundColor: Colors.primary },
                            ]}
                        />
                    );
                })}
            </View>

            {/* Bottom Buttons */}
            <View style={styles.bottomButtons}>
                {isLastSlide ? (
                    <>
                        <TouchableOpacity style={styles.continueButton} onPress={() => { analytics.onboardingCompleted(); onComplete(); }} activeOpacity={0.85}>
                            <Text style={styles.continueButtonText}>Create Account</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.loginLink} onPress={() => onComplete()} activeOpacity={0.7}>
                            <Text style={styles.loginLinkText}>Already have an account? <Text style={styles.loginLinkBold}>Log in</Text></Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <TouchableOpacity style={styles.continueButton} onPress={handleNext} activeOpacity={0.85}>
                        <Text style={styles.continueButtonText}>Continue</Text>
                    </TouchableOpacity>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },

    // ── Top Bar ──
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 8,
        paddingBottom: 8,
    },
    topLogo: {
        fontFamily: FontFamily.heading,
        fontSize: 18,
        color: Colors.textPrimary,
        letterSpacing: -0.3,
    },
    skipText: {
        fontFamily: FontFamily.bodySemiBold,
        fontSize: 15,
        color: Colors.primary,
    },

    // ── Progress Bar ──
    progressBarTrack: {
        height: 3,
        backgroundColor: Colors.border,
        marginHorizontal: 24,
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: 3,
        backgroundColor: Colors.primary,
        borderRadius: 2,
    },

    // ── Step Counter ──
    stepCounterRow: {
        alignItems: 'center',
        paddingTop: 10,
    },
    stepCounterText: {
        fontFamily: FontFamily.bodyMedium,
        fontSize: 12,
        color: Colors.textMuted,
    },

    // ── Slides ──
    flatList: {
        flex: 1,
    },
    slideContainer: {
        width: width,
        flex: 1,
    },
    illustrationArea: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
        paddingTop: 12,
    },
    illustrationAreaWelcome: {
        paddingTop: 24,
    },
    illustrationCard: {
        width: width - 80,
        height: 200,
        backgroundColor: Colors.surface,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.06,
        shadowRadius: 20,
        elevation: 6,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    illustrationCardWelcome: {
        height: 180,
        backgroundColor: '#EEF0FF',
        borderColor: '#DDD8FF',
    },
    illustrationCardFinal: {
        backgroundColor: '#ECFDF5',
        borderColor: '#C6F7E2',
    },
    illustrationEmoji: {
        fontSize: 72,
    },
    illustrationEmojiLarge: {
        fontSize: 80,
    },

    // ── Text ──
    textArea: {
        paddingHorizontal: 32,
        paddingBottom: 4,
        alignItems: 'center',
    },
    badgeContainer: {
        backgroundColor: '#EEF0FF',
        paddingHorizontal: 14,
        paddingVertical: 5,
        borderRadius: 20,
        marginBottom: 12,
    },
    badgeText: {
        fontFamily: FontFamily.bodySemiBold,
        fontSize: 12,
        color: Colors.primary,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    slideTitle: {
        fontFamily: FontFamily.heading,
        fontSize: 26,
        color: Colors.textPrimary,
        textAlign: 'center',
        lineHeight: 34,
        letterSpacing: -0.3,
        marginBottom: 10,
    },
    slideTitleLarge: {
        fontSize: 30,
        lineHeight: 38,
    },
    slideDescription: {
        fontFamily: FontFamily.body,
        fontSize: 15,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 4,
    },

    // ── Highlights ──
    highlightsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 8,
        marginTop: 14,
    },
    highlightRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    highlightIcon: {
        fontSize: 14,
        marginRight: 6,
    },
    highlightText: {
        fontFamily: FontFamily.bodyMedium,
        fontSize: 13,
        color: Colors.textBody,
    },

    // ── Dots ──
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 12,
    },
    dot: {
        height: 8,
        borderRadius: 4,
        marginHorizontal: 4,
    },

    // ── Buttons ──
    bottomButtons: {
        paddingHorizontal: 24,
        paddingBottom: 24,
    },
    continueButton: {
        backgroundColor: Colors.primary,
        paddingVertical: 16,
        borderRadius: 50,
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 6,
    },
    continueButtonText: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 16,
        color: '#FFFFFF',
    },
    loginLink: {
        alignItems: 'center',
        paddingVertical: 14,
    },
    loginLinkText: {
        fontFamily: FontFamily.body,
        fontSize: 14,
        color: Colors.textSecondary,
    },
    loginLinkBold: {
        fontFamily: FontFamily.headingSemiBold,
        color: Colors.primary,
    },
});
