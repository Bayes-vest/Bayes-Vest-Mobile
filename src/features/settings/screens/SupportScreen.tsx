// SupportScreen - Help, FAQ, and contact links
import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    Linking,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../../../shared/constants';
import { analytics } from '../../../shared/services/analytics';

interface SupportScreenProps {
    onGoBack: () => void;
}

export function SupportScreen({ onGoBack }: SupportScreenProps) {
    React.useEffect(() => {
        analytics.screenView('SupportScreen');
    }, []);

    const openLink = (url: string, label: string) => {
        analytics.buttonTapped(`link_${label}`, 'SupportScreen');
        Linking.openURL(url).catch(() => console.log('Failed to open link:', url));
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
            <View style={styles.header}>
                <TouchableOpacity onPress={onGoBack} activeOpacity={0.7} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Support</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* Contact Card */}
                <View style={styles.contactCard}>
                    <View style={styles.contactIconCircle}>
                        <Ionicons name="chatbubbles-outline" size={28} color={Colors.primary} />
                    </View>
                    <Text style={styles.contactTitle}>Need Help?</Text>
                    <Text style={styles.contactSubtitle}>Our support team is available 24/7 to assist you with your investments.</Text>
                    <TouchableOpacity
                        style={styles.chatBtn}
                        onPress={() => openLink('mailto:support@bayesvest.com', 'email_support')}
                    >
                        <Text style={styles.chatBtnText}>Email Support</Text>
                    </TouchableOpacity>
                </View>

                {/* FAQ & Links */}
                <View style={styles.settingsGroup}>
                    <Text style={styles.groupTitle}>Resources</Text>
                    <View style={styles.groupCard}>

                        <TouchableOpacity style={[styles.settingsRow, styles.settingsRowBorder]} onPress={() => openLink('https://bayesvest.com/faq', 'faq')}>
                            <View style={styles.settingsLeft}>
                                <View style={styles.settingsIconCircle}>
                                    <Ionicons name="help-circle-outline" size={18} color={Colors.primary} />
                                </View>
                                <Text style={styles.settingsLabel}>Help & FAQ</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.settingsRow, styles.settingsRowBorder]} onPress={() => openLink('https://bayesvest.com/terms', 'terms')}>
                            <View style={styles.settingsLeft}>
                                <View style={styles.settingsIconCircle}>
                                    <Ionicons name="document-text-outline" size={18} color={Colors.primary} />
                                </View>
                                <Text style={styles.settingsLabel}>Terms of Service</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.settingsRow} onPress={() => openLink('https://bayesvest.com/privacy', 'privacy')}>
                            <View style={styles.settingsLeft}>
                                <View style={styles.settingsIconCircle}>
                                    <Ionicons name="shield-checkmark-outline" size={18} color={Colors.primary} />
                                </View>
                                <Text style={styles.settingsLabel}>Privacy Policy</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
                        </TouchableOpacity>

                    </View>
                </View>

                {/* Socials */}
                <View style={[styles.settingsGroup, { marginTop: 24 }]}>
                    <Text style={styles.groupTitle}>Community</Text>
                    <View style={styles.groupCard}>

                        <TouchableOpacity style={[styles.settingsRow, styles.settingsRowBorder]} onPress={() => openLink('https://twitter.com/bayesvest', 'twitter')}>
                            <View style={styles.settingsLeft}>
                                <View style={styles.settingsIconCircle}>
                                    <Ionicons name="logo-twitter" size={18} color={Colors.primary} />
                                </View>
                                <Text style={styles.settingsLabel}>Twitter</Text>
                            </View>
                            <Ionicons name="open-outline" size={18} color={Colors.textMuted} />
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.settingsRow} onPress={() => openLink('https://linkedin.com/company/bayesvest', 'linkedin')}>
                            <View style={styles.settingsLeft}>
                                <View style={styles.settingsIconCircle}>
                                    <Ionicons name="logo-linkedin" size={18} color={Colors.primary} />
                                </View>
                                <Text style={styles.settingsLabel}>LinkedIn</Text>
                            </View>
                            <Ionicons name="open-outline" size={18} color={Colors.textMuted} />
                        </TouchableOpacity>
                    </View>
                </View>

                <Text style={styles.versionText}>BayesVest v1.0.0</Text>

            </ScrollView>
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
        height: 56,
        paddingTop: 10,
    },
    backBtn: { padding: 4, marginLeft: -4 },
    headerTitle: { fontFamily: FontFamily.headingSemiBold, fontSize: 17, color: Colors.textPrimary },

    scrollContent: { padding: 20 },

    // Contact Card
    contactCard: {
        backgroundColor: Colors.primarySoft,
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        marginBottom: 32,
        borderWidth: 1,
        borderColor: 'rgba(91, 77, 255, 0.15)',
    },
    contactIconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: Colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 4,
    },
    contactTitle: { fontFamily: FontFamily.headingSemiBold, fontSize: 20, color: Colors.textPrimary, marginBottom: 8 },
    contactSubtitle: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, paddingHorizontal: 16, marginBottom: 20 },
    chatBtn: {
        backgroundColor: Colors.primary,
        paddingVertical: 14,
        paddingHorizontal: 32,
        borderRadius: 30,
    },
    chatBtnText: { fontFamily: FontFamily.headingSemiBold, fontSize: 15, color: '#FFF' },

    // Settings
    settingsGroup: { marginBottom: 8 },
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
    settingsLabel: {
        fontFamily: FontFamily.bodySemiBold,
        fontSize: 15,
        color: Colors.textPrimary,
    },

    // Version
    versionText: {
        fontFamily: FontFamily.body,
        fontSize: 12,
        color: Colors.textMuted,
        textAlign: 'center',
        marginTop: 32,
        marginBottom: 20,
    },
});
