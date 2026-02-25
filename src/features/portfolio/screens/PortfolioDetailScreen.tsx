// PortfolioDetailScreen - Shows portfolio details, chart, holdings, trades
import React, { useState } from 'react';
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
} from 'react-native';
import { Colors, FontFamily } from '../../../shared/constants';
import { analytics } from '../../../shared/services/analytics';
import { PortfolioChart } from '../../../shared/components/PortfolioChart';
import { Holding, Trade } from '../../../shared/types';

const { width } = Dimensions.get('window');

// Sample chart data
const DETAIL_CHART_DATA = [
    20, 22, 18, 25, 30, 28, 35, 32, 40, 38,
    42, 45, 43, 50, 48, 55, 52, 58, 60, 65,
    62, 68, 72, 70, 75, 78, 80, 85, 82, 88,
];

const SAMPLE_HOLDINGS: Holding[] = [
    { _id: 'h1', portfolioId: '1', symbol: 'AAPL', shares: 50, avgCostBasis: 150.00, totalInvested: 7500, currentPrice: 178.50, currentValue: 8925, pl: 1425, plPercent: 19.0 },
    { _id: 'h2', portfolioId: '1', symbol: 'DANGCEM', shares: 200, avgCostBasis: 250.00, totalInvested: 50000, currentPrice: 290.00, currentValue: 58000, pl: 8000, plPercent: 16.0 },
    { _id: 'h3', portfolioId: '1', symbol: 'TSLA', shares: 20, avgCostBasis: 260.00, totalInvested: 5200, currentPrice: 248.90, currentValue: 4978, pl: -222, plPercent: -4.3 },
    { _id: 'h4', portfolioId: '1', symbol: 'GTCO', shares: 500, avgCostBasis: 38.00, totalInvested: 19000, currentPrice: 42.50, currentValue: 21250, pl: 2250, plPercent: 11.8 },
    { _id: 'h5', portfolioId: '1', symbol: 'MSFT', shares: 30, avgCostBasis: 380.00, totalInvested: 11400, currentPrice: 415.30, currentValue: 12459, pl: 1059, plPercent: 9.3 },
];

