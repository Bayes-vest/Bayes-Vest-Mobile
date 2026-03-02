// ProfileScreen - User profile, settings, and logout with Ionicons
import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../../../shared/constants';
import { analytics } from '../../../shared/services/analytics';
import { RootStackParamList } from '../../../shared/types';

interface ProfileScreenProps {
    userName: string;
    userEmail: string;
    onLogout: () => void;
    onNavigate?: (screen: keyof RootStackParamList) => void;
}

interface SettingsItem {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    subtitle?: string;
    onPress?: () => void;
    danger?: boolean;
}

export function ProfileScreen({ userName, userEmail, onLogout, onNavigate }: ProfileScreenProps) {
    React.useEffect(() => {
        analytics.screenView('ProfileScreen');
    }, []);

    const firstName = userName.split(' ')[0] || 'Investor';

    const settingsGroups: { title: string; items: SettingsItem[] }[] = [
        {
            title: 'Account',
            items: [
                { icon: 'person-outline', label: 'Personal Information', subtitle: 'Name, email, phone' },
                { icon: 'lock-closed-outline', label: 'Security', subtitle: 'Password, biometrics' },
                { icon: 'bar-chart-outline', label: 'Risk Profile', subtitle: 'Conservative, Moderate, Aggressive' },
            ],
        },
        {
            title: 'Advisory',
            items: [
                { icon: 'bulb-outline', label: 'Investment Goals', subtitle: 'Retirement, growth, income' },
                { icon: 'shield-checkmark-outline', label: 'Advisor Preferences', subtitle: 'Risk tolerance, sectors' },
                { icon: 'document-text-outline', label: 'Reports & Statements', subtitle: 'Performance summaries' },
            ],
        },
        {
            title: 'Preferences',
            items: [
                { icon: 'notifications-outline', label: 'Notifications', subtitle: 'Alerts, price updates' },
                { icon: 'moon-outline', label: 'Appearance', subtitle: 'Dark mode, theme' },
                { icon: 'swap-horizontal-outline', label: 'Currency', subtitle: 'NGN, USD' },
            ],
        },
        {
            title: 'Support',
            items: [
                { icon: 'help-circle-outline', label: 'Help & FAQ' },
                { icon: 'chatbubble-ellipses-outline', label: 'Contact Support' },
                { icon: 'document-outline', label: 'Terms & Privacy' },
                { icon: 'star-outline', label: 'Rate App' },
            ],
        },
        {
            title: '',
            items: [
                {
                    icon: 'log-out-outline',
                    label: 'Log Out',
                    danger: true,
                    onPress: () => {
                        Alert.alert(
                            'Log Out',
                            'Are you sure you want to log out?',
                            [
                                { text: 'Cancel', style: 'cancel' },
                                {
                                    text: 'Log Out',
                                    style: 'destructive',
                                    onPress: () => {
                                        analytics.buttonTapped('logout', 'ProfileScreen');
                                        onLogout();
                                    },
                                },
                            ]
                        );
                    },
                },
            ],
        },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Profile Header */}
                <View style={styles.profileHeader}>
                    <View style={styles.avatarLarge}>
                        <Text style={styles.avatarLargeText}>
                            {firstName.charAt(0).toUpperCase()}
                        </Text>
                    </View>
                    <Text style={styles.profileName}>{userName || 'Investor'}</Text>
                    <Text style={styles.profileEmail}>{userEmail || 'No email set'}</Text>
                    <View style={styles.memberBadge}>
                        <Ionicons name="diamond-outline" size={13} color={Colors.primary} />
                        <Text style={styles.memberBadgeText}> Member</Text>
                    </View>
                </View>

                {/* Advisory Banner */}
                <View style={styles.advisoryBanner}>
                    <View style={styles.advisoryIconCircle}>
                        <Ionicons name="sparkles" size={22} color={Colors.primary} />
                    </View>
                    <View style={styles.advisoryContent}>
                        <Text style={styles.advisoryTitle}>Your AI Investment Advisor</Text>
                        <Text style={styles.advisoryText}>
                            BayesVest gives you personalized, data-driven investment guidance tailored to your goals and risk profile.
                        </Text>
                    </View>
                </View>

                {/* Settings Groups */}
                {settingsGroups.map((group, gi) => (
                    <View key={gi} style={styles.settingsGroup}>
                        {group.title ? (
                            <Text style={styles.groupTitle}>{group.title}</Text>
                        ) : null}
                        <View style={styles.groupCard}>
                            {group.items.map((item, ii) => (
                                <TouchableOpacity
                                    key={ii}
                                    style={[
                                        styles.settingsRow,
                                        ii < group.items.length - 1 && styles.settingsRowBorder,
                                    ]}
                                    activeOpacity={0.6}
                                    onPress={item.onPress || (() => {
                                        analytics.buttonTapped(item.label, 'ProfileScreen');
                                        if (item.label === 'Personal Information') {
                                            onNavigate?.('PersonalInfo');
                                        } else if (item.label === 'Investment Goals' || item.label === 'Advisor Preferences') {
                                            onNavigate?.('PersonalityTest');
                                        } else {
                                            Alert.alert(item.label, 'Coming soon!');
                                        }
                                    })}
                                >
                                    <View style={styles.settingsLeft}>
                                        <View style={[
                                            styles.settingsIconCircle,
                                            item.danger && styles.settingsIconDanger,
                                        ]}>
                                            <Ionicons
                                                name={item.icon}
                                                size={18}
                                                color={item.danger ? Colors.error : Colors.primary}
                                            />
                                        </View>
                                        <View style={styles.settingsTextGroup}>
                                            <Text style={[
                                                styles.settingsLabel,
                                                item.danger && styles.dangerLabel,
                                            ]}>
                                                {item.label}
                                            </Text>
                                            {item.subtitle && (
                                                <Text style={styles.settingsSubtitle}>{item.subtitle}</Text>
                                            )}
                                        </View>
                                    </View>
                                    <Ionicons
                                        name="chevron-forward"
                                        size={18}
                                        color={item.danger ? Colors.error : Colors.textMuted}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                ))}

                {/* App Version */}
                <Text style={styles.versionText}>BayesVest v1.0.0</Text>
                <View style={{ height: 20 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 10 },

    // Profile Header
    profileHeader: {
        alignItems: 'center',
        paddingTop: 24,
        paddingBottom: 24,
    },
    avatarLarge: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 14,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
        elevation: 6,
    },
    avatarLargeText: {
        fontFamily: FontFamily.headingExtraBold,
        fontSize: 32,
        color: '#FFFFFF',
    },
    profileName: {
        fontFamily: FontFamily.heading,
        fontSize: 24,
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    profileEmail: {
        fontFamily: FontFamily.body,
        fontSize: 15,
        color: Colors.textSecondary,
        marginBottom: 12,
    },
    memberBadge: {
        backgroundColor: Colors.primarySoft,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 20,
    },
    memberBadgeText: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 13,
        color: Colors.primary,
    },

    // Advisory Banner
    advisoryBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primarySoft,
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: 'rgba(91, 77, 255, 0.15)',
    },
    advisoryIconCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(91, 77, 255, 0.12)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    advisoryContent: { flex: 1 },
    advisoryTitle: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 15,
        color: Colors.primary,
        marginBottom: 3,
    },
    advisoryText: {
        fontFamily: FontFamily.body,
        fontSize: 13,
        color: Colors.textSecondary,
        lineHeight: 19,
    },

    // Settings
    settingsGroup: { marginBottom: 20 },
    groupTitle: {
        fontFamily: FontFamily.headingSemiBold,
        fontSize: 13,
        color: Colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 8,
        marginLeft: 4,
    },
    groupCard: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        overflow: 'hidden',
    },
    settingsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    settingsRowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: Colors.divider,
    },
    settingsLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    settingsIconCircle: {
        width: 34,
        height: 34,
        borderRadius: 10,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    settingsIconDanger: {
        backgroundColor: Colors.errorSoft,
    },
    settingsTextGroup: {
        flex: 1,
    },
    settingsLabel: {
        fontFamily: FontFamily.bodySemiBold,
        fontSize: 15,
        color: Colors.textPrimary,
    },
    dangerLabel: {
        color: Colors.error,
    },
    settingsSubtitle: {
        fontFamily: FontFamily.body,
        fontSize: 12,
        color: Colors.textMuted,
        marginTop: 2,
    },

    // Version
    versionText: {
        fontFamily: FontFamily.body,
        fontSize: 12,
        color: Colors.textMuted,
        textAlign: 'center',
        marginTop: 8,
    },
});
