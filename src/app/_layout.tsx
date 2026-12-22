import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { Fraunces_500Medium } from '@expo-google-fonts/fraunces/500Medium';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFonts } from 'expo-font';
import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { DatabaseGate } from '@/data/DatabaseGate';
import { CloudSyncHost } from '@/features/cloud/CloudSyncHost';
import { ContentSyncHost } from '@/features/contentSync/ContentSyncHost';
import { TimerBannerHost } from '@/features/timerBanner/TimerBannerHost';
import { navigationTheme } from '@/ui/navigation';

/** The tabs sit under any screen opened from outside (a link or a timer notification). */
export const unstable_settings = { initialRouteName: '(tabs)' };

void SplashScreen.preventAutoHideAsync();

/** Root navigator for the whole app. Keeps the splash screen until the Fraunces, DM Sans and icon fonts are loaded, then waits for the database. */
export default function RootLayout() {
  const [loaded, error] = useFonts({
    ...Ionicons.font,
    Fraunces_500Medium,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });
  const ready = loaded || error !== null;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <>
      <StatusBar style="dark" />
      <DatabaseGate>
        <ThemeProvider value={navigationTheme}>
          <Stack screenOptions={{ headerShown: false }} />
          <TimerBannerHost />
          <CloudSyncHost />
          <ContentSyncHost />
        </ThemeProvider>
      </DatabaseGate>
    </>
  );
}
