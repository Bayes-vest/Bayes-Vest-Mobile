// PortfolioListScreen - Shows all user portfolios with CRUD
import React, { useState, useCallback } from 'react';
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
} from 'react-native';
import { Colors, FontFamily } from '../../../shared/constants';
import { analytics } from '../../../shared/services/analytics';
import { Portfolio } from '../../../shared/types';
import { portfolioService } from '../services';

// Sample data until backend is connected
const SAMPLE_PORTFOLIOS: Portfolio[] = [
    {
        _id: '1',
        userId: 'u1',
        name: 'Main Portfolio',
        description: 'My primary investment portfolio',
        currency: 'NGN',
        isDefault: true,
        healthScore: 82,
        holdingCount: 5,
        createdAt: '2024-01-15T00:00:00Z',
    },
    {
        _id: '2',
        userId: 'u1',
        name: 'US Stocks',
        description: 'USD-denominated holdings',
        currency: 'USD',
        isDefault: false,
        healthScore: 74,
        holdingCount: 3,
        createdAt: '2024-03-20T00:00:00Z',
    },
    {
        _id: '3',
        userId: 'u1',
        name: 'Retirement Fund',
        description: 'Long-term savings',
        currency: 'NGN',
        isDefault: false,
        healthScore: 91,
        holdingCount: 8,
        createdAt: '2024-06-01T00:00:00Z',
    },
];

interface PortfolioListScreenProps {
    onSelectPortfolio: (portfolioId: string) => void;
    onLogout: () => void;
}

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

