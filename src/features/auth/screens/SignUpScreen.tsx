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

interface SignUpScreenProps {
    onSignUp: (data: { fullName: string; email: string; password: string }) => void;
    onGoToLogin: () => void;
    loading?: boolean;
}

export function SignUpScreen({ onSignUp, onGoToLogin, loading = false }: SignUpScreenProps) {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!fullName.trim()) newErrors.fullName = 'Full name is required';
        if (!email.trim()) newErrors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Enter a valid email';
        if (!password) newErrors.password = 'Password is required';
        else if (password.length < 8) newErrors.password = 'Minimum 8 characters';
        if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords don\'t match';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!loading && validate()) {
            onSignUp({ fullName, email, password });
        }
    };

    const isFormFilled = fullName && email && password && confirmPassword;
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
                        <Text style={styles.title}>Create your{'\n'}account</Text>
                        <Text style={styles.subtitle}>
                            Start your smarter investing journey with BayesVest
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Full Name</Text>
                            <TextInput
                                style={[styles.input, errors.fullName && styles.inputError]}
                                placeholder="John Doe"
                                placeholderTextColor={Colors.textMuted}
                                value={fullName}
                                onChangeText={setFullName}
                                autoCapitalize="words"
                                editable={!loading}
                            />
                            {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}
                        </View>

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
                            <Text style={styles.label}>Password</Text>
                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={[styles.input, styles.passwordInput, errors.password && styles.inputError]}
                                    placeholder="Min. 8 characters"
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

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Confirm Password</Text>
                            <TextInput
                                style={[styles.input, errors.confirmPassword && styles.inputError]}
                                placeholder="Re-enter your password"
                                placeholderTextColor={Colors.textMuted}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry={!showPassword}
                                editable={!loading}
                            />
                            {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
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
                            <Text style={styles.primaryButtonText}>Create Account</Text>
                        )}
                    </TouchableOpacity>

                    <Text style={styles.termsText}>
                        By signing up, you agree to our{' '}
                        <Text style={styles.link}>Terms of Service</Text> and{' '}
                        <Text style={styles.link}>Privacy Policy</Text>
                    </Text>

                    <TouchableOpacity onPress={onGoToLogin} style={styles.switchLink} disabled={loading}>
                        <Text style={styles.switchText}>
                            Already have an account? <Text style={styles.switchBold}>Log in</Text>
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
    header: { paddingTop: 24, marginBottom: 32 },
    title: { fontFamily: FontFamily.heading, fontSize: 32, color: Colors.textPrimary, lineHeight: 40, letterSpacing: -0.5 },
    subtitle: { fontFamily: FontFamily.body, fontSize: 15, color: Colors.textSecondary, marginTop: 8, lineHeight: 22 },
    form: { marginBottom: 24 },
    inputGroup: { marginBottom: 20 },
    label: { fontFamily: FontFamily.headingSemiBold, fontSize: 13, color: Colors.textBody, marginBottom: 8, letterSpacing: 0.2 },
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
    termsText: { fontFamily: FontFamily.body, fontSize: 12, color: Colors.textMuted, textAlign: 'center' as const, marginTop: 16, lineHeight: 18 },
    link: { color: Colors.primary, fontFamily: FontFamily.bodyMedium },
    switchLink: { alignItems: 'center' as const, paddingVertical: 20 },
    switchText: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textSecondary },
    switchBold: { fontFamily: FontFamily.headingSemiBold, color: Colors.primary },
});
