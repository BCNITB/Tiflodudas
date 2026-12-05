// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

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
  production: false,
  /**
   * Notificaciones push en la app Android/iOS. Requieren google-services.json
   * (Android) o GoogleService-Info.plist (iOS): sin ellos, register() cierra la app.
   */
  nativePushEnabled: false,
  geminiApiKey: 'AIzaSyC6sbVthz1jgsRvRm_V5f2Dqnj-GPZzRWM',
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
