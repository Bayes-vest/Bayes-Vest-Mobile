import { StatusBar } from 'expo-status-bar';
import { useState, useRef, useCallback, useEffect } from 'react';
import {
  StyleSheet,
  View,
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
import { authService } from './src/features/auth/services/authService';
import { storage } from './src/shared/services/storage';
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

type AppScreen = 'splash' | 'onboarding' | 'signup' | 'login' | 'forgotPassword' | 'otp' | 'home';
type OTPPurpose = 'emailVerification' | 'passwordReset';

export default function App() {
  const { isReady: fontsLoaded } = useFonts();
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('splash');
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [otpPurpose, setOtpPurpose] = useState<OTPPurpose>('emailVerification');
  const [loading, setLoading] = useState(false);

  // Animation
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const navigateTo = useCallback((screen: AppScreen) => {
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
    try {
      const token = await storage.getToken();
      const user = await storage.getUser<{ username: string }>();
      if (token && user) {
        setUserName(user.username || '');
        navigateTo('home');
      } else {
        navigateTo('onboarding');
      }
    } catch {
      navigateTo('onboarding');
    }
  }, [navigateTo]);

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
              setLoading(true);
              try {
                await authService.register({
                  username: data.fullName,
                  email: data.email,
                  password: data.password,
                });
                setUserEmail(data.email);
                setUserName(data.fullName);
                setOtpPurpose('emailVerification');
                navigateTo('otp');
              } catch (error: any) {
                console.error('=== SIGN UP ERROR ===');
                console.error('Status:', error?.response?.status);
                console.error('Data:', JSON.stringify(error?.response?.data, null, 2));

                let msg = 'Registration failed. Please try again.';
                if (error?.response?.data?.error) {
                  const err = error.response.data.error;
                  msg = Array.isArray(err) ? err.join(', ') : String(err);
                } else if (error?.response?.data?.message) {
                  msg = error.response.data.message;
                } else if (error?.message?.includes('Network Error')) {
                  msg = 'Cannot reach server. Check your network and API URL.';
                }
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
              setLoading(true);
              try {
                const result = await authService.login(data);
                if (result.user?.username) {
                  setUserName(result.user.username);
                }
                navigateTo('home');
              } catch (error: any) {
                const statusCode = error?.response?.status;
                const msg = error?.response?.data?.error
                  || error?.response?.data?.message
                  || 'Login failed. Please try again.';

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
              setLoading(true);
              try {
                await authService.forgotPassword(email);
                setUserEmail(email);
                setOtpPurpose('passwordReset');
                navigateTo('otp');
              } catch (error: any) {
                const msg = error?.response?.data?.error || 'Something went wrong. Please try again.';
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
                  Alert.alert(
                    '🎉 Email Verified!',
                    'Your account is all set. Please log in to continue.',
                    [{ text: 'Log In', onPress: () => navigateTo('login') }]
                  );
                } else {
                  await authService.resetPassword(userEmail, otp, '');
                  Alert.alert(
                    'Password Reset',
                    'Your password has been reset. Please log in.',
                    [{ text: 'Log In', onPress: () => navigateTo('login') }]
                  );
                }
              } catch (error: any) {
                const msg = error?.response?.data?.error || 'Invalid or expired code. Please try again.';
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
                Alert.alert('Code Sent', 'A new code has been sent to your email.');
              } catch (error: any) {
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
            onLogout={async () => {
              await authService.logout();
              setUserName('');
              navigateTo('login');
            }}
          />
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style={currentScreen === 'home' ? 'dark' : 'dark'} />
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
});
