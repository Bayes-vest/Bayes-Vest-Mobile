import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { Colors, FontFamily } from '../../../shared/constants';

interface OTPVerificationScreenProps {
    email: string;
    onVerify: (otp: string) => void;
    onResend: () => void;
    onGoBack: () => void;
    loading?: boolean;
}

const OTP_LENGTH = 6;

export function OTPVerificationScreen({ email, onVerify, onResend, onGoBack, loading = false }: OTPVerificationScreenProps) {
    const [otp, setOtp] = useState<string[]>(new Array(OTP_LENGTH).fill(''));
    const [timer, setTimer] = useState(60);
    const [canResend, setCanResend] = useState(false);
    const inputRefs = useRef<(TextInput | null)[]>([]);

    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => setTimer((t) => t - 1), 1000);
            return () => clearInterval(interval);
        } else {
            setCanResend(true);
        }
    }, [timer]);

    const handleChange = (text: string, index: number) => {
        const digit = text.replace(/[^0-9]/g, '');
        if (!digit && text) return;

        const newOtp = [...otp];
        newOtp[index] = digit;
        setOtp(newOtp);

        if (digit && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }

        // Auto-submit when all filled
        if (digit && index === OTP_LENGTH - 1) {
            const fullOtp = newOtp.join('');
            if (fullOtp.length === OTP_LENGTH && !loading) {
                onVerify(fullOtp);
            }
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
            const newOtp = [...otp];
            newOtp[index - 1] = '';
            setOtp(newOtp);
        }
    };

    const handleResend = () => {
        setCanResend(false);
        setTimer(60);
        setOtp(new Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
        onResend();
    };

    const otpFilled = otp.every((d) => d !== '');
    const maskedEmail = email.replace(/(.{2})(.*)(@.*)/, '$1***$3');
    const isDisabled = !otpFilled || loading;

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <View style={styles.content}>
                    <TouchableOpacity onPress={onGoBack} style={styles.backButton} disabled={loading}>
                        <Text style={styles.backText}>← Back</Text>
                    </TouchableOpacity>

                    <View style={styles.header}>
                        <View style={styles.iconCircle}>
                            <Text style={styles.icon}>✉️</Text>
                        </View>
                        <Text style={styles.title}>Verify your{'\n'}email</Text>
                        <Text style={styles.subtitle}>
                            We've sent a {OTP_LENGTH}-digit code to{'\n'}
                            <Text style={styles.emailHighlight}>{maskedEmail}</Text>
                        </Text>
                    </View>

                    <View style={styles.otpContainer}>
                        {otp.map((digit, index) => (
                            <TextInput
                                key={index}
                                ref={(ref) => { inputRefs.current[index] = ref; }}
                                style={[
                                    styles.otpInput,
                                    digit ? styles.otpInputFilled : null,
                                ]}
                                value={digit}
                                onChangeText={(text) => handleChange(text, index)}
                                onKeyPress={(e) => handleKeyPress(e, index)}
                                keyboardType="number-pad"
                                maxLength={1}
                                selectTextOnFocus
                                editable={!loading}
                            />
                        ))}
                    </View>

                    <View style={styles.resendRow}>
                        {canResend ? (
                            <TouchableOpacity onPress={handleResend} disabled={loading}>
                                <Text style={styles.resendActive}>Resend Code</Text>
                            </TouchableOpacity>
                        ) : (
                            <Text style={styles.timerText}>
                                Resend code in <Text style={styles.timerBold}>0:{timer.toString().padStart(2, '0')}</Text>
                            </Text>
                        )}
                    </View>

                    <TouchableOpacity
                        style={[styles.primaryButton, isDisabled && styles.primaryButtonDisabled]}
                        onPress={() => !loading && onVerify(otp.join(''))}
                        activeOpacity={0.85}
                        disabled={isDisabled}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" size="small" />
                        ) : (
                            <Text style={styles.primaryButtonText}>Verify Email</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    content: { flex: 1, paddingHorizontal: 24 },
    backButton: { paddingTop: 16, paddingBottom: 8 },
    backText: { fontFamily: FontFamily.bodyMedium, fontSize: 15, color: Colors.primary },
    header: { paddingTop: 16, marginBottom: 36 },
    iconCircle: { width: 64, height: 64, borderRadius: 20, backgroundColor: '#EEF0FF', justifyContent: 'center' as const, alignItems: 'center' as const, marginBottom: 20 },
    icon: { fontSize: 28 },
    title: { fontFamily: FontFamily.heading, fontSize: 32, color: Colors.textPrimary, lineHeight: 40, letterSpacing: -0.5 },
    subtitle: { fontFamily: FontFamily.body, fontSize: 15, color: Colors.textSecondary, marginTop: 10, lineHeight: 24 },
    emailHighlight: { fontFamily: FontFamily.headingSemiBold, color: Colors.textPrimary },
    otpContainer: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, marginBottom: 24 },
    otpInput: { width: 48, height: 56, backgroundColor: Colors.surface, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 14, textAlign: 'center' as const, fontFamily: FontFamily.heading, fontSize: 22, color: Colors.textPrimary },
    otpInputFilled: { borderColor: Colors.primary, backgroundColor: '#F8F7FF' },
    resendRow: { alignItems: 'center' as const, marginBottom: 32 },
    timerText: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textMuted },
    timerBold: { fontFamily: FontFamily.headingSemiBold, color: Colors.textSecondary },
    resendActive: { fontFamily: FontFamily.headingSemiBold, fontSize: 14, color: Colors.primary },
    primaryButton: { backgroundColor: Colors.primary, paddingVertical: 16, borderRadius: 50, alignItems: 'center' as const, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 6, minHeight: 52 },
    primaryButtonDisabled: { opacity: 0.5, shadowOpacity: 0 },
    primaryButtonText: { fontFamily: FontFamily.headingSemiBold, fontSize: 16, color: '#FFFFFF' },
});
