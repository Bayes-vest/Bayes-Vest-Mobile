// Font loading hook using expo-google-fonts

import { useFonts as useGoogleFonts } from 'expo-font';
import {
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';

export const useFonts = () => {
    const [fontsLoaded, fontError] = useGoogleFonts({
        PlusJakartaSans_400Regular,
        PlusJakartaSans_500Medium,
        PlusJakartaSans_600SemiBold,
        PlusJakartaSans_700Bold,
        PlusJakartaSans_800ExtraBold,
    });

    return {
        fontsLoaded,
        fontError,
        // Use this to check if fonts are ready
        isReady: fontsLoaded && !fontError,
    };
};
