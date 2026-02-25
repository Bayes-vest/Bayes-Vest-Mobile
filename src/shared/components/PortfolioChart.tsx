// PortfolioChart - SVG sparkline chart component
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Svg, Path, Defs, LinearGradient, Stop } from 'react-native-svg';

interface PortfolioChartProps {
    data: number[];
    width?: number;
    height?: number;
    lineColor?: string;
    gradientColor?: string;
    strokeWidth?: number;
}

export function PortfolioChart({
    data,
    width = 300,
    height = 120,
    lineColor = 'rgba(255, 255, 255, 0.9)',
    gradientColor = 'rgba(255, 255, 255, 0.15)',
    strokeWidth = 2.5,
}: PortfolioChartProps) {
    if (data.length < 2) return null;

    const padding = 4;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const minVal = Math.min(...data);
    const maxVal = Math.max(...data);
    const range = maxVal - minVal || 1;

    // Generate smooth path points
    const points = data.map((val, i) => ({
        x: padding + (i / (data.length - 1)) * chartWidth,
        y: padding + chartHeight - ((val - minVal) / range) * chartHeight,
    }));

    // Create smooth bezier curve path
    let linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const cpx = (prev.x + curr.x) / 2;
        linePath += ` C ${cpx} ${prev.y}, ${cpx} ${curr.y}, ${curr.x} ${curr.y}`;
    }

    // Create filled area path (closes at bottom)
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

    return (
        <View style={[styles.container, { width, height }]}>
            <Svg width={width} height={height}>
                <Defs>
                    <LinearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={gradientColor} stopOpacity="1" />
                        <Stop offset="1" stopColor={gradientColor} stopOpacity="0" />
                    </LinearGradient>
                </Defs>
                {/* Gradient fill */}
                <Path d={areaPath} fill="url(#chartGradient)" />
                {/* Line */}
                <Path
                    d={linePath}
                    stroke={lineColor}
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </Svg>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
    },
});
