import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../../../shared/constants';
import { userService } from '../../../shared/services/userService';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../shared/types';
import { analytics } from '../../../shared/services/analytics';

type Props = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'PersonalityTest'>;
};

const RISK_OPTIONS = [
    { value: 'conservative', label: 'Conservative', desc: 'Prioritize preserving money over high returns.' },
    { value: 'moderate', label: 'Moderate', desc: 'A balance of growth and safety.' },
    { value: 'aggressive', label: 'Aggressive', desc: 'Maximize returns, willing to accept higher risk.' },
    { value: 'very_aggressive', label: 'Very Aggressive', desc: 'Maximum growth, high risk tolerance.' }
];

const HORIZON_OPTIONS = [
    { value: 180, label: 'Short Term (6 months)', desc: 'Need access to funds soon.' },
    { value: 365, label: 'Medium Term (1 year)', desc: 'Planning for the near future.' },
    { value: 1825, label: 'Long Term (5+ years)', desc: 'Investing for retirement or long-term wealth.' }
];

const GOAL_OPTIONS = [
    { value: 'growth', label: 'Capital Growth', icon: 'trending-up' },
    { value: 'income', label: 'Dividend Income', icon: 'cash-outline' },
    { value: 'preservation', label: 'Wealth Preservation', icon: 'shield-checkmark-outline' }
];

