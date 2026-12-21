/**
 * Build number set by the APK workflow (the GitHub run number, same as "build N" on the release).
 * Undefined in Expo Go and dev builds.
 */
export const buildNumber: string | undefined = process.env.EXPO_PUBLIC_BUILD_NUMBER || undefined;

/** "Version 1.0.12 · build 12" in the APK, "Version: dev (Expo Go)" while developing. */
export function versionText(): string {
  return buildNumber
    ? `Version 1.0.${buildNumber} · build ${buildNumber}`
    : 'Version: dev (Expo Go)';
}
