import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native';
import { SplashScreen } from './src/features/auth/screens';
import { Colors, Spacing, BorderRadius, FontSize, FontFamily } from './src/shared/constants';
import { useFonts } from './src/shared/hooks';

// Loading screen while fonts load
function LoadingScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#613DE4', justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#FFFFFF" />
    </View>
  );
}

// Main landing screen (shown after splash)
function LandingScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>BayesVest</Text>
        <Text style={styles.tagline}>AI-Powered Investment Insights</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Your Portfolio,{'\n'}Smarter.</Text>
          <Text style={styles.heroSubtitle}>
            Track your investments and get personalized AI recommendations based on Bayesian analysis.
          </Text>
        </View>

        {/* Quick Stats Preview */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>$0.00</Text>
            <Text style={styles.statLabel}>Total Value</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, styles.positive]}>+0.00%</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>--</Text>
            <Text style={styles.statLabel}>Health Score</Text>
          </View>
        </View>

        {/* Feature Cards */}
        <Text style={styles.sectionTitle}>Features</Text>

        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>📊</Text>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Portfolio Tracking</Text>
            <Text style={styles.featureDesc}>Track multiple portfolios with real-time valuations</Text>
          </View>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>🤖</Text>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>AI Predictions</Text>
            <Text style={styles.featureDesc}>Bayesian confidence-rated buy/hold/sell signals</Text>
          </View>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>⚖️</Text>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Rebalancing</Text>
            <Text style={styles.featureDesc}>Smart suggestions based on your risk profile</Text>
          </View>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>🔔</Text>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Alerts</Text>
            <Text style={styles.featureDesc}>Get notified when predictions change</Text>
          </View>
        </View>

        {/* CTA Buttons */}
        <TouchableOpacity style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Get Started</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>I have an account</Text>
        </TouchableOpacity>

        {/* Footer */}
        <Text style={styles.footer}>
          Powered by Bayesian ML • Not financial advice
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  const { isReady: fontsLoaded } = useFonts();
  const [showSplash, setShowSplash] = useState(true);

  // Show loading screen while fonts are loading
  if (!fontsLoaded) {
    return <LoadingScreen />;
  }

  if (showSplash) {
    return (
      <TouchableOpacity
        style={{ flex: 1 }}
        activeOpacity={1}
        onPress={() => setShowSplash(false)}
      >
        <SplashScreen />
        <View style={{ position: 'absolute', bottom: 50, left: 0, right: 0, alignItems: 'center' }}>
          <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, fontFamily: FontFamily.regular }}>
            Tap anywhere to continue
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return <LandingScreen />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  logo: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xxl,
    color: Colors.primary,
    letterSpacing: 1,
  },
  tagline: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  hero: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.xxl,
  },
  heroTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 36,
    color: Colors.textBody,
    lineHeight: 44,
  },
  heroSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
    lineHeight: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xxl,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginHorizontal: Spacing.xs,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.textBody,
  },
  statLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
  positive: {
    color: Colors.success,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.textBody,
    marginBottom: Spacing.base,
  },
  featureCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    alignItems: 'center',
  },
  featureIcon: {
    fontSize: 28,
    marginRight: Spacing.base,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.textBody,
  },
  featureDesc: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.base,
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  primaryButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.black,
  },
  secondaryButton: {
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.base,
    alignItems: 'center',
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  secondaryButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.textBody,
  },
  footer: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xxl,
    marginBottom: Spacing.xxl,
  },
});
