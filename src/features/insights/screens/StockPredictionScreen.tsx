// StockPredictionScreen - Detailed ML insights for a single stock
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    StatusBar,
    Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../../../shared/constants';
import { analytics } from '../../../shared/services/analytics';
import { predictionsService } from '../../../shared/services/predictionsService';
import { PredictionResponse } from '../../../shared/types';
import { PerformanceChart } from '../../../shared/components/PerformanceChart';

const { width } = Dimensions.get('window');

interface StockPredictionScreenProps {
    symbol: string;
    onGoBack: () => void;
}

export function StockPredictionScreen({ symbol, onGoBack }: StockPredictionScreenProps) {
    const [loading, setLoading] = useState(true);
    const [predictionData, setPredictionData] = useState<PredictionResponse | null>(null);

    useEffect(() => {
        analytics.screenView('StockPredictionScreen', { symbol });
        fetchPrediction();
    }, [symbol]);

    const fetchPrediction = async () => {
        try {
            setLoading(true);
            const response: any = await predictionsService.getPrediction(symbol);
            if (response && response.data) {
                setPredictionData(response.data);
            } else {
                Alert.alert('Error', 'Could not load prediction data.');
                onGoBack();
            }
        } catch (err: any) {
            analytics.errorOccurred('fetchPrediction', err.message);
            Alert.alert('Data Error', 'Failed to fetch AI analysis for ' + symbol);
            onGoBack();
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={onGoBack} activeOpacity={0.7} style={styles.backBtn}>
                        <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>{symbol} Analysis</Text>
                    <View style={{ width: 24 }} />
                </View>
                <View style={styles.centerBox}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={styles.loadingText}>Analyzing market data for {symbol}...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!predictionData) return null;

    const { current_price, prediction, recommendation } = predictionData;
    const isBuy = recommendation.action.toLowerCase() === 'buy';
    const isHold = recommendation.action.toLowerCase() === 'hold';

    let actionColor: string = Colors.error;
    let actionBg: string = Colors.errorSoft;
    let actionIcon: any = 'trending-down';

    if (isBuy) {
        actionColor = Colors.success;
        actionBg = Colors.successSoft;
        actionIcon = 'trending-up';
    } else if (isHold) {
        actionColor = Colors.warning;
        actionBg = Colors.warningSoft;
        actionIcon = 'remove';
    }

    const priceDiff = prediction.predicted_price - current_price.current_price;
    const priceDiffPercent = (priceDiff / current_price.current_price) * 100;
    const isPositiveDiff = priceDiff >= 0;

    // Create a mock mini chart array to visualize the jump from current open to predicted jump
    const chartData = [
        current_price.open || current_price.current_price * 0.95,
        current_price.low || current_price.current_price * 0.9,
        current_price.current_price,
        prediction.predicted_price * 0.98,
        prediction.predicted_price
    ];

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
            <View style={styles.header}>
                <TouchableOpacity onPress={onGoBack} activeOpacity={0.7} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color={Colors.primary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{symbol} Analysis</Text>
                <TouchableOpacity style={styles.headerAction}>
                    <Ionicons name="bookmark-outline" size={22} color={Colors.textSecondary} />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* Top Price Card */}
                <View style={styles.priceCard}>
                    <Text style={styles.priceSymbol}>{symbol}</Text>
                    <Text style={styles.currentPrice}>${current_price.current_price.toFixed(2)}</Text>
                    <View style={styles.priceRow}>
                        <Ionicons
                            name={isPositiveDiff ? "arrow-up" : "arrow-down"}
                            size={16}
                            color={isPositiveDiff ? Colors.success : Colors.error}
                        />
                        <Text style={[styles.priceDiff, { color: isPositiveDiff ? Colors.success : Colors.error }]}>
                            ${Math.abs(priceDiff).toFixed(2)} ({isPositiveDiff ? '+' : ''}{priceDiffPercent.toFixed(1)}%)
                        </Text>
                        <Text style={styles.priceSubtitle}>  Predicted Change</Text>
                    </View>

                    <View style={styles.chartContainer}>
                        <PerformanceChart
                            colors={[actionColor]}
                            data={chartData}
                            height={120}
                        />
                    </View>
                </View>

                {/* AI Recommendation Engine */}
                <View style={[styles.actionBanner, { backgroundColor: actionBg, borderColor: actionColor }]}>
                    <View style={[styles.actionIconCircle, { backgroundColor: actionColor }]}>
                        <Ionicons name={actionIcon as any} size={24} color="#FFF" />
                    </View>
                    <View style={styles.actionContent}>
                        <Text style={[styles.actionText, { color: actionColor }]}>
                            AI Says to {recommendation.action}
                        </Text>
                        <Text style={styles.actionConfidence}>
                            {(prediction.confidence * 100).toFixed(0)}% Model Confidence
                        </Text>
                    </View>
                </View>

                {/* Teacher / Beginner Explanation */}
                <View style={styles.teacherCard}>
                    <View style={styles.sectionTitleRow}>
                        <Ionicons name="school" size={20} color={Colors.primary} />
                        <Text style={styles.sectionTitle}> AI Teacher Analysis</Text>
                    </View>

                    {recommendation.beginner_explanation?.reasoning ? (
                        <View style={styles.explanationBlock}>
                            <Text style={styles.explanationHeader}>Why the AI thinks this:</Text>
                            <Text style={styles.explanationText}>
                                {recommendation.beginner_explanation.reasoning}
                            </Text>
                        </View>
                    ) : null}

                    {recommendation.beginner_explanation?.what_it_means ? (
                        <View style={styles.explanationBlock}>
                            <Text style={styles.explanationHeader}>What this means for you:</Text>
                            <Text style={styles.explanationText}>
                                {recommendation.beginner_explanation.what_it_means}
                            </Text>
                        </View>
                    ) : null}

                    {recommendation.beginner_explanation?.next_steps ? (
                        <View style={styles.explanationBlock}>
                            <Text style={styles.explanationHeader}>Next Step Idea:</Text>
                            <Text style={styles.explanationText}>
                                {recommendation.beginner_explanation.next_steps}
                            </Text>
                        </View>
                    ) : null}
                </View>

                {/* Stats */}
                <View style={styles.statsCard}>
                    <Text style={styles.statsHeader}>Raw Forecast Statistics</Text>
                    <View style={styles.statRow}>
                        <Text style={styles.statLabel}>Target Projected Date</Text>
                        <Text style={styles.statVal}>
                            {new Date(predictionData.target_date).toLocaleDateString()}
                        </Text>
                    </View>
                    <View style={styles.statRow}>
                        <Text style={styles.statLabel}>Optimistic (Upper Bound)</Text>
                        <Text style={styles.statVal}>
                            ${prediction.upper_bound.toFixed(2)}
                        </Text>
                    </View>
                    <View style={styles.statRow}>
                        <Text style={styles.statLabel}>Conservative (Lower Bound)</Text>
                        <Text style={styles.statVal}>
                            ${prediction.lower_bound.toFixed(2)}
                        </Text>
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        height: 56,
        paddingTop: 10,
    },
    backBtn: { padding: 4, marginLeft: -4 },
    headerTitle: { fontFamily: FontFamily.headingSemiBold, fontSize: 17, color: Colors.textPrimary },
    headerAction: { padding: 4, marginRight: -4 },

    scrollContent: { padding: 20 },

    centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { fontFamily: FontFamily.bodySemiBold, color: Colors.textSecondary, marginTop: 12 },

    // Price Card
    priceCard: { marginBottom: 24 },
    priceSymbol: { fontFamily: FontFamily.headingSemiBold, fontSize: 16, color: Colors.textSecondary, marginBottom: 4 },
    currentPrice: { fontFamily: FontFamily.headingExtraBold, fontSize: 42, color: Colors.textPrimary, letterSpacing: -1 },
    priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    priceDiff: { fontFamily: FontFamily.headingSemiBold, fontSize: 16, marginLeft: 4 },
    priceSubtitle: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textMuted },
    chartContainer: { height: 140, marginTop: 24, marginHorizontal: -10 },

    // Alert Banner
    actionBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 24,
    },
    actionIconCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    actionContent: { flex: 1 },
    actionText: { fontFamily: FontFamily.headingExtraBold, fontSize: 20, textTransform: 'uppercase', letterSpacing: 1 },
    actionConfidence: { fontFamily: FontFamily.bodySemiBold, fontSize: 13, color: Colors.textSecondary, marginTop: 4 },

    // Teacher
    teacherCard: {
        backgroundColor: Colors.surface,
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: Colors.border,
        marginBottom: 24,
    },
    sectionTitleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    sectionTitle: { fontFamily: FontFamily.heading, fontSize: 18, color: Colors.textPrimary },
    explanationBlock: { marginBottom: 16 },
    explanationHeader: { fontFamily: FontFamily.headingSemiBold, fontSize: 15, color: Colors.textPrimary, marginBottom: 6 },
    explanationText: { fontFamily: FontFamily.body, fontSize: 15, color: Colors.textSecondary, lineHeight: 22 },

    // Stats
    statsCard: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    statsHeader: { fontFamily: FontFamily.headingSemiBold, fontSize: 16, color: Colors.textPrimary, marginBottom: 16 },
    statRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.divider,
    },
    statLabel: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textSecondary },
    statVal: { fontFamily: FontFamily.bodySemiBold, fontSize: 14, color: Colors.textPrimary },
});
