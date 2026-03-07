import React from 'react';
import { View, StyleSheet, Text } from 'react-native';

interface PerformanceChartProps {
    data: number[];
    colors: string[];
    height?: number;
}

export function PerformanceChart({ data, colors, height = 120 }: PerformanceChartProps) {
    if (!data || data.length === 0) {
        return <View style={[styles.container, { height }]} />;
    }

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const stepX = 100 / (data.length - 1);

    // Convert data to SVG path or a simple flex bar representation since we don't have SVG library installed.
    // Given constraints, a simple bar chart representation using View is safest here to avoid dependency issues.

    return (
        <View style={[styles.container, { height }]}>
            {data.map((point, index) => {
                const heightPercent = ((point - min) / range) * 100;
                return (
                    <View key={index} style={styles.column}>
                        <View
                            style={[
                                styles.bar,
                                {
                                    height: `${Math.max(5, heightPercent)}%`,
                                    backgroundColor: colors[0] || '#5B4DFF'
                                }
                            ]}
                        />
                    </View>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    column: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-end',
        height: '100%',
        marginHorizontal: 2,
    },
    bar: {
        width: '100%',
        borderTopLeftRadius: 4,
        borderTopRightRadius: 4,
        opacity: 0.8,
    }
});