const SAMPLE_TRADES: Trade[] = [
    { _id: 't1', portfolioId: '1', symbol: 'AAPL', action: 'bought', shares: 50, pricePerShare: 150.0, totalAmount: 7500, executedAt: '2024-11-15T10:30:00Z' },
    { _id: 't2', portfolioId: '1', symbol: 'DANGCEM', action: 'bought', shares: 200, pricePerShare: 250.0, totalAmount: 50000, executedAt: '2024-12-01T09:00:00Z' },
    { _id: 't3', portfolioId: '1', symbol: 'TSLA', action: 'bought', shares: 20, pricePerShare: 260.0, totalAmount: 5200, executedAt: '2025-01-10T14:00:00Z' },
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

    const totalValue = SAMPLE_HOLDINGS.reduce((sum, h) => sum + (h.currentValue || 0), 0);
    const totalInvested = SAMPLE_HOLDINGS.reduce((sum, h) => sum + h.totalInvested, 0);
    const totalPL = totalValue - totalInvested;
    const totalPLPercent = totalInvested > 0 ? (totalPL / totalInvested) * 100 : 0;
    const isPositive = totalPL >= 0;

    React.useEffect(() => {
        analytics.screenView('PortfolioDetailScreen', { portfolioId });
    }, []);

    const handleDeleteHolding = (holding: Holding) => {
        Alert.alert(
            `Remove ${holding.symbol}?`,
            'This will remove this holding from your portfolio.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Remove', style: 'destructive', onPress: () => {
                        analytics.buttonTapped('remove_holding', 'PortfolioDetailScreen');
                    }
                },
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onGoBack} activeOpacity={0.7}>
                    <Text style={styles.backButton}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Main Portfolio</Text>
                <TouchableOpacity activeOpacity={0.7}>
                    <Text style={styles.editButton}>⋯</Text>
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
                        <Text style={[styles.plText, { color: isPositive ? Colors.success : Colors.error }]}>
                            {isPositive ? '▲' : '▼'} ₦{Math.abs(totalPL).toLocaleString('en-US', { minimumFractionDigits: 2 })}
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
                        <Text style={styles.sectionTitle}>Holdings ({SAMPLE_HOLDINGS.length})</Text>
                        <TouchableOpacity onPress={() => setShowAddHolding(true)} activeOpacity={0.7}>
                            <Text style={styles.addLink}>+ Add</Text>
                        </TouchableOpacity>
                    </View>

                    {SAMPLE_HOLDINGS.map((holding) => {
                        const holdingPositive = (holding.pl || 0) >= 0;
                        return (
                            <TouchableOpacity
                                key={holding._id}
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
                                            {holding.shares} shares · Avg ₦{holding.avgCostBasis.toFixed(2)}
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
                    })}
                </View>

                {/* ═══ Trade History ═══ */}
                <View style={styles.section}>
                    <TouchableOpacity
                        style={styles.sectionHeader}
                        onPress={() => setShowTrades(!showTrades)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.sectionTitle}>Trade History ({SAMPLE_TRADES.length})</Text>
                        <Text style={styles.toggleArrow}>{showTrades ? '▲' : '▼'}</Text>
                    </TouchableOpacity>

                    {showTrades && SAMPLE_TRADES.map((trade) => (
                        <View key={trade._id} style={styles.tradeRow}>
                            <View style={[
                                styles.tradeBadge,
                                { backgroundColor: trade.action === 'bought' ? Colors.successSoft : Colors.errorSoft },
                            ]}>
                                <Text style={[
                                    styles.tradeBadgeText,
                                    { color: trade.action === 'bought' ? Colors.success : Colors.error },
                                ]}>
                                    {trade.action === 'bought' ? 'BUY' : 'SELL'}
                                </Text>
                            </View>
                            <View style={styles.tradeInfo}>
                                <Text style={styles.tradeSymbol}>{trade.symbol}</Text>
                                <Text style={styles.tradeDate}>
                                    {new Date(trade.executedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                </Text>
                            </View>
                            <View style={styles.tradeRight}>
                                <Text style={styles.tradeShares}>{trade.shares} shares</Text>
                                <Text style={styles.tradeAmount}>₦{trade.totalAmount.toLocaleString()}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                <View style={{ height: 20 }} />
            </ScrollView>

            {/* ═══ Add Holding Modal ═══ */}
            {showAddHolding && (
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Add Holding</Text>
                        <Text style={styles.modalSubtext}>
                            Enter the stock symbol, number of shares, and your average cost per share.
                        </Text>

                        {['Symbol (e.g. AAPL)', 'Number of Shares', 'Avg Cost Per Share'].map((label, i) => (
                            <View key={i} style={styles.modalInputGroup}>
                                <Text style={styles.modalLabel}>{label}</Text>
                                <View style={styles.modalInput}>
                                    <Text style={styles.modalInputPlaceholder}>
                                        {i === 0 ? 'AAPL' : i === 1 ? '50' : '150.00'}
                                    </Text>
                                </View>
                            </View>
                        ))}

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={() => setShowAddHolding(false)}
                            >
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.saveBtn}
                                onPress={() => {
                                    analytics.holdingAdded('NEW');
                                    setShowAddHolding(false);
                                    Alert.alert('Success', 'Holding added to portfolio');
                                }}
                            >
                                <Text style={styles.saveBtnText}>Add Holding</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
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
    backButton: { fontFamily: FontFamily.bodyMedium, fontSize: 15, color: Colors.primary },
    headerTitle: { fontFamily: FontFamily.headingSemiBold, fontSize: 17, color: Colors.textPrimary },
    editButton: { fontFamily: FontFamily.heading, fontSize: 22, color: Colors.textSecondary },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 20 },

    // ═══ Value Card ═══
    valueCard: {
        backgroundColor: Colors.surface,
        borderRadius: 20,
        padding: 20,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: Colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    valueLabel: { fontFamily: FontFamily.body, fontSize: 13, color: Colors.textSecondary, marginBottom: 4 },
    valueAmount: { fontFamily: FontFamily.headingExtraBold, fontSize: 30, color: Colors.textPrimary, letterSpacing: -1 },
    plRow: { marginTop: 4, marginBottom: 12 },
    plText: { fontFamily: FontFamily.bodyMedium, fontSize: 13 },
    chartContainer: { marginHorizontal: -8, marginBottom: 8 },
    filterRow: { flexDirection: 'row', justifyContent: 'space-between' },
    filterChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
    filterChipActive: { backgroundColor: Colors.primarySoft },
    filterText: { fontFamily: FontFamily.bodyMedium, fontSize: 12, color: Colors.textMuted },
    filterTextActive: { color: Colors.primary, fontFamily: FontFamily.headingSemiBold },

    // ═══ Section ═══
    section: { marginBottom: 20 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
    sectionTitle: { fontFamily: FontFamily.headingSemiBold, fontSize: 17, color: Colors.textPrimary },
    addLink: { fontFamily: FontFamily.headingSemiBold, fontSize: 13, color: Colors.primary },
    toggleArrow: { fontFamily: FontFamily.body, fontSize: 12, color: Colors.textMuted },

    // ═══ Holding Row ═══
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
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    holdingIconText: { fontFamily: FontFamily.headingSemiBold, fontSize: 14, color: Colors.primary },
    holdingSymbol: { fontFamily: FontFamily.headingSemiBold, fontSize: 14, color: Colors.textPrimary },
    holdingShares: { fontFamily: FontFamily.body, fontSize: 11, color: Colors.textMuted, marginTop: 2 },
    holdingRight: { alignItems: 'flex-end' },
    holdingValue: { fontFamily: FontFamily.headingSemiBold, fontSize: 14, color: Colors.textPrimary },
    holdingPL: { fontFamily: FontFamily.bodyMedium, fontSize: 12, marginTop: 2 },

    // ═══ Trade Row ═══
    tradeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.divider,
    },
    tradeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginRight: 10 },
    tradeBadgeText: { fontFamily: FontFamily.headingSemiBold, fontSize: 10 },
    tradeInfo: { flex: 1 },
    tradeSymbol: { fontFamily: FontFamily.headingSemiBold, fontSize: 13, color: Colors.textPrimary },
    tradeDate: { fontFamily: FontFamily.body, fontSize: 11, color: Colors.textMuted, marginTop: 2 },
    tradeRight: { alignItems: 'flex-end' },
    tradeShares: { fontFamily: FontFamily.body, fontSize: 11, color: Colors.textMuted },
    tradeAmount: { fontFamily: FontFamily.headingSemiBold, fontSize: 13, color: Colors.textPrimary, marginTop: 2 },

    // ═══ Modal ═══
    modalOverlay: {
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'flex-end',
        zIndex: 100,
    },
    modalCard: {
        backgroundColor: Colors.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: 40,
    },
    modalTitle: { fontFamily: FontFamily.heading, fontSize: 20, color: Colors.textPrimary, marginBottom: 6 },
    modalSubtext: { fontFamily: FontFamily.body, fontSize: 13, color: Colors.textSecondary, lineHeight: 20, marginBottom: 16 },
    modalInputGroup: { marginBottom: 14 },
    modalLabel: { fontFamily: FontFamily.headingSemiBold, fontSize: 12, color: Colors.textBody, marginBottom: 6 },
    modalInput: {
        backgroundColor: Colors.warm50,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    modalInputPlaceholder: { fontFamily: FontFamily.body, fontSize: 15, color: Colors.textMuted },
    modalActions: { flexDirection: 'row', gap: 12, marginTop: 20 },
    cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 50, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
    cancelBtnText: { fontFamily: FontFamily.bodyMedium, fontSize: 14, color: Colors.textSecondary },
    saveBtn: { flex: 2, paddingVertical: 14, borderRadius: 50, backgroundColor: Colors.primary, alignItems: 'center' },
    saveBtnText: { fontFamily: FontFamily.headingSemiBold, fontSize: 14, color: '#FFFFFF' },
});
