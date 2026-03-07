// RecommendationCard - ML-powered stock recommendation with Ionicons
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../constants';

export interface Recommendation {
    symbol: string;
    name: string;
    action: 'buy' | 'hold' | 'sell' | 'strong_buy' | 'strong_sell';
    confidence: number;
    currentPrice: number;
    changePercent: number;
    reasoning?: string;
    beginnerExplanation?: {
        emoji: string;
        title: string;
        simple_explanation: string;
        what_it_means: string;
        money_advice: string;
        confidence_level: string;
        confidence_emoji: string;
    };
}

interface RecommendationCardProps {
    item: Recommendation;
    onPress?: (symbol: string) => void;
}

const ACTION_CONFIG = {
    strong_buy: { label: 'STRONG BUY', icon: 'trending-up' as const, color: Colors.success, bgColor: Colors.successSoft },
    buy: { label: 'BUY', icon: 'trending-up' as const, color: Colors.success, bgColor: Colors.successSoft },
    hold: { label: 'HOLD', icon: 'pause' as const, color: Colors.warning, bgColor: Colors.warningSoft },
    sell: { label: 'SELL', icon: 'trending-down' as const, color: Colors.error, bgColor: Colors.errorSoft },
    strong_sell: { label: 'STRONG_SELL', icon: 'trending-down' as const, color: Colors.error, bgColor: Colors.errorSoft },
};

export function RecommendationCard({ item, onPress }: RecommendationCardProps) {
    const config = ACTION_CONFIG[item.action] || ACTION_CONFIG['hold'];
    const isPositive = item.changePercent >= 0;

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => onPress?.(item.symbol)}
        >
            <View style={styles.topRow}>
                {/* Action Badge */}
                <View style={[styles.badge, { backgroundColor: config.bgColor }]}>
                    <Ionicons name={config.icon} size={12} color={config.color} style={{ marginRight: 4 }} />
                    <Text style={[styles.badgeText, { color: config.color }]}>
                        {config.label}
                    </Text>
                </View>

                {/* AI Confidence (Simple) */}
                {item.beginnerExplanation && (
                    <View style={styles.aiBadge}>
                        <Text style={styles.aiBadgeText}>{item.beginnerExplanation.confidence_emoji} AI</Text>
                    </View>
                )}
            </View>

            {/* Stock Symbol & Price */}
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
                <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.priceText}>
                        ${item.currentPrice.toFixed(2)}
                    </Text>
                </View>
            </View>

            {/* AI Teacher Section */}
            {item.beginnerExplanation ? (
                <View style={styles.teacherContainer}>
                    <Text style={styles.teacherTitle}>
                        {item.beginnerExplanation.emoji} {item.beginnerExplanation.title}
                    </Text>
                    <Text style={styles.teacherText} numberOfLines={2}>
                        {item.beginnerExplanation.simple_explanation}
                    </Text>
                    <View style={styles.teacherSubContainer}>
                        <Ionicons name="school-outline" size={12} color={Colors.primary} style={{ marginTop: 2, marginRight: 6 }} />
                        <Text style={styles.teacherSubText} numberOfLines={2}>
                            <Text style={{ fontFamily: FontFamily.headingSemiBold }}>Why: </Text>
                            {item.beginnerExplanation.what_it_means}
                        </Text>
                    </View>
                </View>
            ) : (
                <View style={styles.teacherContainer}>
                    <Text style={styles.teacherTitle}>🤖 AI Analysis</Text>
                    <Text style={styles.teacherText} numberOfLines={2}>
                        {item.reasoning || "Analyzing market signals..."}
                    </Text>
                </View>
            )}

        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        width: 280, // wide enough to fit teacher text cleanly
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
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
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
        width: 34,
        height: 34,
        borderRadius: 10,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    symbolLetter: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 15,
        color: Colors.primary,
    },
    symbolInfo: {
        flex: 1,
    },
    symbolText: {
        fontFamily: FontFamily.heading,
        fontSize: 15,
        color: Colors.textPrimary,
    },
    nameText: {
        fontFamily: FontFamily.body,
        fontSize: 12,
        color: Colors.textMuted,
        marginTop: 1,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    aiBadge: {
        backgroundColor: Colors.background,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.border
    },
    aiBadgeText: {
        fontFamily: FontFamily.bodySemiBold,
        fontSize: 10,
        color: Colors.textSecondary
    },
    priceText: {
        fontFamily: FontFamily.heading,
        fontSize: 17,
        color: Colors.textPrimary,
    },
    teacherContainer: {
        backgroundColor: Colors.background,
        borderRadius: 12,
        padding: 12,
        marginTop: 4,
    },
    teacherTitle: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 13,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    teacherText: {
        fontFamily: FontFamily.body,
        fontSize: 13,
        color: Colors.textSecondary,
        lineHeight: 18,
        marginBottom: 8,
    },
    teacherSubContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 8,
    },
    teacherSubText: {
        flex: 1,
        fontFamily: FontFamily.body,
        fontSize: 12,
        color: Colors.textSecondary,
        lineHeight: 16,
    },
});
