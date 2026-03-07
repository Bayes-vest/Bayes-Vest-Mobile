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
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../../../shared/constants';
import { analytics } from '../../../shared/services/analytics';
import { PortfolioChart } from '../../../shared/components/PortfolioChart';
import { RecommendationCard, Recommendation } from '../../../shared/components/RecommendationCard';
import { Portfolio } from '../../../shared/types';
import { portfolioService } from '../../portfolio/services';
import { predictionsService } from '../../../shared/services/predictionsService';

const { width } = Dimensions.get('window');

// Sample chart data (represents portfolio growth over time)
const SAMPLE_CHART_DATA = [
    10, 12, 11, 15, 14, 18, 17, 22, 21, 25,
    28, 26, 30, 32, 35, 33, 38, 40, 42, 45,
    43, 48, 50, 52, 55, 58, 60, 65, 68, 72,
];

// Fallback recommendations if API unavailable
const FALLBACK_RECOMMENDATIONS: Recommendation[] = [
    { symbol: 'AAPL', name: 'Apple Inc.', action: 'buy', confidence: 87, currentPrice: 178.50, changePercent: 2.34 },
    { symbol: 'DANGCEM', name: 'Dangote Cement', action: 'buy', confidence: 82, currentPrice: 290.00, changePercent: 1.56 },
    { symbol: 'TSLA', name: 'Tesla Inc.', action: 'hold', confidence: 72, currentPrice: 248.90, changePercent: -1.12 },
    { symbol: 'GTCO', name: 'GT Bank', action: 'buy', confidence: 79, currentPrice: 42.50, changePercent: 3.20 },
    { symbol: 'META', name: 'Meta Platforms', action: 'sell', confidence: 65, currentPrice: 480.20, changePercent: -2.45 },
];

interface HomeScreenProps {
    userName?: string;
    onNavigateToPortfolio?: () => void;
    navigation: any; // Added for navigation
}

