import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../../../shared/constants';
import { predictionsService } from '../../../shared/services/predictionsService';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../shared/types';
import { analytics } from '../../../shared/services/analytics';
import { PredictionCard } from './components/PredictionCard';

type Props = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Insights'>;
};

// Simulated watchlist (normally fetched from watchlistService)
const WATCHLIST = ['AAPL', 'MSFT'];
// Market-wide picks
const MARKET_PICKS = ['GOOGL', 'AMZN', 'TSLA'];

export function InsightsScreen({ navigation }: Props) {
    const [watchlistPreds, setWatchlistPreds] = useState<any[]>([]);
    const [marketPreds, setMarketPreds] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchInsights = async () => {
        try {
            // Fetch watchlist predictions
            const watchRes = await predictionsService.getBatchPredictions(WATCHLIST);
            if (watchRes?.data) {
                setWatchlistPreds(Object.keys(watchRes.data).map(k => watchRes.data[k]).filter(p => !p.error));
            }

            // Fetch market predictions
            const marketRes = await predictionsService.getBatchPredictions(MARKET_PICKS);
            if (marketRes?.data) {
                setMarketPreds(Object.keys(marketRes.data).map(k => marketRes.data[k]).filter(p => !p.error));
            }
        } catch (error) {
            console.error('Failed to fetch insights', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        analytics.screenView('InsightsScreen');
        fetchInsights();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchInsights();
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>AI Advisor</Text>
                    <Text style={styles.headerSubtitle}>Powered by BayesVest ML</Text>
                </View>
                <TouchableOpacity
                    style={styles.tuneButton}
                    onPress={() => navigation.navigate('PersonalityTest' as any)}
                >
                    <Ionicons name="options-outline" size={24} color={Colors.primary} />
                </TouchableOpacity>
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
            >
                {/* Watchlist Section */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Your Watchlist</Text>
                </View>

                {loading ? (
                    <ActivityIndicator size="small" color={Colors.primary} style={{ margin: 20 }} />
                ) : watchlistPreds.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyText}>Add stocks to your watchlist for tailored advice.</Text>
                    </View>
                ) : (
                    watchlistPreds.map((pred, i) => (
                        <PredictionCard key={i} prediction={pred} onPress={(sym) => navigation.navigate('StockPrediction', { symbol: sym })} />
                    ))
                )}

                {/* Market Picks Section */}
                <View style={[styles.sectionHeader, { marginTop: 24 }]}>
                    <Text style={styles.sectionTitle}>Market Opportunities</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Recommendations' as any)}>
                        <Text style={styles.seeAllText}>See All</Text>
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <ActivityIndicator size="small" color={Colors.primary} style={{ margin: 20 }} />
                ) : marketPreds.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyText}>No market opportunities found.</Text>
                    </View>
                ) : (
                    marketPreds.map((pred, i) => (
                        <PredictionCard key={i} prediction={pred} onPress={(sym) => navigation.navigate('StockPrediction', { symbol: sym })} />
                    ))
                )}

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    headerTitle: { fontFamily: FontFamily.heading, fontSize: 26, color: Colors.textPrimary, letterSpacing: -0.5 },
    headerSubtitle: { fontFamily: FontFamily.bodyMedium, fontSize: 13, color: Colors.primary },
    tuneButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
    },

    content: { padding: 20, paddingBottom: 40 },

    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    sectionTitle: { fontFamily: FontFamily.headingSemiBold, fontSize: 18, color: Colors.textPrimary },
    seeAllText: { fontFamily: FontFamily.bodySemiBold, fontSize: 14, color: Colors.primary },

    emptyCard: {
        backgroundColor: Colors.surface,
        padding: 24,
        borderRadius: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
        borderStyle: 'dashed',
    },
    emptyText: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textMuted },
});
