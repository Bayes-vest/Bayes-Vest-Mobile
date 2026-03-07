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

// 1. Age Range
const AGE_OPTIONS = [
    { value: '18-24', label: '18 - 24 (Starting out)' },
    { value: '25-34', label: '25 - 34 (Building career)' },
    { value: '35-44', label: '35 - 44 (Established)' },
    { value: '45-54', label: '45 - 54 (Peak earning)' },
    { value: '55+', label: '55+ (Nearing retirement)' }
];

// 2. Salary Range
const SALARY_OPTIONS = [
    { value: 'under-50k', label: 'Under $50,000 / yr' },
    { value: '50k-100k', label: '$50k - $100k / yr' },
    { value: '100k-250k', label: '$100k - $250k / yr' },
    { value: 'over-250k', label: 'Over $250k / yr' }
];

// 3. Income Sources
const INCOME_OPTIONS = [
    { value: 'salary', label: 'Full-time Salary', icon: 'briefcase-outline' },
    { value: 'business', label: 'Business Owner', icon: 'business-outline' },
    { value: 'freelance', label: 'Freelance / Gig', icon: 'laptop-outline' },
    { value: 'investments', label: 'Other Investments', icon: 'trending-up-outline' }
];

// 4. Wealth Bracket / Goal
const WEALTH_OPTIONS = [
    { value: 'growing', label: 'Trying to grow my savings', desc: 'Focus on aggressive long-term growth.' },
    { value: 'preserving', label: 'Want to protect what I have', desc: 'Focus on safety and stability.' },
    { value: 'income', label: 'Need extra cash flow', desc: 'Focus on dividends and steady payouts.' }
];

// 5. Risk Scenarios (Plain English)
const RISK_SCENARIO_OPTIONS = [
    { value: 'conservative', label: "I'd panic and sell.", desc: "You prefer safety. You don't want to lose any money, even if it means smaller gains." },
    { value: 'moderate', label: "I'd be nervous, but hold.", desc: "You want decent growth but with some safety nets." },
    { value: 'aggressive', label: "I'd see it as a chance to buy more!", desc: "You embrace volatility for the chance of big rewards." }
];

