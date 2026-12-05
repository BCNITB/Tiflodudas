import { Component, OnInit } from '@angular/core';
import { ThemeService } from '../../services/theme.service';
import { PushNotifications, Token, PushNotificationSchema, ActionPerformed, RegistrationError } from '@capacitor/push-notifications';
import { Capacitor } from '@capacitor/core';
import { ToastController } from '@ionic/angular';
import { PushNotificationService } from '../../services/push-notification.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
})
export class SettingsPage implements OnInit {

  selectedTheme: string;
  fontMultiplier: number;
  selectedFontFamily: string;
  selectedLineHeight: number;
  selectedTextAlign: string;
  customBackgroundColor: string;
  customTextColor: string;
  contrastRatio: number = 0;

  pushNotificationsEnabled: boolean = false;
  /** Notificaciones push disponibles (app nativa con Firebase configurado) */
  readonly pushAvailable = PushNotificationService.isAvailable();

  constructor(private themeService: ThemeService, private toastController: ToastController) { }

  ngOnInit() {
    this.selectedTheme = this.themeService.getTheme();
    this.fontMultiplier = this.themeService.getFontMultiplier();
    this.selectedFontFamily = this.themeService.getFontFamily();
    this.selectedLineHeight = this.themeService.getLineHeight();
    this.selectedTextAlign = this.themeService.getTextAlign();
    this.customBackgroundColor = localStorage.getItem('customBackgroundColor') || '#FFFFFF';
    this.customTextColor = localStorage.getItem('customTextColor') || '#000000';
    this.calculateContrastRatio();
    this.checkPermissions();
  }

  async checkPermissions() {
    if (this.pushAvailable) {
      const permStatus = await PushNotifications.checkPermissions();
      this.pushNotificationsEnabled = permStatus.receive === 'granted';
    }
  }

  togglePushNotifications() {
    if (this.pushNotificationsEnabled) {
      this.registerPushNotifications();
    } else {
      this.unregisterPushNotifications();
    }
  }

  async registerPushNotifications() {
    if (this.pushAvailable) {
      let permStatus = await PushNotifications.requestPermissions();

      if (permStatus.receive === 'granted') {
        await PushNotifications.register();
        this.presentToast('Notificaciones push activadas.', 'success');
        this.pushNotificationsEnabled = true;
      } else {
        this.presentToast('Permiso de notificaciones denegado.', 'danger');
        this.pushNotificationsEnabled = false;
      }

      PushNotifications.addListener('registration', (token: Token) => {
        console.log('Push registration success, token: ' + token.value);
        // TODO: Send this token to your backend server to associate with the user
      });

      PushNotifications.addListener('registrationError', (error: RegistrationError) => {
        console.error('Error on registration: ' + JSON.stringify(error));
        this.presentToast('Error al registrar notificaciones.', 'danger');
        this.pushNotificationsEnabled = false;
      });

      PushNotifications.addListener('pushNotificationReceived', (notification: PushNotificationSchema) => {
        console.log('Push received: ' + JSON.stringify(notification));
        this.presentToast(`Notificación recibida: ${notification.title}`, 'primary');
      });

      PushNotifications.addListener('pushNotificationActionPerformed', (notification: ActionPerformed) => {
        console.log('Push action performed: ' + JSON.stringify(notification));
        // Handle notification tap
      });
    } else {
      this.presentToast('Las notificaciones push solo están disponibles en dispositivos móviles.', 'warning');
      this.pushNotificationsEnabled = false;
    }
  }

  async unregisterPushNotifications() {
    if (this.pushAvailable) {
      // En Capacitor 4 y 5, no hay un método directo para "desregistrar".
      // La acción del usuario de deshabilitar las notificaciones en la configuración del sistema es la forma principal.
      // Lo que podemos hacer es informar al usuario y, si tuviéramos un backend,
      // podríamos eliminar el token de allí.
      await PushNotifications.removeAllListeners();
      this.presentToast('Notificaciones push desactivadas. Para reactivarlas, vuelve a activar el interruptor.', 'medium');
      console.log('Push notifications unregistered (listeners removed).');
    }
  }

  async presentToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message: message,
      duration: 6000,
      color: color,
      buttons: [{ text: 'Cerrar', role: 'cancel' }],
    });
    toast.present();
  }

  changeTheme() {
    if (this.selectedTheme === 'custom') {
      this.themeService.setTheme('custom', this.customBackgroundColor, this.customTextColor);
    } else {
      this.themeService.setTheme(this.selectedTheme);
    }
  }

  changeCustomColor() {
    this.calculateContrastRatio();
    if (this.selectedTheme === 'custom') {
      this.themeService.setTheme('custom', this.customBackgroundColor, this.customTextColor);
    }
  }

  changeFontMultiplier() {
    this.themeService.setFontMultiplier(this.fontMultiplier);
  }

  changeFontFamily() {
    this.themeService.setFontFamily(this.selectedFontFamily);
  }

  changeLineHeight() {
    this.themeService.setLineHeight(this.selectedLineHeight);
  }

  changeTextAlign() {
    this.themeService.setTextAlign(this.selectedTextAlign);
  }

  resetSettings() {
    this.themeService.resetAllSettings();
    this.selectedTheme = this.themeService.getTheme();
    this.fontMultiplier = this.themeService.getFontMultiplier();
    this.selectedFontFamily = this.themeService.getFontFamily();
    this.selectedLineHeight = this.themeService.getLineHeight();
    this.selectedTextAlign = this.themeService.getTextAlign();
    this.customBackgroundColor = localStorage.getItem('customBackgroundColor') || '#FFFFFF';
    this.customTextColor = localStorage.getItem('customTextColor') || '#000000';
    this.calculateContrastRatio();
  }

  calculateContrastRatio() {
    this.contrastRatio = this.themeService.getContrastRatio(this.customBackgroundColor, this.customTextColor);
  }

}