export function PortfolioListScreen({ onSelectPortfolio }: PortfolioListScreenProps) {
    const [portfolios, setPortfolios] = useState<Portfolio[]>(SAMPLE_PORTFOLIOS);
    const [refreshing, setRefreshing] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingPortfolio, setEditingPortfolio] = useState<Portfolio | null>(null);

    // Form state
    const [formName, setFormName] = useState('');
    const [formDescription, setFormDescription] = useState('');
    const [formCurrency, setFormCurrency] = useState<'NGN' | 'USD'>('NGN');

    React.useEffect(() => {
        analytics.screenView('PortfolioListScreen');
    }, []);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            // Will use portfolioService.getAll() when backend is connected
            analytics.portfolioViewed();
        } catch (err) {
            analytics.errorOccurred('portfolioRefresh', 'Failed to refresh portfolios');
        }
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
                    onPress: () => {
                        setPortfolios((prev) => prev.filter((p) => p._id !== portfolio._id));
                        analytics.buttonTapped('delete_portfolio', 'PortfolioListScreen');
                    },
                },
            ]
        );
    };

    const handleAddPortfolio = () => {
        if (!formName.trim()) {
            Alert.alert('Error', 'Portfolio name is required.');
            return;
        }

        const newPortfolio: Portfolio = {
            _id: Date.now().toString(),
            userId: 'u1',
            name: formName.trim(),
            description: formDescription.trim() || undefined,
            currency: formCurrency,
            isDefault: portfolios.length === 0,
            holdingCount: 0,
            createdAt: new Date().toISOString(),
        };

        if (editingPortfolio) {
            setPortfolios((prev) =>
                prev.map((p) =>
                    p._id === editingPortfolio._id
                        ? { ...p, name: formName.trim(), description: formDescription.trim(), currency: formCurrency }
                        : p
                )
            );
            analytics.buttonTapped('edit_portfolio', 'PortfolioListScreen');
        } else {
            setPortfolios((prev) => [...prev, newPortfolio]);
            analytics.buttonTapped('add_portfolio', 'PortfolioListScreen');
        }

        resetForm();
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
                    <Text style={styles.addButtonText}>+ New</Text>
                </TouchableOpacity>
            </View>

            {/* Add/Edit Modal */}
            {showAddModal && (
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>
                            {editingPortfolio ? 'Edit Portfolio' : 'New Portfolio'}
                        </Text>

                        <Text style={styles.inputLabel}>Name *</Text>
                        <View style={styles.inputContainer}>
                            <Text style={styles.inputPlaceholder}>{formName || 'e.g. My Stocks'}</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.editableInput}
                            onPress={() => {
                                Alert.prompt
                                    ? Alert.prompt('Portfolio Name', 'Enter a name', (text) => setFormName(text), 'plain-text', formName)
                                    : Alert.alert('Enter Name', 'Type a portfolio name', [
                                        { text: 'Main Portfolio', onPress: () => setFormName('Main Portfolio') },
                                        { text: 'US Stocks', onPress: () => setFormName('US Stocks') },
                                        { text: 'Savings', onPress: () => setFormName('Savings') },
                                    ]);
                            }}
                        >
                            <Text style={styles.tapToEdit}>Tap to set name</Text>
                        </TouchableOpacity>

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
                            <TouchableOpacity style={styles.saveButton} onPress={handleAddPortfolio}>
                                <Text style={styles.saveButtonText}>
                                    {editingPortfolio ? 'Save Changes' : 'Create'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )}

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} />
                }
            >
                {portfolios.length === 0 ? (
                    /* Empty State */
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyIcon}>💼</Text>
                        <Text style={styles.emptyTitle}>No portfolios yet</Text>
                        <Text style={styles.emptySubtext}>
                            Create your first portfolio to start tracking your investments
                        </Text>
                        <TouchableOpacity
                            style={styles.emptyButton}
                            onPress={() => setShowAddModal(true)}
                        >
                            <Text style={styles.emptyButtonText}>+ Create Portfolio</Text>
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
                                        <Text style={styles.cardIconText}>
                                            {portfolio.name.charAt(0)}
                                        </Text>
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
                                <View>
                                    {portfolio.isDefault && (
                                        <View style={styles.defaultBadge}>
                                            <Text style={styles.defaultBadgeText}>Default</Text>
                                        </View>
                                    )}
                                </View>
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
                                <Text style={styles.cardArrow}>→</Text>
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
    headerTitle: { fontFamily: FontFamily.heading, fontSize: 26, color: Colors.textPrimary, letterSpacing: -0.5 },
    addButton: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 50,
    },
    addButtonText: { fontFamily: FontFamily.headingSemiBold, fontSize: 13, color: '#FFFFFF' },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 20 },

    // ═══ Portfolio Card ═══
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
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: Colors.primarySoft,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    cardIconText: { fontFamily: FontFamily.headingSemiBold, fontSize: 16, color: Colors.primary },
    cardTitleInfo: { flex: 1 },
    cardName: { fontFamily: FontFamily.headingSemiBold, fontSize: 16, color: Colors.textPrimary },
    cardDescription: { fontFamily: FontFamily.body, fontSize: 12, color: Colors.textMuted, marginTop: 2 },
    defaultBadge: {
        backgroundColor: Colors.primarySoft,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 20,
    },
    defaultBadgeText: { fontFamily: FontFamily.bodyMedium, fontSize: 10, color: Colors.primary },
    cardBody: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
    cardStat: { flex: 1 },
    statLabel: { fontFamily: FontFamily.body, fontSize: 11, color: Colors.textMuted, marginBottom: 4 },
    statValue: { fontFamily: FontFamily.headingSemiBold, fontSize: 13, color: Colors.textPrimary },
    healthRow: { flexDirection: 'row', alignItems: 'center' },
    healthDot: { width: 6, height: 6, borderRadius: 3, marginRight: 4 },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: Colors.divider,
        paddingTop: 12,
    },
    cardDate: { fontFamily: FontFamily.body, fontSize: 11, color: Colors.textMuted },
    cardArrow: { fontFamily: FontFamily.headingSemiBold, fontSize: 16, color: Colors.primary },

    // ═══ Empty State ═══
    emptyState: {
        alignItems: 'center',
        paddingTop: 80,
        paddingHorizontal: 40,
    },
    emptyIcon: { fontSize: 52, marginBottom: 16 },
    emptyTitle: { fontFamily: FontFamily.headingSemiBold, fontSize: 18, color: Colors.textPrimary, marginBottom: 8 },
    emptySubtext: { fontFamily: FontFamily.body, fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
    emptyButton: { backgroundColor: Colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 50 },
    emptyButtonText: { fontFamily: FontFamily.headingSemiBold, fontSize: 14, color: '#FFFFFF' },

    // ═══ Modal ═══
    modalOverlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'flex-end',
        zIndex: 100,
    },
    modalCard: {
        backgroundColor: Colors.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: 40,
    },
    modalTitle: { fontFamily: FontFamily.heading, fontSize: 20, color: Colors.textPrimary, marginBottom: 20 },
    inputLabel: { fontFamily: FontFamily.headingSemiBold, fontSize: 13, color: Colors.textBody, marginBottom: 8, marginTop: 12 },
    inputContainer: {
        backgroundColor: Colors.warm50,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    inputPlaceholder: { fontFamily: FontFamily.body, fontSize: 15, color: Colors.textMuted },
    editableInput: { marginTop: 6 },
    tapToEdit: { fontFamily: FontFamily.bodyMedium, fontSize: 12, color: Colors.primary },
    currencyRow: { flexDirection: 'row', gap: 10 },
    currencyChip: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: Colors.border,
        alignItems: 'center',
    },
    currencyChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primarySoft },
    currencyText: { fontFamily: FontFamily.bodyMedium, fontSize: 14, color: Colors.textSecondary },
    currencyTextActive: { color: Colors.primary, fontFamily: FontFamily.headingSemiBold },
    modalActions: { flexDirection: 'row', gap: 12, marginTop: 24 },
    cancelButton: { flex: 1, paddingVertical: 14, borderRadius: 50, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
    cancelButtonText: { fontFamily: FontFamily.bodyMedium, fontSize: 14, color: Colors.textSecondary },
    saveButton: { flex: 2, paddingVertical: 14, borderRadius: 50, backgroundColor: Colors.primary, alignItems: 'center' },
    saveButtonText: { fontFamily: FontFamily.headingSemiBold, fontSize: 14, color: '#FFFFFF' },
});
