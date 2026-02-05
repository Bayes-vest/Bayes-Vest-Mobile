// Async Storage wrapper for auth persistence

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
    TOKEN: '@bayesvest/token',
    USER: '@bayesvest/user',
};

export const storage = {
    // Token
    async getToken(): Promise<string | null> {
        return await AsyncStorage.getItem(KEYS.TOKEN);
    },

    async setToken(token: string): Promise<void> {
        await AsyncStorage.setItem(KEYS.TOKEN, token);
    },

    // User
    async getUser<T>(): Promise<T | null> {
        const data = await AsyncStorage.getItem(KEYS.USER);
        return data ? JSON.parse(data) : null;
    },

    async setUser<T>(user: T): Promise<void> {
        await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
    },

    // Clear all auth data
    async clearAuth(): Promise<void> {
        await AsyncStorage.multiRemove([KEYS.TOKEN, KEYS.USER]);
    },
};
