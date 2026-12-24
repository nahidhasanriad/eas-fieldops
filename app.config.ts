import type { ExpoConfig } from 'expo/config';

/**
 * EAS Update runtimeVersion policy:
 * - Uses "appVersion" so OTA updates are compatible only with native builds
 *   that share the same app version. Bump "version" when you ship a native change.
 * - OTA updates (JS/assets) can be published to the configured channels without
 *   a new store build, but native code/config-plugin changes REQUIRE a new build.
 */
// Replace with the real EAS project ID after running `eas init`.
const EAS_PROJECT_ID = '1f356ffd-b6d8-4714-b1b5-032ea120ccba';
const EAS_UPDATE_URL = `https://u.expo.dev/${EAS_PROJECT_ID}`;

const config: ExpoConfig = {
  name: 'FieldOps',
  slug: 'fieldops',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  scheme: 'fieldops',
  userInterfaceStyle: 'automatic',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.fieldops.app',
  },
  android: {
    package: 'com.fieldops.app',
    adaptiveIcon: {
      backgroundColor: '#0B1F3A',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    favicon: './assets/favicon.png',
    bundler: 'metro',
  },
  plugins: ['expo-router', 'expo-updates'],
  experiments: {
    typedRoutes: true,
  },
  /**
   * runtimeVersion policy "appVersion":
   * - OTA updates are only delivered to builds with the same app version.
   * - Bump `version` (and therefore runtimeVersion) whenever a native change is made
   *   (native modules, config plugins, SDK/runtime upgrades, native project config).
   * - JS/asset-only changes can be shipped via OTA within the same app version.
   * This prevents incompatible updates from reaching native runtimes.
   */
  runtimeVersion: {
    policy: 'appVersion',
  },
  updates: {
    // EAS Update URL (derived from the EAS project ID).
    url: EAS_UPDATE_URL,
    // Controlled check/download on app start (see src/hooks/useOtaUpdates.ts).
    // Downloaded updates are applied on next launch (never forced mid-session).
    checkAutomatically: 'ON_LOAD',
    fallbackToCacheTimeout: 0,
  },
  extra: {
    eas: {
      // Must match the project ID used in updates.url.
      projectId: EAS_PROJECT_ID,
    },
    appEnv: process.env.APP_ENV ?? 'development',
  },
  "owner": "nahidhasanriads-team",
};

export default config;
