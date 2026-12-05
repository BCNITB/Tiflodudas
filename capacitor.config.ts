import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'Tiflodudas',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  },
  android: {
    // Android 15+ dibuja la app bajo las barras del sistema: se dejan márgenes
    // para que la barra de estado y la de navegación no tapen el contenido.
    adjustMarginsForEdgeToEdge: 'auto'
  }
};

export default config;