export function PersonalityTestScreen({ navigation }: Props) {
    const [step, setStep] = useState(1);
    const [riskProfile, setRiskProfile] = useState<string | null>(null);
    const [horizon, setHorizon] = useState<number | null>(null);
    const [goals, setGoals] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    const handleNext = () => setStep(step + 1);
    const handleBack = () => {
        if (step > 1) setStep(step - 1);
        else navigation.goBack();
    };

    const toggleGoal = (goal: string) => {
        if (goals.includes(goal)) {
            setGoals(goals.filter(g => g !== goal));
        } else {
            setGoals([...goals, goal]);
        }
    };

    const handleSave = async () => {
        if (!riskProfile || !horizon || goals.length === 0) return;

        try {
            setLoading(true);
            const response = await userService.updatePersonality({
                riskProfile: riskProfile as any,
                investmentHorizonDays: horizon,
                investmentGoals: goals
            });

            if (response?.success || response?.data) {
                analytics.buttonTapped('save_personality', 'PersonalityTestScreen');
                Alert.alert('Success', 'Your AI Advisor profile has been updated.', [
                    { text: 'OK', onPress: () => navigation.goBack() }
                ]);
            }
        } catch (error) {
            Alert.alert('Error', 'Could not save your preferences. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Advisor Setup ({step}/3)</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
                <View style={[styles.progressBar, { width: `${(step / 3) * 100}%` }]} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {step === 1 && (
                    <View style={styles.stepContainer}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="speedometer-outline" size={32} color={Colors.primary} />
                        </View>
                        <Text style={styles.title}>What is your risk tolerance?</Text>
                        <Text style={styles.subtitle}>This helps us tailor stock recommendations.</Text>

                        {RISK_OPTIONS.map((opt) => (
                            <TouchableOpacity
                                key={opt.value}
                                style={[styles.optionCard, riskProfile === opt.value && styles.optionCardActive]}
                                onPress={() => setRiskProfile(opt.value)}
                            >
                                <View style={styles.optionTextContainer}>
                                    <Text style={[styles.optionTitle, riskProfile === opt.value && styles.optionTitleActive]}>
                                        {opt.label}
                                    </Text>
                                    <Text style={[styles.optionDesc, riskProfile === opt.value && styles.optionDescActive]}>
                                        {opt.desc}
                                    </Text>
                                </View>
                                <View style={[styles.radio, riskProfile === opt.value && styles.radioActive]}>
                                    {riskProfile === opt.value && <View style={styles.radioInner} />}
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {step === 2 && (
                    <View style={styles.stepContainer}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="calendar-outline" size={32} color={Colors.primary} />
                        </View>
                        <Text style={styles.title}>What is your time horizon?</Text>
                        <Text style={styles.subtitle}>How long do you plan to hold your investments?</Text>

                        {HORIZON_OPTIONS.map((opt) => (
                            <TouchableOpacity
                                key={opt.value}
                                style={[styles.optionCard, horizon === opt.value && styles.optionCardActive]}
                                onPress={() => setHorizon(opt.value)}
                            >
                                <View style={styles.optionTextContainer}>
                                    <Text style={[styles.optionTitle, horizon === opt.value && styles.optionTitleActive]}>
                                        {opt.label}
                                    </Text>
                                    <Text style={[styles.optionDesc, horizon === opt.value && styles.optionDescActive]}>
                                        {opt.desc}
                                    </Text>
                                </View>
                                <View style={[styles.radio, horizon === opt.value && styles.radioActive]}>
                                    {horizon === opt.value && <View style={styles.radioInner} />}
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {step === 3 && (
                    <View style={styles.stepContainer}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="flag-outline" size={32} color={Colors.primary} />
                        </View>
                        <Text style={styles.title}>What are your goals?</Text>
                        <Text style={styles.subtitle}>Select all that apply.</Text>

                        {GOAL_OPTIONS.map((opt) => {
                            const isActive = goals.includes(opt.value);
                            return (
                                <TouchableOpacity
                                    key={opt.value}
                                    style={[styles.optionCard, isActive && styles.optionCardActive]}
                                    onPress={() => toggleGoal(opt.value)}
                                >
                                    <View style={[styles.iconBox, isActive && { backgroundColor: '#FFFFFF20' }]}>
                                        <Ionicons name={opt.icon as any} size={22} color={isActive ? Colors.primary : Colors.textMuted} />
                                    </View>
                                    <View style={styles.optionTextContainer}>
                                        <Text style={[styles.optionTitle, isActive && styles.optionTitleActive]}>
                                            {opt.label}
                                        </Text>
                                    </View>
                                    <View style={[styles.checkbox, isActive && styles.checkboxActive]}>
                                        {isActive && <Ionicons name="checkmark" size={14} color="#FFF" />}
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}
            </ScrollView>

            <View style={styles.footer}>
                {step < 3 ? (
                    <TouchableOpacity
                        style={[styles.primaryButton, (!riskProfile && step === 1 || !horizon && step === 2) && styles.primaryButtonDisabled]}
                        onPress={handleNext}
                        disabled={(!riskProfile && step === 1) || (!horizon && step === 2)}
                    >
                        <Text style={styles.primaryButtonText}>Continue</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[styles.primaryButton, goals.length === 0 && styles.primaryButtonDisabled]}
                        onPress={handleSave}
                        disabled={goals.length === 0 || loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.primaryButtonText}>Finish Setup</Text>
                        )}
                    </TouchableOpacity>
                )}
            </View>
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
        paddingBottom: 12,
    },
    backButton: { width: 40, height: 40, justifyContent: 'center' },
    headerTitle: { fontFamily: FontFamily.headingSemiBold, fontSize: 18, color: Colors.textPrimary },
    progressContainer: { height: 4, backgroundColor: Colors.border, width: '100%' },
    progressBar: { height: '100%', backgroundColor: Colors.primary },
    content: { padding: 24 },
    stepContainer: { flex: 1 },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    title: { fontFamily: FontFamily.heading, fontSize: 26, color: Colors.textPrimary, marginBottom: 8 },
    subtitle: { fontFamily: FontFamily.body, fontSize: 16, color: Colors.textSecondary, marginBottom: 32 },

    optionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 18,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
        marginBottom: 12,
    },
    optionCardActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.primarySoft,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    optionTextContainer: { flex: 1 },
    optionTitle: { fontFamily: FontFamily.headingSemiBold, fontSize: 16, color: Colors.textPrimary, marginBottom: 4 },
    optionTitleActive: { color: Colors.primary },
    optionDesc: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textMuted },
    optionDescActive: { color: Colors.textSecondary },

    radio: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: Colors.border,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 12,
    },
    radioActive: { borderColor: Colors.primary },
    radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },

    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: Colors.border,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 12,
    },
    checkboxActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },

    footer: { padding: 24, paddingBottom: 40, borderTopWidth: 1, borderTopColor: Colors.border },
    primaryButton: {
        height: 56,
        backgroundColor: Colors.primary,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
    },
    primaryButtonDisabled: { backgroundColor: Colors.border },
    primaryButtonText: { fontFamily: FontFamily.headingSemiBold, fontSize: 16, color: '#FFFFFF' }
});
