import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';
import { environment } from './environments/environment';
import { Capacitor } from '@capacitor/core';

if (environment.production) {
  enableProdMode();
}

// La app nativa no usa service worker: se elimina el que registraron versiones anteriores
if (Capacitor.isNativePlatform() && 'serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations()
    .then(registrations => registrations.forEach(registration => registration.unregister()))
    .catch(() => { /* sin service worker: nada que hacer */ });
}

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.log(err));
