import * as SecureStore from 'expo-secure-store';

// The refresh token keeps the person logged in. It stays in the phone's secure storage.
const key = 'refreshToken';
export const readToken = () => SecureStore.getItemAsync(key);
export const saveToken = (token: string) => SecureStore.setItemAsync(key, token);
export const deleteToken = () => SecureStore.deleteItemAsync(key);
