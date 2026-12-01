import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Android uses appId as the app's identity: changing it later installs a
  // separate app, and the old app's data doesn't carry over.
  appId: 'com.iestin.aquariumdiary',
  appName: 'Aquarium Diary',
  webDir: 'dist',
};

export default config;
