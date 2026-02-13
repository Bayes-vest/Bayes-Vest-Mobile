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

interface LoginScreenProps {
    onLogin: (data: { email: string; password: string }) => void;
    onGoToSignUp: () => void;
    onForgotPassword: () => void;
    loading?: boolean;
}

export function LoginScreen({ onLogin, onGoToSignUp, onForgotPassword, loading = false }: LoginScreenProps) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!email.trim()) newErrors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Enter a valid email';
        if (!password) newErrors.password = 'Password is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!loading && validate()) {
            onLogin({ email, password });
        }
    };

    const isFormFilled = email && password;
    const isDisabled = !isFormFilled || loading;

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
                    <View style={styles.header}>
                        <Text style={styles.title}>Welcome{'\n'}back</Text>
                        <Text style={styles.subtitle}>
                            Log in to continue tracking your portfolio
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                style={[styles.input, errors.email && styles.inputError]}
                                placeholder="john@example.com"
                                placeholderTextColor={Colors.textMuted}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                editable={!loading}
                            />
                            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                        </View>

                        <View style={styles.inputGroup}>
                            <View style={styles.labelRow}>
                                <Text style={styles.label}>Password</Text>
                                <TouchableOpacity onPress={onForgotPassword} disabled={loading}>
                                    <Text style={styles.forgotText}>Forgot password?</Text>
                                </TouchableOpacity>
                            </View>
                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={[styles.input, styles.passwordInput, errors.password && styles.inputError]}
                                    placeholder="Enter your password"
                                    placeholderTextColor={Colors.textMuted}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                    editable={!loading}
                                />
                                <TouchableOpacity
                                    style={styles.eyeButton}
                                    onPress={() => setShowPassword(!showPassword)}
                                >
                                    <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
                                </TouchableOpacity>
                            </View>
                            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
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
                            <Text style={styles.primaryButtonText}>Log In</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={onGoToSignUp} style={styles.switchLink} disabled={loading}>
                        <Text style={styles.switchText}>
                            Don't have an account? <Text style={styles.switchBold}>Sign up</Text>
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scrollContent: { paddingHorizontal: 24, paddingBottom: 40, flexGrow: 1 },
    header: { paddingTop: 48, marginBottom: 40 },
    title: { fontFamily: FontFamily.heading, fontSize: 32, color: Colors.textPrimary, lineHeight: 40, letterSpacing: -0.5 },
    subtitle: { fontFamily: FontFamily.body, fontSize: 15, color: Colors.textSecondary, marginTop: 8, lineHeight: 22 },
    form: { marginBottom: 32 },
    inputGroup: { marginBottom: 20 },
    labelRow: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, marginBottom: 8 },
    label: { fontFamily: FontFamily.headingSemiBold, fontSize: 13, color: Colors.textBody, letterSpacing: 0.2 },
    forgotText: { fontFamily: FontFamily.bodyMedium, fontSize: 13, color: Colors.primary },
    input: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontFamily: FontFamily.body, fontSize: 15, color: Colors.textPrimary },
    inputError: { borderColor: Colors.error },
    passwordContainer: { position: 'relative' as const },
    passwordInput: { paddingRight: 50 },
    eyeButton: { position: 'absolute' as const, right: 16, top: 14 },
    eyeIcon: { fontSize: 18 },
    errorText: { fontFamily: FontFamily.body, fontSize: 12, color: Colors.error, marginTop: 4 },
    primaryButton: { backgroundColor: Colors.primary, paddingVertical: 16, borderRadius: 50, alignItems: 'center' as const, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 6, minHeight: 52 },
    primaryButtonDisabled: { opacity: 0.5, shadowOpacity: 0 },
    primaryButtonText: { fontFamily: FontFamily.headingSemiBold, fontSize: 16, color: '#FFFFFF' },
    switchLink: { alignItems: 'center' as const, paddingVertical: 20 },
    switchText: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textSecondary },
    switchBold: { fontFamily: FontFamily.headingSemiBold, color: Colors.primary },
});
