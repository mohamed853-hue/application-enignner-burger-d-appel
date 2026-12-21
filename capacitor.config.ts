import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.engineerburger.callmanager',
  appName: 'Engineer Burger',
  webDir: 'dist',
  android: {
    path: 'capacitor-android',
  },
};

export default config;
