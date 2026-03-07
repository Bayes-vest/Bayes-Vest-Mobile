import { StatusBar } from 'expo-status-bar';
import { useState, useRef, useCallback, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import {
  SplashScreen,
  OnboardingScreen,
  SignUpScreen,
  LoginScreen,
  ForgotPasswordScreen,
  OTPVerificationScreen,
} from './src/features/auth/screens';
import { HomeScreen } from './src/features/home/screens/HomeScreen';
import { AlertsScreen } from './src/features/alerts/screens/AlertsScreen';
import { PersonalityTestScreen } from './src/features/settings/screens/PersonalityTestScreen';
import { RecommendationsScreen } from './src/features/insights/screens/RecommendationsScreen';
import { PersonalInfoScreen } from './src/features/settings/screens/PersonalInfoScreen';
import { InsightsScreen } from './src/features/insights/screens/InsightsScreen';
import { StockPredictionScreen } from './src/features/insights/screens/StockPredictionScreen';
import { PortfolioListScreen } from './src/features/portfolio/screens/PortfolioListScreen';
import { PortfolioDetailScreen } from './src/features/portfolio/screens/PortfolioDetailScreen';
import { ProfileScreen } from './src/features/settings/screens/ProfileScreen';
import { SecurityScreen } from './src/features/settings/screens/SecurityScreen';
import { PreferencesScreen } from './src/features/settings/screens/PreferencesScreen';
import { SupportScreen } from './src/features/settings/screens/SupportScreen';
import { authService } from './src/features/auth/services/authService';
import { storage } from './src/shared/services/storage';
import { analytics } from './src/shared/services/analytics';
import { BottomNavBar, TabName } from './src/shared/components/BottomNavBar';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from './src/shared/constants';
import { useFonts } from './src/shared/hooks';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Loading screen while fonts load
function LoadingScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#FFFFFF" />
    </View>
  );
}

type AppScreen = 'splash' | 'onboarding' | 'signup' | 'login' | 'forgotPassword' | 'otp' | 'home' | 'portfolio' | 'portfolioDetail' | 'insights' | 'profile' | 'alerts' | 'personalityTest' | 'recommendations' | 'personalInfo' | 'stockPrediction' | 'security' | 'preferences' | 'support';
type OTPPurpose = 'emailVerification' | 'passwordReset';

// Screens that show the bottom nav bar
const TABBED_SCREENS: AppScreen[] = ['home', 'portfolio', 'portfolioDetail', 'insights', 'profile', 'alerts', 'recommendations'];

// Map screen to active tab
function getActiveTab(screen: AppScreen): TabName {
  if (screen === 'portfolio' || screen === 'portfolioDetail') return 'portfolio';
  if (screen === 'insights' || screen === 'recommendations') return 'insights';
  if (screen === 'profile' || screen === 'personalityTest' || screen === 'personalInfo') return 'profile';
  return 'home';
}

