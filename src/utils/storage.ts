import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// In-memory fallback store for environments where the native module is missing
const memoryStore: Record<string, string> = {};

export const SafeStorage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      // Direct Web fallback to ensure optimal performance
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          return window.localStorage.getItem(key);
        }
        return memoryStore[key] || null;
      }

      // Try reading from AsyncStorage. If native module is null, it will throw
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.warn(`SafeStorage: Failed to getItem for key "${key}". Falling back to in-memory storage.`, error);
      return memoryStore[key] || null;
    }
  },

  setItem: async (key: string, value: string): Promise<void> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(key, value);
          return;
        }
        memoryStore[key] = value;
        return;
      }

      // Try saving to AsyncStorage. If native module is null, it will throw
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      console.warn(`SafeStorage: Failed to setItem for key "${key}". Falling back to in-memory storage.`, error);
      memoryStore[key] = value;
    }
  },

  removeItem: async (key: string): Promise<void> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.removeItem(key);
          return;
        }
        delete memoryStore[key];
        return;
      }

      // Try removing from AsyncStorage. If native module is null, it will throw
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.warn(`SafeStorage: Failed to removeItem for key "${key}". Falling back to in-memory storage.`, error);
      delete memoryStore[key];
    }
  },
};
