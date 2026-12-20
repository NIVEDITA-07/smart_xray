import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.iitm.coers.smartxray',
  appName: 'Smart X-Ray',
  webDir: 'dist',
  android: {
    backgroundColor: '#0F172A',
    allowMixedContent: true,
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