export default function App() {
  const { isReady: fontsLoaded } = useFonts();
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('splash');
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [otpPurpose, setOtpPurpose] = useState<OTPPurpose>('emailVerification');
  const [loading, setLoading] = useState(false);
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<string>('');
  const [selectedPredictionSymbol, setSelectedPredictionSymbol] = useState<string>('');

  // Animation
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const navigateTo = useCallback((screen: AppScreen) => {
    analytics.navigate(currentScreen, screen);
    // Slide out current screen
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -SCREEN_WIDTH * 0.3,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Switch screen
      setCurrentScreen(screen);

      // Reset position to right side
      slideAnim.setValue(SCREEN_WIDTH * 0.3);
      fadeAnim.setValue(0);

      // Slide in new screen
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 80,
          friction: 12,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [slideAnim, fadeAnim]);

  // Check for existing auth session when splash finishes
  const handleSplashFinish = useCallback(async () => {
    analytics.splashScreenFinished();
    try {
      const token = await storage.getToken();
      const user = await storage.getUser<{ username: string }>();
      if (token && user) {
        analytics.sessionRestored(user.username || 'unknown');
        setUserName(user.username || '');
        navigateTo('home');
      } else {
        navigateTo('onboarding');
      }
    } catch {
      analytics.errorOccurred('handleSplashFinish', 'Failed to check stored session');
      navigateTo('onboarding');
    }
  }, [navigateTo]);

  // Handle tab press from BottomNavBar — must be before early returns (Rules of Hooks)
  const handleTabPress = useCallback((tab: TabName) => {
    const screenMap: Record<TabName, AppScreen> = {
      home: 'home',
      portfolio: 'portfolio',
      insights: 'insights',
      profile: 'profile',
    };
    navigateTo(screenMap[tab]);
  }, [navigateTo]);

  const showBottomNav = TABBED_SCREENS.includes(currentScreen);

  if (!fontsLoaded) {
    return <LoadingScreen />;
  }

  // ── Splash (no animation) ──
  if (currentScreen === 'splash') {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  // ── Onboarding (no animation wrapper) ──
  if (currentScreen === 'onboarding') {
    return <OnboardingScreen onComplete={() => navigateTo('signup')} />;
  }

  // ── Render the animated auth/home screens ──
  const renderScreen = () => {
    switch (currentScreen) {
      case 'signup':
        return (
          <SignUpScreen
            onSignUp={async (data) => {
              analytics.signUpSubmitted(data.email);
              setLoading(true);
              try {
                await authService.register({
                  username: data.fullName,
                  email: data.email,
                  password: data.password,
                });
                analytics.signUpSuccess(data.email);
                setUserEmail(data.email);
                setUserName(data.fullName);
                setOtpPurpose('emailVerification');
                navigateTo('otp');
              } catch (error: any) {
                const statusCode = error?.response?.status;
                let msg = 'Registration failed. Please try again.';
                if (error?.response?.data?.error) {
                  const err = error.response.data.error;
                  msg = Array.isArray(err) ? err.join(', ') : String(err);
                } else if (error?.response?.data?.message) {
                  msg = error.response.data.message;
                } else if (error?.message?.includes('Network Error')) {
                  msg = 'Cannot reach server. Check your network and API URL.';
                }
                analytics.signUpFailed(`${statusCode || 'network'}: ${msg}`);
                Alert.alert('Sign Up Failed', msg);
              } finally {
                setLoading(false);
              }
            }}
            onGoToLogin={() => navigateTo('login')}
            loading={loading}
          />
        );

      case 'login':
        return (
          <LoginScreen
            onLogin={async (data) => {
              analytics.loginSubmitted(data.email);
              setLoading(true);
              try {
                const result = await authService.login(data);
                if (result.user?.username) {
                  setUserName(result.user.username);
                }
                analytics.loginSuccess(data.email);
                navigateTo('home');
              } catch (error: any) {
                const statusCode = error?.response?.status;
                const msg = error?.response?.data?.error
                  || error?.response?.data?.message
                  || 'Login failed. Please try again.';

                analytics.loginFailed(`${statusCode || 'network'}: ${msg}`);
                if (statusCode === 403) {
                  setUserEmail(data.email);
                  setOtpPurpose('emailVerification');
                  Alert.alert('Email Not Verified', 'Please verify your email first.', [
                    { text: 'Verify Now', onPress: () => navigateTo('otp') },
                  ]);
                } else {
                  Alert.alert('Login Failed', msg);
                }
              } finally {
                setLoading(false);
              }
            }}
            onGoToSignUp={() => navigateTo('signup')}
            onForgotPassword={() => navigateTo('forgotPassword')}
            loading={loading}
          />
        );

      case 'forgotPassword':
        return (
          <ForgotPasswordScreen
            onSubmit={async (email) => {
              analytics.forgotPasswordRequested(email);
              setLoading(true);
              try {
                await authService.forgotPassword(email);
                setUserEmail(email);
                setOtpPurpose('passwordReset');
                navigateTo('otp');
              } catch (error: any) {
                const msg = error?.response?.data?.error || 'Something went wrong. Please try again.';
                analytics.forgotPasswordFailed(msg);
                Alert.alert('Error', msg);
              } finally {
                setLoading(false);
              }
            }}
            onGoBack={() => navigateTo('login')}
            loading={loading}
          />
        );

      case 'otp':
        return (
          <OTPVerificationScreen
            email={userEmail}
            onVerify={async (otp) => {
              setLoading(true);
              try {
                if (otpPurpose === 'emailVerification') {
                  await authService.verifyEmail(userEmail, otp);
                  analytics.emailVerified(userEmail);
                  Alert.alert(
                    '🎉 Email Verified!',
                    'Your account is all set. Please log in to continue.',
                    [{ text: 'Log In', onPress: () => navigateTo('login') }]
                  );
                } else {
                  await authService.resetPassword(userEmail, otp, '');
                  analytics.passwordResetSuccess();
                  Alert.alert(
                    'Password Reset',
                    'Your password has been reset. Please log in.',
                    [{ text: 'Log In', onPress: () => navigateTo('login') }]
                  );
                }
              } catch (error: any) {
                const msg = error?.response?.data?.error || 'Invalid or expired code. Please try again.';
                if (otpPurpose === 'emailVerification') {
                  analytics.emailVerificationFailed(msg);
                } else {
                  analytics.passwordResetFailed(msg);
                }
                Alert.alert('Verification Failed', msg);
              } finally {
                setLoading(false);
              }
            }}
            onResend={async () => {
              try {
                if (otpPurpose === 'emailVerification') {
                  await authService.resendOTP(userEmail);
                } else {
                  await authService.forgotPassword(userEmail);
                }
                analytics.otpResent(userEmail);
                Alert.alert('Code Sent', 'A new code has been sent to your email.');
              } catch (error: any) {
                analytics.errorOccurred('otpResend', 'Could not resend code');
                Alert.alert('Error', 'Could not resend code. Please try again.');
              }
            }}
            onGoBack={() => {
              if (otpPurpose === 'emailVerification') {
                navigateTo('signup');
              } else {
                navigateTo('forgotPassword');
              }
            }}
          />
        );

      case 'home':
        return (
          <HomeScreen
            userName={userName}
            onNavigateToPortfolio={() => navigateTo('portfolio')}
            navigation={{ navigate: (s: any, p?: any) => {/* Mock */ } }}
          />
        );

      case 'portfolio':
        return (
          <PortfolioListScreen
            onSelectPortfolio={(id) => {
              setSelectedPortfolioId(id);
              navigateTo('portfolioDetail');
            }}
            onLogout={async () => {
              await authService.logout();
              analytics.logoutCompleted();
              setUserName('');
              navigateTo('login');
            }}
          />
        );

      case 'portfolioDetail':
        return (
          <PortfolioDetailScreen
            portfolioId={selectedPortfolioId}
            onGoBack={() => navigateTo('portfolio')}
          />
        );

      case 'insights':
        return <InsightsScreen navigation={{ navigate: (s: any, p?: any) => { } } as any} />;

      case 'alerts':
        return <AlertsScreen navigation={{ goBack: () => navigateTo('home') } as any} />;

      case 'personalityTest':
        return <PersonalityTestScreen navigation={{ goBack: () => navigateTo('profile') } as any} />;

      case 'recommendations':
        return (
          <RecommendationsScreen
            onGoBack={() => navigateTo('home')}
            onSelectPrediction={(symbol: string) => {
              setSelectedPredictionSymbol(symbol);
              navigateTo('stockPrediction');
            }}
          />
        );

      case 'stockPrediction':
        return (
          <StockPredictionScreen
            symbol={selectedPredictionSymbol}
            onGoBack={() => navigateTo('home')}
          />
        );

      case 'personalInfo':
        return <PersonalInfoScreen navigation={{ goBack: () => navigateTo('profile') } as any} />;

      case 'profile':
        return (
          <ProfileScreen
            userName={userName}
            userEmail={userEmail}
            onLogout={async () => {
              await authService.logout();
              analytics.logoutCompleted();
              setUserName('');
              navigateTo('login');
            }}
            onNavigate={(screen) => {
              if (screen === 'PersonalInfo') navigateTo('personalInfo');
              if (screen === 'PersonalityTest') navigateTo('personalityTest');
              if (screen === 'Security') navigateTo('security');
              if (screen === 'Preferences') navigateTo('preferences');
              if (screen === 'Support') navigateTo('support');
              if (screen === 'Alerts' || screen === 'Insights') navigateTo('home');
            }}
          />
        );

      case 'security':
        return (
          <SecurityScreen
            onGoBack={() => navigateTo('profile')}
          />
        );

      case 'preferences':
        return (
          <PreferencesScreen
            onGoBack={() => navigateTo('profile')}
          />
        );

      case 'support':
        return (
          <SupportScreen
            onGoBack={() => navigateTo('profile')}
          />
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Animated.View
        style={[
          styles.screenWrapper,
          {
            transform: [{ translateX: slideAnim }],
            opacity: fadeAnim,
          },
        ]}
      >
        {renderScreen()}
      </Animated.View>
      {showBottomNav && (
        <BottomNavBar
          activeTab={getActiveTab(currentScreen)}
          onTabPress={handleTabPress}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  screenWrapper: {
    flex: 1,
  },
  placeholderScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    paddingHorizontal: 40,
  },
  placeholderIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primarySoft,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    marginBottom: 20,
  },
  placeholderTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 22,
    color: '#1C1917',
    marginBottom: 8,
  },
  placeholderText: {
    fontFamily: 'Urbanist_400Regular',
    fontSize: 15,
    color: '#78716C',
    textAlign: 'center',
  },
});
