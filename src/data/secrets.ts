import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const CLOUD_TOKEN_KEY = 'githubCloudToken';

/** Reads the cloud backup login from the phone's encrypted storage ('' when signed out or on web). */
export async function readCloudToken(): Promise<string> {
  if (Platform.OS === 'web') return '';
  return (await SecureStore.getItemAsync(CLOUD_TOKEN_KEY)) ?? '';
}

/** Stores the cloud backup login in the phone's encrypted storage. */
export async function saveCloudToken(token: string): Promise<void> {
  if (Platform.OS === 'web') return;
  await SecureStore.setItemAsync(CLOUD_TOKEN_KEY, token);
}

/** Removes the cloud backup login from the phone. */
export async function deleteCloudToken(): Promise<void> {
  if (Platform.OS === 'web') return;
  await SecureStore.deleteItemAsync(CLOUD_TOKEN_KEY);
}