export function PersonalityTestScreen({ navigation }: Props) {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // State Variables
    const [ageRange, setAgeRange] = useState<string | null>(null);
    const [salaryRange, setSalaryRange] = useState<string | null>(null);
    const [incomeSources, setIncomeSources] = useState<string[]>([]);
    const [wealthBracket, setWealthBracket] = useState<string | null>(null);
    const [riskAbility, setRiskAbility] = useState<string | null>(null);

    const handleNext = () => setStep(step + 1);
    const handleBack = () => {
        if (step > 1) setStep(step - 1);
        else navigation.goBack();
    };

    const toggleIncomeSource = (source: string) => {
        if (incomeSources.includes(source)) {
            setIncomeSources(incomeSources.filter(s => s !== source));
        } else {
            setIncomeSources([...incomeSources, source]);
        }
    };

    const handleSave = async () => {
        if (!ageRange || !salaryRange || incomeSources.length === 0 || !wealthBracket || !riskAbility) return;

        try {
            setLoading(true);
            const response = await userService.updatePersonality({
                ageRange,
                salaryRange,
                incomeSources,
                wealthBracket,
                riskAbility,
                riskProfile: riskAbility as any, // mapping for backwards compatibility
            });

            if (response?.success || response?.data) {
                analytics.buttonTapped('save_personality', 'PersonalityTestScreen');
                Alert.alert('Perfect!', "Your AI Co-Pilot is now tailored specifically to your life.", [
                    { text: 'Start Exploring', onPress: () => navigation.goBack() }
                ]);
            }
        } catch (error) {
            Alert.alert('Error', 'Could not save your profile. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const renderRadioOptions = (options: any[], selectedValue: string | null, onSelect: (val: string) => void) => {
        return options.map((opt) => (
            <TouchableOpacity
                key={opt.value}
                style={[styles.optionCard, selectedValue === opt.value && styles.optionCardActive]}
                onPress={() => onSelect(opt.value)}
            >
                <View style={styles.optionTextContainer}>
                    <Text style={[styles.optionTitle, selectedValue === opt.value && styles.optionTitleActive]}>
                        {opt.label}
                    </Text>
                    {opt.desc && (
                        <Text style={[styles.optionDesc, selectedValue === opt.value && styles.optionDescActive]}>
                            {opt.desc}
                        </Text>
                    )}
                </View>
                <View style={[styles.radio, selectedValue === opt.value && styles.radioActive]}>
                    {selectedValue === opt.value && <View style={styles.radioInner} />}
                </View>
            </TouchableOpacity>
        ));
    };

    const isNextDisabled = () => {
        if (step === 1 && !ageRange) return true;
        if (step === 2 && !salaryRange) return true;
        if (step === 3 && incomeSources.length === 0) return true;
        if (step === 4 && !wealthBracket) return true;
        if (step === 5 && !riskAbility) return true;
        return false;
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>AI Setup ({step}/5)</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
                <View style={[styles.progressBar, { width: `${(step / 5) * 100}%` }]} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {step === 1 && (
                    <View style={styles.stepContainer}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="person-outline" size={32} color={Colors.primary} />
                        </View>
                        <Text style={styles.title}>Let's talk about you.</Text>
                        <Text style={styles.subtitle}>Our AI needs some context to give you the perfect advice. First, what's your age?</Text>
                        {renderRadioOptions(AGE_OPTIONS, ageRange, setAgeRange)}
                    </View>
                )}

                {step === 2 && (
                    <View style={styles.stepContainer}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="cash-outline" size={32} color={Colors.primary} />
                        </View>
                        <Text style={styles.title}>What does your income look like right now?</Text>
                        <Text style={styles.subtitle}>This helps us figure out how much buffer you have.</Text>
                        {renderRadioOptions(SALARY_OPTIONS, salaryRange, setSalaryRange)}
                    </View>
                )}

                {step === 3 && (
                    <View style={styles.stepContainer}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="wallet-outline" size={32} color={Colors.primary} />
                        </View>
                        <Text style={styles.title}>Where does this income come from?</Text>
                        <Text style={styles.subtitle}>Select all that apply.</Text>

                        {INCOME_OPTIONS.map((opt) => {
                            const isActive = incomeSources.includes(opt.value);
                            return (
                                <TouchableOpacity
                                    key={opt.value}
                                    style={[styles.optionCard, isActive && styles.optionCardActive]}
                                    onPress={() => toggleIncomeSource(opt.value)}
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

                {step === 4 && (
                    <View style={styles.stepContainer}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="trending-up-outline" size={32} color={Colors.primary} />
                        </View>
                        <Text style={styles.title}>What's the main goal?</Text>
                        <Text style={styles.subtitle}>Are we swinging for the fences or playing it safe?</Text>
                        {renderRadioOptions(WEALTH_OPTIONS, wealthBracket, setWealthBracket)}
                    </View>
                )}

                {step === 5 && (
                    <View style={styles.stepContainer}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="warning-outline" size={32} color={Colors.primary} />
                        </View>
                        <Text style={styles.title}>Imagine the market drops 20% tomorrow.</Text>
                        <Text style={styles.subtitle}>What is your gut reaction?</Text>
                        {renderRadioOptions(RISK_SCENARIO_OPTIONS, riskAbility, setRiskAbility)}
                    </View>
                )}
            </ScrollView>

            <View style={styles.footer}>
                {step < 5 ? (
                    <TouchableOpacity
                        style={[styles.primaryButton, isNextDisabled() && styles.primaryButtonDisabled]}
                        onPress={handleNext}
                        disabled={isNextDisabled()}
                    >
                        <Text style={styles.primaryButtonText}>Continue</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[styles.primaryButton, isNextDisabled() && styles.primaryButtonDisabled]}
                        onPress={handleSave}
                        disabled={isNextDisabled() || loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.primaryButtonText}>Finish AI Setup</Text>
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
    content: { padding: 24, paddingBottom: 60 },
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
    subtitle: { fontFamily: FontFamily.body, fontSize: 16, color: Colors.textSecondary, marginBottom: 32, lineHeight: 22 },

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
