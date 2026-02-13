// Font loading hook - Plus Jakarta Sans + Urbanist

import { useFonts as useGoogleFonts } from 'expo-font';
import {
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
    Urbanist_400Regular,
    Urbanist_500Medium,
    Urbanist_600SemiBold,
    Urbanist_700Bold,
} from '@expo-google-fonts/urbanist';

export const useFonts = () => {
    const [fontsLoaded, fontError] = useGoogleFonts({
        // Plus Jakarta Sans (Headings, Labels, Buttons)
        PlusJakartaSans_500Medium,
        PlusJakartaSans_600SemiBold,
        PlusJakartaSans_700Bold,
        PlusJakartaSans_800ExtraBold,
        // Urbanist (Body, Descriptions)
        Urbanist_400Regular,
        Urbanist_500Medium,
        Urbanist_600SemiBold,
        Urbanist_700Bold,
    });

    return {
        fontsLoaded,
        fontError,
        isReady: fontsLoaded && !fontError,
    };
};