export function HomeScreen({ userName = 'Investor', onNavigateToPortfolio, navigation }: HomeScreenProps) {
    const [greeting, setGreeting] = useState('Good morning');
    const [portfolioValue, setPortfolioValue] = useState<number | null>(null);
    const [portfolioReturn, setPortfolioReturn] = useState<number | null>(null);
    const [loadingPortfolio, setLoadingPortfolio] = useState(true);
    const [recommendations] = useState<Recommendation[]>(FALLBACK_RECOMMENDATIONS);
    const [topPredictions, setTopPredictions] = useState<any[]>([]);

    const firstName = userName.split(' ')[0];

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour < 12) setGreeting('Good morning');
        else if (hour < 17) setGreeting('Good afternoon');
        else setGreeting('Good evening');
        analytics.screenView('HomeScreen', { userName: firstName });

        // Fetch portfolio summary from backend
        fetchData();
    }, []);

    const fetchData = () => {
        fetchPortfolioSummary();
        fetchPredictions();
    };

    const fetchPredictions = async () => {
        try {
            const response = await predictionsService.getBatchPredictions(['AAPL', 'TSLA', 'MSFT']);
            if (response?.success && response.data) {
                const predsArray = Object.keys(response.data)
                    .map(key => ({ symbol: key, ...response.data[key] }))
                    .filter(pred => !pred.error);
                setTopPredictions(predsArray);
            }
        } catch (error) {
            console.error('Failed fetching home predictions', error);
        }
    };

    const fetchPortfolioSummary = async () => {
        try {
            setLoadingPortfolio(true);
            const response = await portfolioService.getAll();
            if (response?.data && Array.isArray(response.data)) {
                const portfolios = response.data;
                // Sum up all portfolio values
                let totalValue = 0;
                for (const p of portfolios) {
                    if (p.totalValue) totalValue += p.totalValue;
                }
                setPortfolioValue(totalValue);
            }
        } catch (err) {
            // Backend might not be reachable; show placeholder
            analytics.errorOccurred('fetchPortfolioSummary', 'Could not load portfolio data');
        } finally {
            setLoadingPortfolio(false);
        }
    };

    const displayValue = portfolioValue !== null
        ? `₦${portfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
        : '₦0.00';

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
                        <Text style={styles.userName}>{firstName}</Text>
                    </View>
                    <View style={styles.headerRight}>
                        <TouchableOpacity
                            style={styles.notifButton}
                            onPress={() => navigation.navigate('Alerts')}
                        >
                            <Ionicons name="notifications-outline" size={22} color={Colors.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.avatarCircle}>
                            <Text style={styles.avatarText}>
                                {firstName.charAt(0).toUpperCase()}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* ═══ Big Portfolio Card ═══ */}
                <View style={styles.portfolioCard}>
                    <View style={styles.portfolioTopRow}>
                        <View>
                            <Text style={styles.portfolioLabel}>Portfolio Value</Text>
                            {loadingPortfolio ? (
                                <ActivityIndicator color="rgba(255,255,255,0.7)" style={{ marginTop: 8 }} />
                            ) : (
                                <Text style={styles.portfolioValue}>{displayValue}</Text>
                            )}
                        </View>
                        <View style={styles.changeBadge}>
                            <Ionicons name="arrow-up" size={12} color="#FFFFFF" />
                            <Text style={styles.changeText}> +12.4%</Text>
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
                            <Ionicons name="trending-up" size={14} color="rgba(255,255,255,0.9)" />
                            <Text style={styles.returnText}> ₦47,120 return in Feb</Text>
                        </View>
                        <TouchableOpacity
                            onPress={onNavigateToPortfolio}
                            activeOpacity={0.7}
                            style={styles.portfolioLinkBtn}
                        >
                            <Text style={styles.portfolioLink}>Portfolio</Text>
                            <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* ═══ Recommendations Section ═══ */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleRow}>
                            <Ionicons name="sparkles" size={18} color={Colors.primary} />
                            <Text style={styles.sectionTitle}> Recommendations</Text>
                        </View>
                        <TouchableOpacity>
                            <Text style={styles.seeAll}>See All</Text>
                        </TouchableOpacity>
                    </View>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.recommendationsRow}
                    >
                        {recommendations.map((rec) => (
                            <RecommendationCard
                                key={rec.symbol}
                                item={rec}
                                onPress={(symbol) => analytics.predictionViewed(symbol)}
                            />
                        ))}
                    </ScrollView>
                </View>

                {/* ═══ AI Insights ═══ */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleRow}>
                            <View style={styles.insightIcon}>
                                <Ionicons name="sparkles" size={16} color={Colors.primary} />
                            </View>
                            <Text style={styles.sectionTitle}>AI Insights</Text>
                        </View>
                        <TouchableOpacity onPress={() => navigation.navigate('Recommendations')}>
                            <Text style={styles.seeAll}>See All</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.recommendationsRow}
                        snapToInterval={292} // wider card width + margin (280 + 12)
                        decelerationRate="fast"
                    >
                        {topPredictions.length === 0 ? (
                            <RecommendationCard
                                item={{
                                    symbol: 'AAPL',
                                    name: 'Apple',
                                    action: 'buy' as any,
                                    confidence: 85,
                                    currentPrice: 150.0,
                                    changePercent: 0,
                                    beginnerExplanation: {
                                        emoji: '🟡',
                                        title: 'BUY - Looks promising',
                                        simple_explanation: 'Our AI thinks AAPL could be a good investment.',
                                        what_it_means: 'The model sees some positive signals, but it\'s not super confident.',
                                        confidence_emoji: '⚠️',
                                        confidence_level: 'MEDIUM',
                                        money_advice: 'Consider investing a small amount.'
                                    }
                                }}
                                onPress={() => { }}
                            />
                        ) : (
                            topPredictions.map((pred, idx) => {
                                const action = pred.recommendation?.action?.toLowerCase() || 'hold';
                                return (
                                    <RecommendationCard
                                        key={idx}
                                        item={{
                                            symbol: pred.symbol,
                                            name: pred.symbol,
                                            action: action as any,
                                            confidence: pred.prediction?.confidence || 0,
                                            currentPrice: pred.current_price?.current_price || 0,
                                            changePercent: ((pred.prediction?.predicted_price || 0) - (pred.current_price?.current_price || 0)) / (pred.current_price?.current_price || 1) * 100,
                                            beginnerExplanation: pred.recommendation?.beginner_explanation
                                        }}
                                        onPress={() => navigation.navigate('StockPrediction', { symbol: pred.symbol })}
                                    />
                                );
                            })
                        )}
                    </ScrollView>
                </View>

                {/* ═══ Market Movers ═══ */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleRow}>
                            <Ionicons name="pulse" size={18} color={Colors.primary} />
                            <Text style={styles.sectionTitle}> Market Movers</Text>
                        </View>
                        <TouchableOpacity>
                            <Text style={styles.seeAll}>See All</Text>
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
                    <View style={styles.sectionTitleRow}>
                        <Ionicons name="analytics" size={18} color={Colors.primary} />
                        <Text style={styles.sectionTitle}> AI Insights</Text>
                    </View>
                    <View style={styles.insightCard}>
                        <View style={styles.insightIcon}>
                            <Ionicons name="hardware-chip-outline" size={26} color={Colors.primary} />
                        </View>
                        <View style={styles.insightContent}>
                            <Text style={styles.insightTitle}>BayesVest AI is ready</Text>
                            <Text style={styles.insightText}>
                                Add stocks to get ML-powered predictions and portfolio recommendations
                            </Text>
                        </View>
                    </View>
                </View>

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
        marginBottom: 22,
    },
    greeting: {
        fontFamily: FontFamily.bodyMedium,
        fontSize: 16,
        color: Colors.textSecondary,
    },
    userName: {
        fontFamily: FontFamily.heading,
        fontSize: 28,
        color: Colors.textPrimary,
        marginTop: 2,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    notifButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        justifyContent: 'center',
        alignItems: 'center',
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
        fontFamily: FontFamily.bodyMedium,
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.7)',
        letterSpacing: 0.3,
        marginBottom: 6,
    },
    portfolioValue: {
        fontFamily: FontFamily.headingExtraBold,
        fontSize: 34,
        color: '#FFFFFF',
        letterSpacing: -1,
    },
    changeBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
    },
    changeText: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 13,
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
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    returnText: {
        fontFamily: FontFamily.bodyMedium,
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.9)',
    },
    portfolioLinkBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    portfolioLink: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 15,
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
        marginBottom: 16,
    },
    sectionTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sectionTitle: {
        fontFamily: FontFamily.heading,
        fontSize: 19,
        color: Colors.textPrimary,
    },
    seeAll: {
        fontFamily: FontFamily.bodySemiBold,
        fontSize: 14,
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
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    stockIconText: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 15,
        color: Colors.primary,
    },
    stockSymbol: {
        fontFamily: FontFamily.heading,
        fontSize: 14,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    stockName: {
        fontFamily: FontFamily.body,
        fontSize: 11,
        color: Colors.textMuted,
        marginBottom: 6,
    },
    stockPrice: {
        fontFamily: FontFamily.heading,
        fontSize: 14,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    stockChange: {
        fontFamily: FontFamily.bodySemiBold,
        fontSize: 12,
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
        fontSize: 15,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    insightText: {
        fontFamily: FontFamily.body,
        fontSize: 13,
        color: Colors.textSecondary,
        lineHeight: 20,
    },
});
