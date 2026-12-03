import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'mx.entrevalles.vendedores',
  appName: 'Entrevalles CRM',
  webDir: 'dist',
  android: { allowMixedContent: false },
  plugins: {
    // Las llamadas a n8n salen por la red nativa de Android (sin problemas de CORS)
    CapacitorHttp: { enabled: true },
  },
};

export default config;
