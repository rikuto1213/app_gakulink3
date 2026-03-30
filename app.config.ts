import type { ExpoConfig, ConfigContext } from 'expo/config';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

type AppJson = {
  expo: ExpoConfig;
};

const appJsonPath = resolve(process.cwd(), 'app.json');
const appJson = JSON.parse(readFileSync(appJsonPath, 'utf-8')) as AppJson;

export default ({ config }: ConfigContext): ExpoConfig => {
  const baseConfig = appJson.expo;

  return {
    ...config,
    ...baseConfig,
    ios: {
      ...baseConfig.ios,
      config: {
        ...baseConfig.ios?.config,
        googleMapsApiKey:
          process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_IOS ??
          baseConfig.ios?.config?.googleMapsApiKey,
      },
    },
    android: {
      ...baseConfig.android,
      config: {
        ...baseConfig.android?.config,
        googleMaps: {
          ...baseConfig.android?.config?.googleMaps,
          apiKey:
            process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID ??
            baseConfig.android?.config?.googleMaps?.apiKey,
        },
      },
    },
  };
};
