export const environment = {
  firebase: {
    projectId: 'tiflo-web',
    appId: '1:1066166367070:web:38b23912714b89280d95cf',
    storageBucket: 'tiflo-web.appspot.com',
    apiKey: 'AIzaSyDgn-Le7GojAzbUYpCsZADj2Rw9A2z5ymw',
    authDomain: 'tiflo-web.firebaseapp.com',
    messagingSenderId: '1066166367070',
    measurementId: 'G-G5YLMPVQ9S',
    vapidKey: '',
  },
  production: true,
  /**
   * Notificaciones push en la app Android/iOS. Requieren google-services.json
   * (Android) o GoogleService-Info.plist (iOS): sin ellos, register() cierra la app.
   */
  nativePushEnabled: false,
  geminiApiKey: 'AIzaSyC6sbVthz1jgsRvRm_V5f2Dqnj-GPZzRWM',
};
