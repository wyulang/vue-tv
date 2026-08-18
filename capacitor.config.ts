import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.wyulang',
  appName: '英语每日读',
  webDir: 'dist',
  android: {
    buildOptions: {
      "keystorePath": "my-app.jks",
      "keystorePassword": "wrr&31511",
      "keystoreAlias": "wyulang",
      "keystoreAliasPassword": "wrr&31511",
      "releaseType": "APK",
      "signingType":"apksigner"
    }
  }
};

export default config;
