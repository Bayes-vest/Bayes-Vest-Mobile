// PortfolioListScreen - Full CRUD with real TextInputs and backend integration
import React, { useState, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    Alert,
    StatusBar,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../../../shared/constants';
import { analytics } from '../../../shared/services/analytics';
import { Portfolio } from '../../../shared/types';
import { portfolioService } from '../services';

function getHealthColor(score?: number) {
    if (!score) return Colors.textMuted;
    if (score >= 80) return Colors.success;
    if (score >= 60) return Colors.warning;
    return Colors.error;
}

function getHealthLabel(score?: number) {
    if (!score) return 'N/A';
    if (score >= 80) return 'Healthy';
    if (score >= 60) return 'Fair';
    return 'At Risk';
}

interface PortfolioListScreenProps {
    onSelectPortfolio: (portfolioId: string) => void;
    onLogout: () => void;
}

export function PortfolioListScreen({ onSelectPortfolio }: PortfolioListScreenProps) {
    const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingPortfolio, setEditingPortfolio] = useState<Portfolio | null>(null);

    // Form state
    const [formName, setFormName] = useState('');
    const [formDescription, setFormDescription] = useState('');
    const [formCurrency, setFormCurrency] = useState<'NGN' | 'USD'>('NGN');

    useEffect(() => {
        analytics.screenView('PortfolioListScreen');
        fetchPortfolios();
    }, []);

    const fetchPortfolios = async () => {
        try {
            setLoading(true);
            const response = await portfolioService.getAll();
            if (response?.data && Array.isArray(response.data)) {
                setPortfolios(response.data);
            }
        } catch (err) {
            analytics.errorOccurred('fetchPortfolios', 'Could not load portfolios');
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchPortfolios();
        setRefreshing(false);
    }, []);

    const handleDelete = (portfolio: Portfolio) => {
        Alert.alert(
            'Delete Portfolio',
            `Are you sure you want to delete "${portfolio.name}"? This cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await portfolioService.delete(portfolio._id);
                            setPortfolios((prev) => prev.filter((p) => p._id !== portfolio._id));
                            analytics.buttonTapped('delete_portfolio', 'PortfolioListScreen');
                        } catch (err) {
                            Alert.alert('Error', 'Could not delete portfolio. Try again.');
                        }
                    },
                },
            ]
        );
    };

    const handleSave = async () => {
        if (!formName.trim()) {
            Alert.alert('Error', 'Portfolio name is required.');
            return;
        }

        try {
            if (editingPortfolio) {
                const response = await portfolioService.update(editingPortfolio._id, {
                    name: formName.trim(),
                    description: formDescription.trim() || undefined,
                    currency: formCurrency,
                });
                if (response?.data) {
                    setPortfolios((prev) =>
                        prev.map((p) => p._id === editingPortfolio._id ? { ...p, ...response.data } : p)
                    );
                }
                analytics.buttonTapped('edit_portfolio', 'PortfolioListScreen');
            } else {
                const response = await portfolioService.create({
                    name: formName.trim(),
                    description: formDescription.trim() || undefined,
                    currency: formCurrency,
                });
                if (response?.data) {
                    setPortfolios((prev) => [...prev, response.data as Portfolio]);
                }
                analytics.buttonTapped('add_portfolio', 'PortfolioListScreen');
            }
            resetForm();
        } catch (err) {
            Alert.alert('Error', 'Could not save portfolio. Check your connection.');
        }
    };

    const resetForm = () => {
        setFormName('');
        setFormDescription('');
        setFormCurrency('NGN');
        setShowAddModal(false);
        setEditingPortfolio(null);
    };

    const openEditModal = (portfolio: Portfolio) => {
        setEditingPortfolio(portfolio);
        setFormName(portfolio.name);
        setFormDescription(portfolio.description || '');
        setFormCurrency(portfolio.currency as 'NGN' | 'USD');
        setShowAddModal(true);
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>My Portfolios</Text>
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => { setEditingPortfolio(null); setShowAddModal(true); }}
                    activeOpacity={0.7}
                >
                    <Ionicons name="add" size={18} color="#FFFFFF" />
                    <Text style={styles.addButtonText}> New</Text>
                </TouchableOpacity>
            </View>

            {/* Add/Edit Modal */}
            {showAddModal && (
                <KeyboardAvoidingView
                    style={styles.modalOverlay}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <TouchableOpacity style={styles.modalBackdrop} onPress={resetForm} activeOpacity={1} />
                    <View style={styles.modalCard}>
                        <View style={styles.modalDragBar} />
                        <Text style={styles.modalTitle}>
                            {editingPortfolio ? 'Edit Portfolio' : 'New Portfolio'}
                        </Text>

                        <Text style={styles.inputLabel}>Name</Text>
                        <TextInput
                            style={styles.textInput}
                            value={formName}
                            onChangeText={setFormName}
                            placeholder="e.g. My Stocks"
                            placeholderTextColor={Colors.textMuted}
                            autoFocus
                        />

                        <Text style={styles.inputLabel}>Description (optional)</Text>
                        <TextInput
                            style={styles.textInput}
                            value={formDescription}
                            onChangeText={setFormDescription}
                            placeholder="What's this portfolio for?"
                            placeholderTextColor={Colors.textMuted}
                        />

                        <Text style={styles.inputLabel}>Currency</Text>
                        <View style={styles.currencyRow}>
                            {(['NGN', 'USD'] as const).map((c) => (
                                <TouchableOpacity
                                    key={c}
                                    style={[styles.currencyChip, formCurrency === c && styles.currencyChipActive]}
                                    onPress={() => setFormCurrency(c)}
                                >
                                    <Text style={[styles.currencyText, formCurrency === c && styles.currencyTextActive]}>
                                        {c === 'NGN' ? '₦ NGN' : '$ USD'}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View style={styles.modalActions}>
                            <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                                <Text style={styles.saveButtonText}>
                                    {editingPortfolio ? 'Save Changes' : 'Create'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            )}

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} />
                }
            >
                {loading ? (
                    <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 60 }} />
                ) : portfolios.length === 0 ? (
                    /* Empty State */
                    <View style={styles.emptyState}>
                        <View style={styles.emptyIconCircle}>
                            <Ionicons name="briefcase-outline" size={40} color={Colors.primary} />
                        </View>
                        <Text style={styles.emptyTitle}>No portfolios yet</Text>
                        <Text style={styles.emptySubtext}>
                            Create your first portfolio to start tracking your investments
                        </Text>
                        <TouchableOpacity
                            style={styles.emptyButton}
                            onPress={() => setShowAddModal(true)}
                        >
                            <Ionicons name="add" size={18} color="#FFFFFF" />
                            <Text style={styles.emptyButtonText}> Create Portfolio</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    portfolios.map((portfolio) => (
                        <TouchableOpacity
                            key={portfolio._id}
                            style={styles.portfolioCard}
                            onPress={() => onSelectPortfolio(portfolio._id)}
                            onLongPress={() => {
                                Alert.alert(portfolio.name, 'What would you like to do?', [
                                    { text: 'Edit', onPress: () => openEditModal(portfolio) },
                                    { text: 'Delete', style: 'destructive', onPress: () => handleDelete(portfolio) },
                                    { text: 'Cancel', style: 'cancel' },
                                ]);
                            }}
                            activeOpacity={0.7}
                        >
                            <View style={styles.cardHeader}>
                                <View style={styles.cardTitleRow}>
                                    <View style={styles.cardIconCircle}>
                                        <Ionicons name="briefcase" size={18} color={Colors.primary} />
                                    </View>
                                    <View style={styles.cardTitleInfo}>
                                        <Text style={styles.cardName}>{portfolio.name}</Text>
                                        {portfolio.description && (
                                            <Text style={styles.cardDescription} numberOfLines={1}>
                                                {portfolio.description}
                                            </Text>
                                        )}
                                    </View>
                                </View>
                                {portfolio.isDefault && (
                                    <View style={styles.defaultBadge}>
                                        <Text style={styles.defaultBadgeText}>Default</Text>
                                    </View>
                                )}
                            </View>

                            <View style={styles.cardBody}>
                                <View style={styles.cardStat}>
                                    <Text style={styles.statLabel}>Holdings</Text>
                                    <Text style={styles.statValue}>{portfolio.holdingCount || 0}</Text>
                                </View>
                                <View style={styles.cardStat}>
                                    <Text style={styles.statLabel}>Currency</Text>
                                    <Text style={styles.statValue}>
                                        {portfolio.currency === 'NGN' ? '₦ NGN' : '$ USD'}
                                    </Text>
                                </View>
                                <View style={styles.cardStat}>
                                    <Text style={styles.statLabel}>Health</Text>
                                    <View style={styles.healthRow}>
                                        <View style={[styles.healthDot, { backgroundColor: getHealthColor(portfolio.healthScore) }]} />
                                        <Text style={[styles.statValue, { color: getHealthColor(portfolio.healthScore) }]}>
                                            {portfolio.healthScore || '—'} {getHealthLabel(portfolio.healthScore)}
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            <View style={styles.cardFooter}>
                                <Text style={styles.cardDate}>
                                    Created {new Date(portfolio.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </Text>
                                <Ionicons name="chevron-forward" size={16} color={Colors.primary} />
                            </View>
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 12,
    },
    headerTitle: { fontFamily: FontFamily.heading, fontSize: 28, color: Colors.textPrimary, letterSpacing: -0.5 },
    addButton: {
        backgroundColor: Colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 50,
    },
    addButtonText: { fontFamily: FontFamily.headingSemiBold, fontSize: 14, color: '#FFFFFF' },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 20 },

    // Portfolio Card
    portfolioCard: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 18,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: Colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    cardTitleRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    cardIconCircle: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    cardTitleInfo: { flex: 1 },
    cardName: { fontFamily: FontFamily.heading, fontSize: 17, color: Colors.textPrimary },
    cardDescription: { fontFamily: FontFamily.body, fontSize: 13, color: Colors.textMuted, marginTop: 2 },
    defaultBadge: {
        backgroundColor: Colors.primarySoft,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    defaultBadgeText: { fontFamily: FontFamily.bodySemiBold, fontSize: 11, color: Colors.primary },
    cardBody: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
    cardStat: { flex: 1 },
    statLabel: { fontFamily: FontFamily.body, fontSize: 12, color: Colors.textMuted, marginBottom: 4 },
    statValue: { fontFamily: FontFamily.headingSemiBold, fontSize: 14, color: Colors.textPrimary },
    healthRow: { flexDirection: 'row', alignItems: 'center' },
    healthDot: { width: 7, height: 7, borderRadius: 4, marginRight: 5 },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: Colors.divider,
        paddingTop: 12,
    },
    cardDate: { fontFamily: FontFamily.body, fontSize: 12, color: Colors.textMuted },

    // Empty State
    emptyState: {
        alignItems: 'center',
        paddingTop: 80,
        paddingHorizontal: 40,
    },
    emptyIconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    emptyTitle: { fontFamily: FontFamily.heading, fontSize: 20, color: Colors.textPrimary, marginBottom: 8 },
    emptySubtext: { fontFamily: FontFamily.body, fontSize: 15, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
    emptyButton: {
        backgroundColor: Colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 50,
    },
    emptyButtonText: { fontFamily: FontFamily.headingSemiBold, fontSize: 15, color: '#FFFFFF' },

    // Modal
    modalOverlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        justifyContent: 'flex-end',
        zIndex: 100,
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    modalCard: {
        backgroundColor: Colors.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: 40,
    },
    modalDragBar: {
        width: 40,
        height: 4,
        backgroundColor: Colors.warm300,
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 16,
    },
    modalTitle: { fontFamily: FontFamily.heading, fontSize: 22, color: Colors.textPrimary, marginBottom: 20 },
    inputLabel: { fontFamily: FontFamily.headingSemiBold, fontSize: 14, color: Colors.textBody, marginBottom: 8, marginTop: 12 },
    textInput: {
        backgroundColor: Colors.warm50,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontFamily: FontFamily.bodyMedium,
        fontSize: 16,
        color: Colors.textPrimary,
    },
    currencyRow: { flexDirection: 'row', gap: 10 },
    currencyChip: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: Colors.border,
        alignItems: 'center',
    },
    currencyChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primarySoft },
    currencyText: { fontFamily: FontFamily.bodyMedium, fontSize: 15, color: Colors.textSecondary },
    currencyTextActive: { color: Colors.primary, fontFamily: FontFamily.headingSemiBold },
    modalActions: { flexDirection: 'row', gap: 12, marginTop: 24 },
    cancelButton: { flex: 1, paddingVertical: 15, borderRadius: 50, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
    cancelButtonText: { fontFamily: FontFamily.bodyMedium, fontSize: 15, color: Colors.textSecondary },
    saveButton: { flex: 2, paddingVertical: 15, borderRadius: 50, backgroundColor: Colors.primary, alignItems: 'center' },
    saveButtonText: { fontFamily: FontFamily.headingSemiBold, fontSize: 15, color: '#FFFFFF' },
});
