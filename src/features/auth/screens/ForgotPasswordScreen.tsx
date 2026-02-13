import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { Colors, FontFamily } from '../../../shared/constants';

interface ForgotPasswordScreenProps {
    onSubmit: (email: string) => void;
    onGoBack: () => void;
    loading?: boolean;
}

export function ForgotPasswordScreen({ onSubmit, onGoBack, loading = false }: ForgotPasswordScreenProps) {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = () => {
        if (loading) return;
        if (!email.trim()) { setError('Email is required'); return; }
        if (!/\S+@\S+\.\S+/.test(email)) { setError('Enter a valid email address'); return; }
        setError('');
        onSubmit(email);
    };

    const isDisabled = !email || loading;

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <TouchableOpacity onPress={onGoBack} style={styles.backButton} disabled={loading}>
                        <Text style={styles.backText}>← Back</Text>
                    </TouchableOpacity>

                    <View style={styles.header}>
                        <View style={styles.iconCircle}>
                            <Text style={styles.icon}>🔑</Text>
                        </View>
                        <Text style={styles.title}>Forgot your{'\n'}password?</Text>
                        <Text style={styles.subtitle}>
                            No worries! Enter the email address associated with your account and we'll send you a reset code.
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Email Address</Text>
                            <TextInput
                                style={[styles.input, error ? styles.inputError : null]}
                                placeholder="john@example.com"
                                placeholderTextColor={Colors.textMuted}
                                value={email}
                                onChangeText={(t) => { setEmail(t); setError(''); }}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoFocus
                                editable={!loading}
                            />
                            {error ? <Text style={styles.errorText}>{error}</Text> : null}
                        </View>
                    </View>

                    <TouchableOpacity
                        style={[styles.primaryButton, isDisabled && styles.primaryButtonDisabled]}
                        onPress={handleSubmit}
                        activeOpacity={0.85}
                        disabled={isDisabled}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" size="small" />
                        ) : (
                            <Text style={styles.primaryButtonText}>Send Reset Code</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={onGoBack} style={styles.switchLink} disabled={loading}>
                        <Text style={styles.switchText}>
                            Remember your password? <Text style={styles.switchBold}>Log in</Text>
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },
    backButton: { paddingTop: 16, paddingBottom: 8 },
    backText: { fontFamily: FontFamily.bodyMedium, fontSize: 15, color: Colors.primary },
    header: { paddingTop: 16, marginBottom: 32 },
    iconCircle: { width: 64, height: 64, borderRadius: 20, backgroundColor: '#EEF0FF', justifyContent: 'center' as const, alignItems: 'center' as const, marginBottom: 20 },
    icon: { fontSize: 28 },
    title: { fontFamily: FontFamily.heading, fontSize: 32, color: Colors.textPrimary, lineHeight: 40, letterSpacing: -0.5 },
    subtitle: { fontFamily: FontFamily.body, fontSize: 15, color: Colors.textSecondary, marginTop: 10, lineHeight: 24 },
    form: { marginBottom: 28 },
    inputGroup: { marginBottom: 20 },
    label: { fontFamily: FontFamily.headingSemiBold, fontSize: 13, color: Colors.textBody, marginBottom: 8, letterSpacing: 0.2 },
    input: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontFamily: FontFamily.body, fontSize: 15, color: Colors.textPrimary },
    inputError: { borderColor: Colors.error },
    errorText: { fontFamily: FontFamily.body, fontSize: 12, color: Colors.error, marginTop: 4 },
    primaryButton: { backgroundColor: Colors.primary, paddingVertical: 16, borderRadius: 50, alignItems: 'center' as const, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 6, minHeight: 52 },
    primaryButtonDisabled: { opacity: 0.5, shadowOpacity: 0 },
    primaryButtonText: { fontFamily: FontFamily.headingSemiBold, fontSize: 16, color: '#FFFFFF' },
    switchLink: { alignItems: 'center' as const, paddingVertical: 20 },
    switchText: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textSecondary },
    switchBold: { fontFamily: FontFamily.headingSemiBold, color: Colors.primary },
});
