import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.aquariumdiary',
  appName: 'Aquarium Diary',
  webDir: 'out',
  bundledWebRuntime: false,
  server: {
    url: 'http://localhost:3000', // Change this to your server URL or use the bundled assets
  },
};

export default config;