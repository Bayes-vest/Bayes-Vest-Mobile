// RecommendationCard - ML-powered stock recommendation
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, FontFamily } from '../constants';

export interface Recommendation {
    symbol: string;
    name: string;
    action: 'buy' | 'hold' | 'sell';
    confidence: number;
    currentPrice: number;
    changePercent: number;
    reasoning?: string;
}

interface RecommendationCardProps {
    item: Recommendation;
    onPress?: (symbol: string) => void;
}

const ACTION_CONFIG = {
    buy: { label: '📈 BUY', color: Colors.success, bgColor: Colors.successSoft },
    hold: { label: '⏸ HOLD', color: Colors.warning, bgColor: Colors.warningSoft },
    sell: { label: '📉 SELL', color: Colors.error, bgColor: Colors.errorSoft },
};

export function RecommendationCard({ item, onPress }: RecommendationCardProps) {
    const config = ACTION_CONFIG[item.action];
    const isPositive = item.changePercent >= 0;

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => onPress?.(item.symbol)}
        >
            {/* Action Badge */}
            <View style={[styles.badge, { backgroundColor: config.bgColor }]}>
                <Text style={[styles.badgeText, { color: config.color }]}>
                    {config.label}
                </Text>
            </View>

            {/* Stock Symbol */}
            <View style={styles.symbolRow}>
                <View style={styles.symbolCircle}>
                    <Text style={styles.symbolLetter}>
                        {item.symbol.charAt(0)}
                    </Text>
                </View>
                <View style={styles.symbolInfo}>
                    <Text style={styles.symbolText}>{item.symbol}</Text>
                    <Text style={styles.nameText} numberOfLines={1}>
                        {item.name}
                    </Text>
                </View>
            </View>

            {/* Price + Change */}
            <View style={styles.priceRow}>
                <Text style={styles.priceText}>
                    ${item.currentPrice.toFixed(2)}
                </Text>
                <Text
                    style={[
                        styles.changeText,
                        { color: isPositive ? Colors.success : Colors.error },
                    ]}
                >
                    {isPositive ? '+' : ''}
                    {item.changePercent.toFixed(1)}%
                </Text>
            </View>

            {/* Confidence Bar */}
            <View style={styles.confidenceContainer}>
                <Text style={styles.confidenceLabel}>Confidence</Text>
                <View style={styles.confidenceBarBg}>
                    <View
                        style={[
                            styles.confidenceBarFill,
                            {
                                width: `${item.confidence}%`,
                                backgroundColor: config.color,
                            },
                        ]}
                    />
                </View>
                <Text style={[styles.confidenceValue, { color: config.color }]}>
                    {item.confidence}%
                </Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        width: 170,
        marginRight: 12,
        borderWidth: 1,
        borderColor: Colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    badge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        marginBottom: 12,
    },
    badgeText: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 11,
        letterSpacing: 0.3,
    },
    symbolRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    symbolCircle: {
        width: 32,
        height: 32,
        borderRadius: 10,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    symbolLetter: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 14,
        color: Colors.primary,
    },
    symbolInfo: {
        flex: 1,
    },
    symbolText: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 14,
        color: Colors.textPrimary,
    },
    nameText: {
        fontFamily: FontFamily.body,
        fontSize: 11,
        color: Colors.textMuted,
        marginTop: 1,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    priceText: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 16,
        color: Colors.textPrimary,
    },
    changeText: {
        fontFamily: FontFamily.bodyMedium,
        fontSize: 12,
    },
    confidenceContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    confidenceLabel: {
        fontFamily: FontFamily.body,
        fontSize: 10,
        color: Colors.textMuted,
        marginRight: 6,
    },
    confidenceBarBg: {
        flex: 1,
        height: 4,
        backgroundColor: Colors.border,
        borderRadius: 2,
        overflow: 'hidden',
    },
    confidenceBarFill: {
        height: 4,
        borderRadius: 2,
    },
    confidenceValue: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 10,
        marginLeft: 6,
    },
});
