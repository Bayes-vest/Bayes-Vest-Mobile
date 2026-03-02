// BottomNavBar - Reusable bottom navigation with Ionicons
import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily } from '../constants';

export type TabName = 'home' | 'portfolio' | 'insights' | 'profile';

interface Tab {
    key: TabName;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    activeIcon: keyof typeof Ionicons.glyphMap;
}

const TABS: Tab[] = [
    { key: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
    { key: 'portfolio', label: 'Portfolio', icon: 'briefcase-outline', activeIcon: 'briefcase' },
    { key: 'insights', label: 'Insights', icon: 'bulb-outline', activeIcon: 'bulb' },
    { key: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

interface BottomNavBarProps {
    activeTab: TabName;
    onTabPress: (tab: TabName) => void;
}

export function BottomNavBar({ activeTab, onTabPress }: BottomNavBarProps) {
    return (
        <View style={styles.container}>
            {TABS.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                    <TouchableOpacity
                        key={tab.key}
                        style={styles.tab}
                        onPress={() => onTabPress(tab.key)}
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name={isActive ? tab.activeIcon : tab.icon}
                            size={24}
                            color={isActive ? Colors.primary : Colors.textMuted}
                        />
                        <Text
                            style={[
                                styles.label,
                                isActive ? styles.labelActive : styles.labelInactive,
                            ]}
                        >
                            {tab.label}
                        </Text>
                        {isActive && <View style={styles.activeIndicator} />}
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        backgroundColor: Colors.surface,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingBottom: Platform.OS === 'ios' ? 24 : 8,
        paddingTop: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 8,
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 2,
        position: 'relative',
    },
    label: {
        fontSize: 11,
        letterSpacing: 0.2,
        marginTop: 3,
    },
    labelActive: {
        fontFamily: FontFamily.headingSemiBold,
        color: Colors.primary,
    },
    labelInactive: {
        fontFamily: FontFamily.body,
        color: Colors.textMuted,
    },
    activeIndicator: {
        position: 'absolute',
        top: -1,
        width: 20,
        height: 3,
        backgroundColor: Colors.primary,
        borderRadius: 2,
    },
});
