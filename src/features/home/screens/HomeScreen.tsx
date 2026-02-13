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

const { width } = Dimensions.get('window');

interface HomeScreenProps {
    userName?: string;
    onLogout: () => void;
}

export function HomeScreen({ userName = 'Investor', onLogout }: HomeScreenProps) {
    const [greeting, setGreeting] = useState('Good morning');

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour < 12) setGreeting('Good morning');
        else if (hour < 17) setGreeting('Good afternoon');
        else setGreeting('Good evening');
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

                {/* Portfolio Card */}
                <View style={styles.portfolioCard}>
                    <View style={styles.portfolioHeader}>
                        <Text style={styles.portfolioLabel}>Total Portfolio Value</Text>
                        <View style={styles.changeBadge}>
                            <Text style={styles.changeText}>+0.00%</Text>
                        </View>
                    </View>
                    <Text style={styles.portfolioValue}>₦0.00</Text>
                    <Text style={styles.portfolioSubtext}>Start investing to see your gains</Text>

                    <View style={styles.portfolioActions}>
                        <TouchableOpacity style={styles.actionButton}>
                            <Text style={styles.actionIcon}>💰</Text>
                            <Text style={styles.actionLabel}>Deposit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionButton}>
                            <Text style={styles.actionIcon}>📊</Text>
                            <Text style={styles.actionLabel}>Invest</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionButton}>
                            <Text style={styles.actionIcon}>🔄</Text>
                            <Text style={styles.actionLabel}>Transfer</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionButton}>
                            <Text style={styles.actionIcon}>📈</Text>
                            <Text style={styles.actionLabel}>Predict</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Watchlist Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Watchlist</Text>
                        <TouchableOpacity>
                            <Text style={styles.seeAll}>See All →</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyIcon}>👀</Text>
                        <Text style={styles.emptyTitle}>No stocks watched yet</Text>
                        <Text style={styles.emptySubtext}>
                            Add stocks to your watchlist to track their performance
                        </Text>
                        <TouchableOpacity style={styles.emptyButton}>
                            <Text style={styles.emptyButtonText}>+ Add Stock</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Market Movers */}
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

                {/* AI Insights */}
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
                <TouchableOpacity style={styles.logoutButton} onPress={onLogout} activeOpacity={0.7}>
                    <Text style={styles.logoutText}>Log Out</Text>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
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
    },

    // Header
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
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

    // Portfolio Card
    portfolioCard: {
        backgroundColor: Colors.surface,
        borderRadius: 20,
        padding: 24,
        marginBottom: 28,
        shadowColor: Colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 3,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    portfolioHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    portfolioLabel: {
        fontFamily: FontFamily.body,
        fontSize: 13,
        color: Colors.textSecondary,
        letterSpacing: 0.3,
    },
    changeBadge: {
        backgroundColor: Colors.successSoft,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    changeText: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 12,
        color: Colors.success,
    },
    portfolioValue: {
        fontFamily: FontFamily.heading,
        fontSize: 36,
        color: Colors.textPrimary,
        marginBottom: 4,
        letterSpacing: -1,
    },
    portfolioSubtext: {
        fontFamily: FontFamily.body,
        fontSize: 13,
        color: Colors.textMuted,
        marginBottom: 20,
    },
    portfolioActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    actionButton: {
        alignItems: 'center',
        flex: 1,
    },
    actionIcon: {
        fontSize: 24,
        marginBottom: 6,
    },
    actionLabel: {
        fontFamily: FontFamily.bodyMedium,
        fontSize: 12,
        color: Colors.textBody,
    },

    // Sections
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

    // Empty State
    emptyCard: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 28,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    emptyIcon: {
        fontSize: 36,
        marginBottom: 12,
    },
    emptyTitle: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 15,
        color: Colors.textPrimary,
        marginBottom: 6,
    },
    emptySubtext: {
        fontFamily: FontFamily.body,
        fontSize: 13,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 16,
    },
    emptyButton: {
        backgroundColor: Colors.primarySoft,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 50,
    },
    emptyButtonText: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 13,
        color: Colors.primary,
    },

    // Market Movers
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

    // Insight Card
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

    // Logout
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
