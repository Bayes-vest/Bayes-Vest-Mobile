import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../../../shared/constants';
import { alertsService } from '../../../shared/services/alertsService';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Alert } from '../../../shared/types';
import { analytics } from '../../../shared/services/analytics';

type Props = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Alerts'>;
};

export function AlertsScreen({ navigation }: Props) {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchAlerts = async () => {
        try {
            const response = await alertsService.getAlerts();
            if (response?.data && Array.isArray(response.data)) {
                setAlerts(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch alerts', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        analytics.screenView('AlertsScreen');
        fetchAlerts();
    }, []);

    const handleMarkAllRead = async () => {
        try {
            await alertsService.markAllRead();
            setAlerts(alerts.map(a => ({ ...a, read: true })));
            analytics.buttonTapped('mark_all_read', 'AlertsScreen');
        } catch (error) {
            console.error('Failed to mark all as read', error);
        }
    };

    const handleMarkRead = async (id: string) => {
        try {
            await alertsService.markAsRead(id);
            setAlerts(alerts.map(a => a._id === id ? { ...a, read: true } : a));
        } catch (error) {
            console.error('Failed to mark as read', error);
        }
    };

    const getIcon = (type: string) => {
        switch (type.toLowerCase()) {
            case 'portfolio_movement': return 'trending-up';
            case 'price_alert': return 'notifications';
            case 'system': return 'information-circle';
            default: return 'notifications';
        }
    };

    const renderItem = ({ item }: { item: Alert }) => (
        <TouchableOpacity
            style={[styles.alertCard, !item.read && styles.alertCardUnread]}
            onPress={() => !item.read && handleMarkRead(item._id)}
            activeOpacity={0.7}
        >
            <View style={[styles.iconCircle, !item.read && styles.iconCircleUnread]}>
                <Ionicons name={getIcon(item.type)} size={20} color={!item.read ? Colors.primary : Colors.textMuted} />
            </View>
            <View style={styles.alertContent}>
                <View style={styles.alertHeaderRow}>
                    <Text style={[styles.alertTitle, !item.read && styles.alertTitleUnread]}>{item.title}</Text>
                    <Text style={styles.alertDate}>
                        {new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </Text>
                </View>
                <Text style={styles.alertMessage} numberOfLines={2}>{item.message}</Text>
            </View>
            {!item.read && <View style={styles.unreadDot} />}
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notifications</Text>
                <TouchableOpacity onPress={handleMarkAllRead} style={styles.markAllButton}>
                    <Ionicons name="checkmark-done-outline" size={24} color={Colors.primary} />
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : alerts.length === 0 ? (
                <View style={styles.centerContainer}>
                    <View style={styles.emptyIconCircle}>
                        <Ionicons name="notifications-off-outline" size={40} color={Colors.primary} />
                    </View>
                    <Text style={styles.emptyTitle}>No Notifications</Text>
                    <Text style={styles.emptyDesc}>You're all caught up!</Text>
                </View>
            ) : (
                <FlatList
                    data={alerts}
                    keyExtractor={(item) => item._id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshing={refreshing}
                    onRefresh={() => {
                        setRefreshing(true);
                        fetchAlerts();
                    }}
                />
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
    markAllButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-end' },

    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
    emptyIconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primarySoft, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    emptyTitle: { fontFamily: FontFamily.heading, fontSize: 20, color: Colors.textPrimary, marginBottom: 8 },
    emptyDesc: { fontFamily: FontFamily.body, fontSize: 16, color: Colors.textSecondary },

    listContent: { padding: 16 },
    alertCard: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: Colors.surface,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    alertCardUnread: {
        backgroundColor: Colors.primarySoft,
        borderColor: '#E2E8F0', // Slightly lighter border for unread
    },
    iconCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    iconCircleUnread: { backgroundColor: '#FFFFFF' },
    alertContent: { flex: 1, justifyContent: 'center' },
    alertHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
    alertTitle: { fontFamily: FontFamily.headingSemiBold, fontSize: 16, color: Colors.textSecondary, flex: 1, paddingRight: 8 },
    alertTitleUnread: { color: Colors.textPrimary },
    alertDate: { fontFamily: FontFamily.body, fontSize: 12, color: Colors.textMuted },
    alertMessage: { fontFamily: FontFamily.bodyMedium, fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
    unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary, position: 'absolute', top: 16, right: 16 }
});
