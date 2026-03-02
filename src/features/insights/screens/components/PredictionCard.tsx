import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../../../../shared/constants';

interface Props {
    prediction: any;
    onPress: (symbol: string) => void;
}

export function PredictionCard({ prediction, onPress }: Props) {
    if (!prediction) return null;

    const sym = prediction.symbol;
    const rec = prediction.recommendation;
    const currPrice = prediction.current_price?.current_price || 0;
    const action = rec?.action || 'HOLD';
    const explanation = rec?.beginner_explanation?.simple_explanation || rec?.reasoning || '';
    const emoji = rec?.beginner_explanation?.emoji || '📊';

    let color: string = Colors.textMuted;
    if (action.toLowerCase() === 'buy') color = Colors.success;
    if (action.toLowerCase() === 'hold') color = Colors.warning;
    if (action.toLowerCase() === 'sell') color = Colors.error;

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => onPress(sym)}
        >
            <View style={styles.cardHeader}>
                <View style={styles.symbolRow}>
                    <Text style={styles.emojiText}>{emoji}</Text>
                    <View>
                        <Text style={styles.symbolText}>{sym}</Text>
                        <Text style={styles.priceText}>${currPrice.toFixed(2)}</Text>
                    </View>
                </View>
                <View style={[styles.badge, { backgroundColor: `${color}15` }]}>
                    <Text style={[styles.badgeText, { color }]}>{action.toUpperCase()}</Text>
                </View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.explanationText} numberOfLines={2}>{explanation}</Text>

            <View style={styles.footerRow}>
                <Text style={styles.readMoreText}>View AI Analysis</Text>
                <Ionicons name="arrow-forward" size={14} color={Colors.primary} />
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: Colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    symbolRow: { flexDirection: 'row', alignItems: 'center' },
    emojiText: { fontSize: 24, marginRight: 12 },
    symbolText: { fontFamily: FontFamily.headingSemiBold, fontSize: 16, color: Colors.textPrimary },
    priceText: { fontFamily: FontFamily.body, fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    badgeText: { fontFamily: FontFamily.headingSemiBold, fontSize: 11, letterSpacing: 0.5 },
    divider: { height: 1, backgroundColor: Colors.border, marginBottom: 12 },
    explanationText: { fontFamily: FontFamily.bodyMedium, fontSize: 14, color: Colors.textSecondary, lineHeight: 20, marginBottom: 16 },
    footerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
    readMoreText: { fontFamily: FontFamily.bodySemiBold, fontSize: 13, color: Colors.primary, marginRight: 4 }
});
