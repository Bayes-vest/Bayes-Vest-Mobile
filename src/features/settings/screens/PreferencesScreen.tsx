// PreferencesScreen - Manage themes, localization and notifications
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    Switch,
    StatusBar,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../../../shared/constants';
import { analytics } from '../../../shared/services/analytics';

interface PreferencesScreenProps {
    onGoBack: () => void;
}

export function PreferencesScreen({ onGoBack }: PreferencesScreenProps) {
    const [pushEnabled, setPushEnabled] = useState(true);
    const [emailEnabled, setEmailEnabled] = useState(true);
    const [marketingEnabled, setMarketingEnabled] = useState(false);

    React.useEffect(() => {
        analytics.screenView('PreferencesScreen');
    }, []);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
            <View style={styles.header}>
                <TouchableOpacity onPress={onGoBack} activeOpacity={0.7} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Preferences</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                <View style={styles.settingsGroup}>
                    <Text style={styles.groupTitle}>App Settings</Text>
                    <View style={styles.groupCard}>
                        <TouchableOpacity style={[styles.settingsRow, styles.settingsRowBorder]} onPress={() => Alert.alert('Dark Mode', 'Dark mode is coming in a future update!')}>
                            <View style={styles.settingsLeft}>
                                <View style={styles.settingsIconCircle}>
                                    <Ionicons name="moon-outline" size={18} color={Colors.primary} />
                                </View>
                                <View>
                                    <Text style={styles.settingsLabel}>Appearance</Text>
                                    <Text style={styles.settingsSubtitle}>System Standard (Light mode)</Text>
                                </View>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.settingsRow} onPress={() => Alert.alert('Currency', 'Currently, portfolios support NGN and USD.')}>
                            <View style={styles.settingsLeft}>
                                <View style={styles.settingsIconCircle}>
                                    <Ionicons name="swap-horizontal-outline" size={18} color={Colors.primary} />
                                </View>
                                <View>
                                    <Text style={styles.settingsLabel}>Base Currency</Text>
                                    <Text style={styles.settingsSubtitle}>NGN (₦)</Text>
                                </View>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={[styles.settingsGroup, { marginTop: 24 }]}>
                    <Text style={styles.groupTitle}>Notifications</Text>
                    <View style={styles.groupCard}>

                        <View style={[styles.settingsRow, styles.settingsRowBorder]}>
                            <View style={styles.settingsLeft}>
                                <View style={styles.settingsIconCircle}>
                                    <Ionicons name="notifications-outline" size={18} color={Colors.primary} />
                                </View>
                                <View>
                                    <Text style={styles.settingsLabel}>Push Notifications</Text>
                                    <Text style={styles.settingsSubtitle}>AI price alerts and warnings</Text>
                                </View>
                            </View>
                            <Switch
                                trackColor={{ false: Colors.border, true: Colors.primary }}
                                thumbColor="#FFF"
                                value={pushEnabled}
                                onValueChange={setPushEnabled}
                            />
                        </View>

                        <View style={[styles.settingsRow, styles.settingsRowBorder]}>
                            <View style={styles.settingsLeft}>
                                <View style={styles.settingsIconCircle}>
                                    <Ionicons name="mail-outline" size={18} color={Colors.primary} />
                                </View>
                                <View>
                                    <Text style={styles.settingsLabel}>Email Digests</Text>
                                    <Text style={styles.settingsSubtitle}>Weekly portfolio summaries</Text>
                                </View>
                            </View>
                            <Switch
                                trackColor={{ false: Colors.border, true: Colors.primary }}
                                thumbColor="#FFF"
                                value={emailEnabled}
                                onValueChange={setEmailEnabled}
                            />
                        </View>

                        <View style={styles.settingsRow}>
                            <View style={styles.settingsLeft}>
                                <View style={styles.settingsIconCircle}>
                                    <Ionicons name="megaphone-outline" size={18} color={Colors.primary} />
                                </View>
                                <View>
                                    <Text style={styles.settingsLabel}>Marketing</Text>
                                    <Text style={styles.settingsSubtitle}>Partner offers and updates</Text>
                                </View>
                            </View>
                            <Switch
                                trackColor={{ false: Colors.border, true: Colors.primary }}
                                thumbColor="#FFF"
                                value={marketingEnabled}
                                onValueChange={setMarketingEnabled}
                            />
                        </View>

                    </View>
                </View>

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
    settingsSubtitle: {
        fontFamily: FontFamily.body,
        fontSize: 12,
        color: Colors.textMuted,
        marginTop: 2,
    },
});
