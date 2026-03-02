import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../../../shared/constants';
import { userService } from '../../../shared/services/userService';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../shared/types';
import { analytics } from '../../../shared/services/analytics';

type Props = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'PersonalInfo'>;
};

export function PersonalInfoScreen({ navigation }: Props) {
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        analytics.screenView('PersonalInfoScreen');
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await userService.getProfile();
            if (response?.data?.user) {
                setProfile(response.data.user);
            }
        } catch (error) {
            console.error('Failed to fetch profile', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Personal Info</Text>
                <View style={{ width: 40 }} />
            </View>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <View style={styles.content}>
                    <View style={styles.avatarSection}>
                        <View style={styles.avatarCircle}>
                            <Text style={styles.avatarText}>
                                {profile?.username?.charAt(0).toUpperCase() || 'U'}
                            </Text>
                        </View>
                        <Text style={styles.usernameText}>@{profile?.username || 'user'}</Text>
                    </View>

                    <View style={styles.fieldCard}>
                        <Text style={styles.fieldLabel}>Email Address</Text>
                        <Text style={styles.fieldValue}>{profile?.email}</Text>
                        {profile?.isEmailVerified && (
                            <View style={styles.verifiedRow}>
                                <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
                                <Text style={styles.verifiedText}>Verified</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.fieldCard}>
                        <Text style={styles.fieldLabel}>Phone Number</Text>
                        <Text style={styles.fieldValue}>{profile?.phone || 'Not added yet'}</Text>
                    </View>

                    <Text style={styles.fineprint}>
                        To update your personal information or connected accounts, please contact BayesVest support.
                    </Text>
                </View>
            )}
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
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    backButton: { width: 40, height: 40, justifyContent: 'center' },
    headerTitle: { fontFamily: FontFamily.headingSemiBold, fontSize: 18, color: Colors.textPrimary },

    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

    content: { padding: 20 },

    avatarSection: { alignItems: 'center', marginBottom: 32, marginTop: 10 },
    avatarCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatarText: { fontFamily: FontFamily.headingSemiBold, fontSize: 32, color: '#FFFFFF' },
    usernameText: { fontFamily: FontFamily.heading, fontSize: 20, color: Colors.textPrimary },

    fieldCard: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    fieldLabel: { fontFamily: FontFamily.body, fontSize: 13, color: Colors.textMuted, marginBottom: 8 },
    fieldValue: { fontFamily: FontFamily.bodyMedium, fontSize: 16, color: Colors.textPrimary },

    verifiedRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
    verifiedText: { fontFamily: FontFamily.bodyMedium, fontSize: 13, color: Colors.success, marginLeft: 4 },

    fineprint: { fontFamily: FontFamily.body, fontSize: 13, color: Colors.textMuted, textAlign: 'center', marginTop: 24, lineHeight: 20 }
});
