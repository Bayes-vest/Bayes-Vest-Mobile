import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../../../shared/constants';
import { predictionsService } from '../../../shared/services/predictionsService';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../shared/types';
import { analytics } from '../../../shared/services/analytics';

type Props = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Recommendations'>;
};

// Top 10 stocks we track for "See All" market recommendations
const TOP_STOCKS = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA'];

export function RecommendationsScreen({ navigation }: Props) {
    const [predictions, setPredictions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        analytics.screenView('RecommendationsScreen');
        fetchRecommendations();
    }, []);

    const fetchRecommendations = async () => {
        try {
            setLoading(true);
            const response = await predictionsService.getBatchPredictions(TOP_STOCKS);
            if (response?.success && response.data) {
                // Convert Map/Object to Array for rendering
                const predsArray = Object.keys(response.data)
                    .map(key => ({ symbol: key, ...response.data[key] }))
                    .filter(pred => !pred.error); // filter out failures
                setPredictions(predsArray);
            }
        } catch (error) {
            console.error('Failed to fetch recommendations', error);
        } finally {
            setLoading(false);
        }
    };

    const getActionColor = (action: string) => {
        switch (action?.toLowerCase()) {
            case 'buy': return Colors.success;
            case 'hold': return Colors.warning;
            case 'sell': return Colors.error;
            default: return Colors.textMuted;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>AI Top Picks</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.pageSubtitle}>Personalized recommendations based on your AI Advisor profile</Text>

                {loading ? (
                    <View style={styles.centerContainer}>
                        <ActivityIndicator size="large" color={Colors.primary} />
                    </View>
                ) : predictions.length === 0 ? (
                    <View style={styles.centerContainer}>
                        <Ionicons name="alert-circle-outline" size={40} color={Colors.textMuted} />
                        <Text style={styles.emptyText}>No recommendations available right now</Text>
                    </View>
                ) : (
                    predictions.map((pred, idx) => {
                        const rec = pred.recommendation;
                        const currPrice = pred.current_price?.current_price || 0;
                        const predPrice = pred.prediction?.predicted_price || 0;
                        const action = rec?.action || 'HOLD';
                        const confidence = rec?.confidence ? Math.round(rec.confidence * 100) : 0;
                        const color = getActionColor(action);

                        return (
                            <TouchableOpacity
                                key={idx}
                                style={styles.card}
                                onPress={() => navigation.navigate('StockPrediction', { symbol: pred.symbol })}
                                activeOpacity={0.8}
                            >
                                <View style={styles.cardHeader}>
                                    <View style={styles.symbolRow}>
                                        <View style={styles.iconCircle}>
                                            <Ionicons name="stats-chart" size={20} color={Colors.primary} />
                                        </View>
                                        <Text style={styles.symbolText}>{pred.symbol}</Text>
                                    </View>
                                    <View style={[styles.badge, { backgroundColor: `${color}15` }]}>
                                        <Text style={[styles.badgeText, { color }]}>{action.toUpperCase()}</Text>
                                    </View>
                                </View>

                                <View style={styles.priceRow}>
                                    <View>
                                        <Text style={styles.priceLabel}>Current</Text>
                                        <Text style={styles.priceValue}>${currPrice.toFixed(2)}</Text>
                                    </View>
                                    <Ionicons name="arrow-forward" size={16} color={Colors.textMuted} />
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <Text style={styles.priceLabel}>Predicted (30d)</Text>
                                        <Text style={[styles.priceValue, { color }]}>${predPrice.toFixed(2)}</Text>
                                    </View>
                                </View>

                                <View style={styles.divider} />

                                {rec?.beginner_explanation ? (
                                    <View style={styles.teacherContainer}>
                                        <Text style={styles.teacherTitle}>
                                            {rec.beginner_explanation.emoji} {rec.beginner_explanation.title}
                                        </Text>
                                        <Text style={styles.reasoning} numberOfLines={3}>
                                            {rec.beginner_explanation.simple_explanation}
                                        </Text>
                                        <View style={styles.teacherSubContainer}>
                                            <Ionicons name="bulb-outline" size={14} color={Colors.primary} style={{ marginTop: 2, marginRight: 6 }} />
                                            <Text style={styles.teacherSubText} numberOfLines={2}>
                                                <Text style={{ fontFamily: FontFamily.headingSemiBold }}>Advice: </Text>
                                                {rec.beginner_explanation.money_advice}
                                            </Text>
                                        </View>
                                    </View>
                                ) : (
                                    <>
                                        <Text style={styles.reasoning} numberOfLines={3}>
                                            {rec?.reasoning || 'AI analysis complete.'}
                                        </Text>
                                        <View style={styles.confidenceRow}>
                                            <Ionicons name="analytics" size={14} color={Colors.textMuted} />
                                            <Text style={styles.confidenceText}>{confidence}% Confidence Score</Text>
                                        </View>
                                    </>
                                )}
                            </TouchableOpacity>
                        );
                    })
                )}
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
        paddingTop: 16,
        paddingBottom: 16,
    },
    backButton: { width: 40, height: 40, justifyContent: 'center' },
    headerTitle: { fontFamily: FontFamily.headingSemiBold, fontSize: 18, color: Colors.textPrimary },

    content: { padding: 20, paddingBottom: 40 },
    pageSubtitle: { fontFamily: FontFamily.body, fontSize: 15, color: Colors.textSecondary, marginBottom: 20, lineHeight: 22 },

    centerContainer: { padding: 40, alignItems: 'center' },
    emptyText: { fontFamily: FontFamily.bodyMedium, fontSize: 15, color: Colors.textMuted, marginTop: 12 },

    card: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    symbolRow: { flexDirection: 'row', alignItems: 'center' },
    iconCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primarySoft, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
    symbolText: { fontFamily: FontFamily.heading, fontSize: 18, color: Colors.textPrimary, letterSpacing: -0.5 },

    badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
    badgeText: { fontFamily: FontFamily.headingSemiBold, fontSize: 12, letterSpacing: 0.5 },

    priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    priceLabel: { fontFamily: FontFamily.body, fontSize: 12, color: Colors.textMuted, marginBottom: 4 },
    priceValue: { fontFamily: FontFamily.headingSemiBold, fontSize: 18, color: Colors.textPrimary },

    divider: { height: 1, backgroundColor: Colors.border, marginBottom: 12 },

    reasoning: { fontFamily: FontFamily.bodyMedium, fontSize: 14, color: Colors.textSecondary, lineHeight: 20, marginBottom: 12 },

    confidenceRow: { flexDirection: 'row', alignItems: 'center' },
    confidenceText: { fontFamily: FontFamily.bodySemiBold, fontSize: 12, color: Colors.textMuted, marginLeft: 6 },

    teacherContainer: {
        backgroundColor: Colors.primarySoft,
        borderRadius: 12,
        padding: 12,
    },
    teacherTitle: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 14,
        color: Colors.textPrimary,
        marginBottom: 6,
    },
    teacherSubContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
        paddingTop: 8,
    },
    teacherSubText: {
        flex: 1,
        fontFamily: FontFamily.body,
        fontSize: 13,
        color: Colors.primary,
        lineHeight: 18,
    }
});
