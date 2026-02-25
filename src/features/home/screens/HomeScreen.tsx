import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    Dimensions,
} from 'react-native';
import { Colors, FontFamily } from '../../../shared/constants';
import { analytics } from '../../../shared/services/analytics';
import { PortfolioChart } from '../../../shared/components/PortfolioChart';
import { RecommendationCard, Recommendation } from '../../../shared/components/RecommendationCard';

const { width } = Dimensions.get('window');

// Sample chart data (represents portfolio growth over time)
const SAMPLE_CHART_DATA = [
    10, 12, 11, 15, 14, 18, 17, 22, 21, 25,
    28, 26, 30, 32, 35, 33, 38, 40, 42, 45,
    43, 48, 50, 52, 55, 58, 60, 65, 68, 72,
];

// Sample recommendations from ML service
const SAMPLE_RECOMMENDATIONS: Recommendation[] = [
    {
        symbol: 'AAPL',
        name: 'Apple Inc.',
        action: 'buy',
        confidence: 87,
        currentPrice: 178.50,
        changePercent: 2.34,
    },
    {
        symbol: 'DANGCEM',
        name: 'Dangote Cement',
        action: 'buy',
        confidence: 82,
        currentPrice: 290.00,
        changePercent: 1.56,
    },
    {
        symbol: 'TSLA',
        name: 'Tesla Inc.',
        action: 'hold',
        confidence: 72,
        currentPrice: 248.90,
        changePercent: -1.12,
    },
    {
        symbol: 'GTCO',
        name: 'GT Bank',
        action: 'buy',
        confidence: 79,
        currentPrice: 42.50,
        changePercent: 3.20,
    },
    {
        symbol: 'META',
        name: 'Meta Platforms',
        action: 'sell',
        confidence: 65,
        currentPrice: 480.20,
        changePercent: -2.45,
    },
];

interface HomeScreenProps {
    userName?: string;
    onLogout: () => void;
    onNavigateToPortfolio?: () => void;
}

