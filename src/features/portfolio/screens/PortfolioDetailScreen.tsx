// PortfolioDetailScreen - Holdings, trades, chart with backend integration
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    Alert,
    StatusBar,
    Dimensions,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../../../shared/constants';
import { analytics } from '../../../shared/services/analytics';
import { PortfolioChart } from '../../../shared/components/PortfolioChart';
import { Holding, Trade } from '../../../shared/types';
import { portfolioService } from '../services';

const { width } = Dimensions.get('window');

// Fallback chart data
const DETAIL_CHART_DATA = [
    20, 22, 18, 25, 30, 28, 35, 32, 40, 38,
    42, 45, 43, 50, 48, 55, 52, 58, 60, 65,
    62, 68, 72, 70, 75, 78, 80, 85, 82, 88,
];

interface PortfolioDetailScreenProps {
    portfolioId: string;
    onGoBack: () => void;
}

type TimeFilter = '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL';

export function PortfolioDetailScreen({ portfolioId, onGoBack }: PortfolioDetailScreenProps) {
    const [activeFilter, setActiveFilter] = useState<TimeFilter>('1Y');
    const [showTrades, setShowTrades] = useState(false);
    const [showAddHolding, setShowAddHolding] = useState(false);
    const [loading, setLoading] = useState(true);
    const [portfolioName, setPortfolioName] = useState('Portfolio');
    const [holdings, setHoldings] = useState<Holding[]>([]);
    const [trades, setTrades] = useState<Trade[]>([]);

    // Add holding form
    const [holdingSymbol, setHoldingSymbol] = useState('');
    const [holdingShares, setHoldingShares] = useState('');
    const [holdingCost, setHoldingCost] = useState('');
    const [savingHolding, setSavingHolding] = useState(false);

    useEffect(() => {
        analytics.screenView('PortfolioDetailScreen', { portfolioId });
        fetchPortfolioData();
    }, [portfolioId]);

    const fetchPortfolioData = async () => {
        try {
            setLoading(true);
            const response = await portfolioService.getById(portfolioId);
            if (response?.data) {
                const data = response.data;
                if (data.portfolio) setPortfolioName(data.portfolio.name);
                if (data.holdings) setHoldings(data.holdings);
            }
            // Fetch trades
            const tradesResponse = await portfolioService.getTrades(portfolioId);
            if (tradesResponse?.data && Array.isArray(tradesResponse.data)) {
                setTrades(tradesResponse.data);
            }
        } catch (err) {
            analytics.errorOccurred('fetchPortfolioData', 'Could not load portfolio details');
        } finally {
            setLoading(false);
        }
    };

    const totalValue = holdings.reduce((sum, h) => sum + (h.currentValue || 0), 0);
    const totalInvested = holdings.reduce((sum, h) => sum + (h.totalInvested || 0), 0);
    const totalPL = totalValue - totalInvested;
    const totalPLPercent = totalInvested > 0 ? (totalPL / totalInvested) * 100 : 0;
    const isPositive = totalPL >= 0;

    const handleDeleteHolding = (holding: Holding) => {
        Alert.alert(
            `Remove ${holding.symbol}?`,
            'This will remove this holding from your portfolio.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Remove',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await portfolioService.removeHolding(portfolioId, holding.symbol);
                            setHoldings((prev) => prev.filter((h) => h.symbol !== holding.symbol));
                            analytics.buttonTapped('remove_holding', 'PortfolioDetailScreen');
                        } catch (err) {
                            Alert.alert('Error', 'Could not remove holding.');
                        }
                    },
                },
            ]
        );
    };

    const handleAddHolding = async () => {
        if (!holdingSymbol.trim()) {
            Alert.alert('Error', 'Stock symbol is required.');
            return;
        }
        const shares = parseFloat(holdingShares);
        const cost = parseFloat(holdingCost);
        if (isNaN(shares) || shares <= 0) {
            Alert.alert('Error', 'Enter a valid number of shares.');
            return;
        }
        if (isNaN(cost) || cost <= 0) {
            Alert.alert('Error', 'Enter a valid cost per share.');
            return;
        }

        try {
            setSavingHolding(true);
            const response = await portfolioService.addHolding(portfolioId, {
                symbol: holdingSymbol.trim().toUpperCase(),
                shares,
                avgCostBasis: cost,
            });
            if (response?.data) {
                // Refresh holdings
                await fetchPortfolioData();
            }
            analytics.holdingAdded(holdingSymbol.trim().toUpperCase());
            setShowAddHolding(false);
            setHoldingSymbol('');
            setHoldingShares('');
            setHoldingCost('');
        } catch (err: any) {
            const message = err?.response?.data?.error || 'Could not add holding. Try again.';
            Alert.alert('Error', message);
        } finally {
            setSavingHolding(false);
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={onGoBack} activeOpacity={0.7} style={styles.backBtn}>
                        <Ionicons name="arrow-back" size={22} color={Colors.primary} />
                        <Text style={styles.backText}> Back</Text>
                    </TouchableOpacity>
                </View>
                <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 80 }} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onGoBack} activeOpacity={0.7} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color={Colors.primary} />
                    <Text style={styles.backText}> Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{portfolioName}</Text>
                <TouchableOpacity activeOpacity={0.7}>
                    <Ionicons name="ellipsis-horizontal" size={22} color={Colors.textSecondary} />
                </TouchableOpacity>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* ═══ Value + Chart Card ═══ */}
                <View style={styles.valueCard}>
                    <Text style={styles.valueLabel}>Total Value</Text>
                    <Text style={styles.valueAmount}>
                        ₦{totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </Text>
                    <View style={styles.plRow}>
                        <Ionicons
                            name={isPositive ? 'trending-up' : 'trending-down'}
                            size={16}
                            color={isPositive ? Colors.success : Colors.error}
                        />
                        <Text style={[styles.plText, { color: isPositive ? Colors.success : Colors.error }]}>
                            {' '}₦{Math.abs(totalPL).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            {' '}({isPositive ? '+' : ''}{totalPLPercent.toFixed(1)}%)
                        </Text>
                    </View>

                    {/* Chart */}
                    <View style={styles.chartContainer}>
                        <PortfolioChart
                            data={DETAIL_CHART_DATA}
                            width={width - 56}
                            height={160}
                            lineColor={Colors.primary}
                            gradientColor="rgba(91, 77, 255, 0.08)"
                        />
                    </View>

                    {/* Time Filters */}
                    <View style={styles.filterRow}>
                        {(['1W', '1M', '3M', '6M', '1Y', 'ALL'] as TimeFilter[]).map((f) => (
                            <TouchableOpacity
                                key={f}
                                style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
                                onPress={() => setActiveFilter(f)}
                            >
                                <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>
                                    {f}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* ═══ Holdings Section ═══ */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleRow}>
                            <Ionicons name="layers-outline" size={18} color={Colors.primary} />
                            <Text style={styles.sectionTitle}> Holdings ({holdings.length})</Text>
                        </View>
                        <TouchableOpacity
                            onPress={() => setShowAddHolding(true)}
                            activeOpacity={0.7}
                            style={styles.addLinkBtn}
                        >
                            <Ionicons name="add-circle-outline" size={16} color={Colors.primary} />
                            <Text style={styles.addLink}> Add</Text>
                        </TouchableOpacity>
                    </View>

                    {holdings.length === 0 ? (
                        <View style={styles.emptyHoldings}>
                            <Ionicons name="cube-outline" size={32} color={Colors.textMuted} />
                            <Text style={styles.emptyHoldingsText}>No holdings yet — tap "+ Add" to get started</Text>
                        </View>
                    ) : (
                        holdings.map((holding) => {
                            const holdingPositive = (holding.pl || 0) >= 0;
                            return (
                                <TouchableOpacity
                                    key={holding._id || holding.symbol}
                                    style={styles.holdingRow}
                                    activeOpacity={0.7}
                                    onLongPress={() => handleDeleteHolding(holding)}
                                >
                                    <View style={styles.holdingLeft}>
                                        <View style={styles.holdingIcon}>
                                            <Text style={styles.holdingIconText}>
                                                {holding.symbol.charAt(0)}
                                            </Text>
                                        </View>
                                        <View>
                                            <Text style={styles.holdingSymbol}>{holding.symbol}</Text>
                                            <Text style={styles.holdingShares}>
                                                {holding.shares} shares · Avg ₦{(holding.avgCostBasis || 0).toFixed(2)}
                                            </Text>
                                        </View>
                                    </View>
                                    <View style={styles.holdingRight}>
                                        <Text style={styles.holdingValue}>
                                            ₦{(holding.currentValue || 0).toLocaleString()}
                                        </Text>
                                        <Text style={[
                                            styles.holdingPL,
                                            { color: holdingPositive ? Colors.success : Colors.error },
                                        ]}>
                                            {holdingPositive ? '+' : ''}{(holding.plPercent || 0).toFixed(1)}%
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        })
                    )}
                </View>

                {/* ═══ Trade History ═══ */}
                <View style={styles.section}>
                    <TouchableOpacity
                        style={styles.sectionHeader}
                        onPress={() => setShowTrades(!showTrades)}
                        activeOpacity={0.7}
                    >
                        <View style={styles.sectionTitleRow}>
                            <Ionicons name="swap-vertical" size={18} color={Colors.primary} />
                            <Text style={styles.sectionTitle}> Trade History ({trades.length})</Text>
                        </View>
                        <Ionicons name={showTrades ? 'chevron-up' : 'chevron-down'} size={18} color={Colors.textMuted} />
                    </TouchableOpacity>

                    {showTrades && trades.map((trade) => (
                        <View key={trade._id} style={styles.tradeRow}>
                            <View style={[
                                styles.tradeBadge,
                                { backgroundColor: trade.action === 'bought' ? Colors.successSoft : Colors.errorSoft },
                            ]}>
                                <Ionicons
                                    name={trade.action === 'bought' ? 'arrow-down' : 'arrow-up'}
                                    size={12}
                                    color={trade.action === 'bought' ? Colors.success : Colors.error}
                                />
                            </View>
                            <View style={styles.tradeInfo}>
                                <Text style={styles.tradeSymbol}>{trade.symbol}</Text>
                                <Text style={styles.tradeDate}>
                                    {new Date(trade.executedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                </Text>
                            </View>
                            <View style={styles.tradeRight}>
                                <Text style={styles.tradeShares}>{trade.shares} shares</Text>
                                <Text style={styles.tradeAmount}>₦{(trade.totalAmount || 0).toLocaleString()}</Text>
                            </View>
                        </View>
                    ))}

                    {showTrades && trades.length === 0 && (
                        <Text style={styles.noTradesText}>No trades recorded yet.</Text>
                    )}
                </View>

                <View style={{ height: 20 }} />
            </ScrollView>

            {/* ═══ Add Holding Modal ═══ */}
            {showAddHolding && (
                <KeyboardAvoidingView
                    style={styles.modalOverlay}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <TouchableOpacity style={styles.modalBackdrop} onPress={() => setShowAddHolding(false)} activeOpacity={1} />
                    <View style={styles.modalCard}>
                        <View style={styles.modalDragBar} />
                        <Text style={styles.modalTitle}>Add Holding</Text>
                        <Text style={styles.modalSubtext}>
                            Enter the stock symbol, number of shares, and your average cost.
                        </Text>

                        <Text style={styles.modalLabel}>Symbol</Text>
                        <TextInput
                            style={styles.modalInput}
                            value={holdingSymbol}
                            onChangeText={setHoldingSymbol}
                            placeholder="e.g. AAPL"
                            placeholderTextColor={Colors.textMuted}
                            autoCapitalize="characters"
                            autoFocus
                        />

                        <Text style={styles.modalLabel}>Number of Shares</Text>
                        <TextInput
                            style={styles.modalInput}
                            value={holdingShares}
                            onChangeText={setHoldingShares}
                            placeholder="e.g. 50"
                            placeholderTextColor={Colors.textMuted}
                            keyboardType="decimal-pad"
                        />

                        <Text style={styles.modalLabel}>Avg Cost Per Share (₦)</Text>
                        <TextInput
                            style={styles.modalInput}
                            value={holdingCost}
                            onChangeText={setHoldingCost}
                            placeholder="e.g. 150.00"
                            placeholderTextColor={Colors.textMuted}
                            keyboardType="decimal-pad"
                        />

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={() => setShowAddHolding(false)}
                            >
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.saveBtn}
                                onPress={handleAddHolding}
                                disabled={savingHolding}
                            >
                                {savingHolding ? (
                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.saveBtnText}>Add Holding</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            )}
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
        paddingTop: 12,
        paddingBottom: 8,
    },
    backBtn: { flexDirection: 'row', alignItems: 'center' },
    backText: { fontFamily: FontFamily.bodySemiBold, fontSize: 16, color: Colors.primary },
    headerTitle: { fontFamily: FontFamily.heading, fontSize: 18, color: Colors.textPrimary },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 20 },

    // Value Card
    valueCard: {
        backgroundColor: Colors.surface,
        borderRadius: 20,
        padding: 22,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: Colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    valueLabel: { fontFamily: FontFamily.bodyMedium, fontSize: 14, color: Colors.textSecondary, marginBottom: 4 },
    valueAmount: { fontFamily: FontFamily.headingExtraBold, fontSize: 32, color: Colors.textPrimary, letterSpacing: -1 },
    plRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 14 },
    plText: { fontFamily: FontFamily.bodySemiBold, fontSize: 14 },
    chartContainer: { marginHorizontal: -8, marginBottom: 8 },
    filterRow: { flexDirection: 'row', justifyContent: 'space-between' },
    filterChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
    filterChipActive: { backgroundColor: Colors.primarySoft },
    filterText: { fontFamily: FontFamily.bodyMedium, fontSize: 13, color: Colors.textMuted },
    filterTextActive: { color: Colors.primary, fontFamily: FontFamily.headingSemiBold },

    // Section
    section: { marginBottom: 20 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
    sectionTitleRow: { flexDirection: 'row', alignItems: 'center' },
    sectionTitle: { fontFamily: FontFamily.heading, fontSize: 18, color: Colors.textPrimary },
    addLinkBtn: { flexDirection: 'row', alignItems: 'center' },
    addLink: { fontFamily: FontFamily.headingSemiBold, fontSize: 14, color: Colors.primary },

    // Empty holdings
    emptyHoldings: {
        alignItems: 'center',
        paddingVertical: 28,
        backgroundColor: Colors.surface,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    emptyHoldingsText: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textMuted, marginTop: 10 },

    // Holding Row
    holdingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: 14,
        padding: 14,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    holdingLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    holdingIcon: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    holdingIconText: { fontFamily: FontFamily.headingSemiBold, fontSize: 15, color: Colors.primary },
    holdingSymbol: { fontFamily: FontFamily.heading, fontSize: 15, color: Colors.textPrimary },
    holdingShares: { fontFamily: FontFamily.body, fontSize: 12, color: Colors.textMuted, marginTop: 3 },
    holdingRight: { alignItems: 'flex-end' },
    holdingValue: { fontFamily: FontFamily.heading, fontSize: 15, color: Colors.textPrimary },
    holdingPL: { fontFamily: FontFamily.bodySemiBold, fontSize: 13, marginTop: 3 },

    // Trade Row
    tradeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.divider,
    },
    tradeBadge: { width: 30, height: 30, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    tradeInfo: { flex: 1 },
    tradeSymbol: { fontFamily: FontFamily.heading, fontSize: 14, color: Colors.textPrimary },
    tradeDate: { fontFamily: FontFamily.body, fontSize: 12, color: Colors.textMuted, marginTop: 2 },
    tradeRight: { alignItems: 'flex-end' },
    tradeShares: { fontFamily: FontFamily.body, fontSize: 12, color: Colors.textMuted },
    tradeAmount: { fontFamily: FontFamily.heading, fontSize: 14, color: Colors.textPrimary, marginTop: 2 },
    noTradesText: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textMuted, textAlign: 'center', paddingVertical: 16 },

    // Modal
    modalOverlay: {
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        justifyContent: 'flex-end',
        zIndex: 100,
    },
    modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
    modalCard: {
        backgroundColor: Colors.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: 40,
    },
    modalDragBar: {
        width: 40, height: 4, backgroundColor: Colors.warm300,
        borderRadius: 2, alignSelf: 'center', marginBottom: 16,
    },
    modalTitle: { fontFamily: FontFamily.heading, fontSize: 22, color: Colors.textPrimary, marginBottom: 6 },
    modalSubtext: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textSecondary, lineHeight: 22, marginBottom: 16 },
    modalLabel: { fontFamily: FontFamily.headingSemiBold, fontSize: 14, color: Colors.textBody, marginBottom: 6, marginTop: 10 },
    modalInput: {
        backgroundColor: Colors.warm50,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontFamily: FontFamily.bodyMedium,
        fontSize: 16,
        color: Colors.textPrimary,
    },
    modalActions: { flexDirection: 'row', gap: 12, marginTop: 24 },
    cancelBtn: { flex: 1, paddingVertical: 15, borderRadius: 50, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
    cancelBtnText: { fontFamily: FontFamily.bodyMedium, fontSize: 15, color: Colors.textSecondary },
    saveBtn: { flex: 2, paddingVertical: 15, borderRadius: 50, backgroundColor: Colors.primary, alignItems: 'center' },
    saveBtnText: { fontFamily: FontFamily.headingSemiBold, fontSize: 15, color: '#FFFFFF' },
});
