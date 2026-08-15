// Cross-platform key/value storage for auth tokens, used by authStore for persisting
// the access/refresh token pair between app launches.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/** expo-secure-store is keystore/keychain-backed on iOS/Android; it has no native web implementation. */
// On native platforms this reads/writes the OS-level secure keystore; on web (which
// expo-secure-store doesn't support) it falls back to AsyncStorage instead.
export const tokenStorage = {
  getItem: (key: string) => (Platform.OS === 'web' ? AsyncStorage.getItem(key) : SecureStore.getItemAsync(key)),
  setItem: (key: string, value: string) =>
    Platform.OS === 'web' ? AsyncStorage.setItem(key, value) : SecureStore.setItemAsync(key, value),
  removeItem: (key: string) =>
    Platform.OS === 'web' ? AsyncStorage.removeItem(key) : SecureStore.deleteItemAsync(key),
};