export function HomeScreen({ userName = 'Investor', onLogout, onNavigateToPortfolio }: HomeScreenProps) {
    const [greeting, setGreeting] = useState('Good morning');

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour < 12) setGreeting('Good morning');
        else if (hour < 17) setGreeting('Good afternoon');
        else setGreeting('Good evening');
        analytics.screenView('HomeScreen', { userName: firstName });
    }, []);

    const firstName = userName.split(' ')[0];

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>{greeting},</Text>
                        <Text style={styles.userName}>{firstName} 👋</Text>
                    </View>
                    <TouchableOpacity style={styles.avatarCircle}>
                        <Text style={styles.avatarText}>
                            {firstName.charAt(0).toUpperCase()}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* ═══ Big Portfolio Card (Cowrywise-style) ═══ */}
                <View style={styles.portfolioCard}>
                    <View style={styles.portfolioTopRow}>
                        <View>
                            <Text style={styles.portfolioLabel}>Portfolio Value</Text>
                            <Text style={styles.portfolioValue}>₦120,000,000</Text>
                        </View>
                        <View style={styles.changeBadge}>
                            <Text style={styles.changeText}>▲ +12.4%</Text>
                        </View>
                    </View>

                    {/* Sparkline Chart */}
                    <View style={styles.chartContainer}>
                        <PortfolioChart
                            data={SAMPLE_CHART_DATA}
                            width={width - 48}
                            height={140}
                            lineColor="rgba(255, 255, 255, 0.9)"
                            gradientColor="rgba(255, 255, 255, 0.15)"
                        />
                    </View>

                    {/* Bottom row */}
                    <View style={styles.portfolioBottomRow}>
                        <View style={styles.returnBadge}>
                            <Text style={styles.returnText}>₦47,120 return in Feb ▲</Text>
                        </View>
                        <TouchableOpacity
                            onPress={onNavigateToPortfolio}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.portfolioLink}>Portfolio →</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* ═══ Recommendations Section ═══ */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recommendations</Text>
                        <TouchableOpacity>
                            <Text style={styles.seeAll}>See All →</Text>
                        </TouchableOpacity>
                    </View>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.recommendationsRow}
                    >
                        {SAMPLE_RECOMMENDATIONS.map((rec) => (
                            <RecommendationCard
                                key={rec.symbol}
                                item={rec}
                                onPress={(symbol) =>
                                    analytics.predictionViewed(symbol)
                                }
                            />
                        ))}
                    </ScrollView>
                </View>

                {/* ═══ Market Movers ═══ */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Market Movers</Text>
                        <TouchableOpacity>
                            <Text style={styles.seeAll}>See All →</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.moverRow}>
                        {[
                            { symbol: 'AAPL', name: 'Apple Inc.', change: '+2.34%', price: '$178.50' },
                            { symbol: 'TSLA', name: 'Tesla Inc.', change: '-1.12%', price: '$248.90' },
                            { symbol: 'MSFT', name: 'Microsoft', change: '+0.87%', price: '$415.30' },
                        ].map((stock) => (
                            <View key={stock.symbol} style={styles.moverCard}>
                                <View style={styles.stockIconCircle}>
                                    <Text style={styles.stockIconText}>{stock.symbol.charAt(0)}</Text>
                                </View>
                                <Text style={styles.stockSymbol}>{stock.symbol}</Text>
                                <Text style={styles.stockName}>{stock.name}</Text>
                                <Text style={styles.stockPrice}>{stock.price}</Text>
                                <Text style={[
                                    styles.stockChange,
                                    stock.change.startsWith('+') ? styles.changePositive : styles.changeNegative,
                                ]}>
                                    {stock.change}
                                </Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* ═══ AI Insights ═══ */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>AI Insights</Text>
                    <View style={styles.insightCard}>
                        <View style={styles.insightIcon}>
                            <Text style={{ fontSize: 24 }}>🤖</Text>
                        </View>
                        <View style={styles.insightContent}>
                            <Text style={styles.insightTitle}>BayesVest AI is ready</Text>
                            <Text style={styles.insightText}>
                                Add stocks to get ML-powered predictions and portfolio recommendations
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Logout */}
                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={() => { analytics.buttonTapped('logout', 'HomeScreen'); onLogout(); }}
                    activeOpacity={0.7}
                >
                    <Text style={styles.logoutText}>Log Out</Text>
                </TouchableOpacity>

                <View style={{ height: 20 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 8,
    },

    // Header
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    greeting: {
        fontFamily: FontFamily.body,
        fontSize: 15,
        color: Colors.textSecondary,
    },
    userName: {
        fontFamily: FontFamily.heading,
        fontSize: 26,
        color: Colors.textPrimary,
        marginTop: 2,
    },
    avatarCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 18,
        color: '#FFFFFF',
    },

    // ═══ Big Portfolio Card ═══
    portfolioCard: {
        backgroundColor: Colors.primary,
        borderRadius: 20,
        padding: 24,
        marginBottom: 28,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    portfolioTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 4,
    },
    portfolioLabel: {
        fontFamily: FontFamily.body,
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.7)',
        letterSpacing: 0.3,
        marginBottom: 4,
    },
    portfolioValue: {
        fontFamily: FontFamily.headingExtraBold,
        fontSize: 32,
        color: '#FFFFFF',
        letterSpacing: -1,
    },
    changeBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
    },
    changeText: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 12,
        color: '#FFFFFF',
    },
    chartContainer: {
        marginHorizontal: -12,
        marginTop: 8,
        marginBottom: 8,
    },
    portfolioBottomRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
    },
    returnBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    returnText: {
        fontFamily: FontFamily.bodyMedium,
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.9)',
    },
    portfolioLink: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 14,
        color: '#FFFFFF',
    },

    // ═══ Sections ═══
    section: {
        marginBottom: 28,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },
    sectionTitle: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 18,
        color: Colors.textPrimary,
    },
    seeAll: {
        fontFamily: FontFamily.bodyMedium,
        fontSize: 13,
        color: Colors.primary,
    },
    recommendationsRow: {
        paddingRight: 20,
    },

    // ═══ Market Movers ═══
    moverRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    moverCard: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 14,
        width: (width - 56) / 3,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    stockIconCircle: {
        width: 36,
        height: 36,
        borderRadius: 12,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    stockIconText: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 14,
        color: Colors.primary,
    },
    stockSymbol: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 13,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    stockName: {
        fontFamily: FontFamily.body,
        fontSize: 10,
        color: Colors.textMuted,
        marginBottom: 6,
    },
    stockPrice: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 13,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    stockChange: {
        fontFamily: FontFamily.bodyMedium,
        fontSize: 11,
    },
    changePositive: {
        color: Colors.success,
    },
    changeNegative: {
        color: Colors.error,
    },

    // ═══ Insight Card ═══
    insightCard: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 18,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
        marginTop: 12,
    },
    insightIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    insightContent: {
        flex: 1,
    },
    insightTitle: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 14,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    insightText: {
        fontFamily: FontFamily.body,
        fontSize: 12,
        color: Colors.textSecondary,
        lineHeight: 18,
    },

    // ═══ Logout ═══
    logoutButton: {
        alignItems: 'center',
        paddingVertical: 14,
        marginTop: 8,
    },
    logoutText: {
        fontFamily: FontFamily.bodyMedium,
        fontSize: 14,
        color: Colors.error,
    },
});
