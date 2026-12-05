import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { UpdateService, LatestRelease } from '../../services/update.service';

@Component({
  selector: 'app-about',
  templateUrl: './about.page.html',
  styleUrls: ['./about.page.scss'],
})
export class AboutPage implements OnInit {

  /** Solo en la app Android se compara la versión instalada con GitHub Releases */
  isAndroidApp = false;
  currentVersion = '';
  isLoading = false;
  /** Resultado de la última comprobación, anunciado también a lectores de pantalla */
  statusMessage = '';

  constructor(
    private updateService: UpdateService,
    private alertController: AlertController
  ) { }

  async ngOnInit() {
    this.isAndroidApp = this.updateService.isAndroidApp();
    this.currentVersion = await this.updateService.getCurrentAppVersion();
  }

  async checkVersion() {
    if (this.isLoading) return;
    this.isLoading = true;
    this.statusMessage = '';

    const result = await this.updateService.checkForUpdates();
    this.isLoading = false;

    switch (result.status) {
      case 'update-available':
        this.statusMessage = `Hay una versión nueva: ${result.latest.version}. Tienes instalada la ${result.installedVersion}.`;
        await this.presentUpdateAlert(result.installedVersion, result.latest);
        break;
      case 'up-to-date':
        this.statusMessage = `Tienes la última versión (${result.installedVersion}).`;
        await this.presentAlert('Aplicación actualizada', this.statusMessage);
        break;
      case 'error':
        this.statusMessage = 'No se pudo comprobar si hay actualizaciones. Revisa la conexión e inténtalo de nuevo.';
        await this.presentAlert('No se pudo comprobar', this.statusMessage);
        break;
    }
  }

  private async presentUpdateAlert(installedVersion: string, latest: LatestRelease) {
    const alert = await this.alertController.create({
      header: 'Nueva versión disponible',
      message: `Tienes instalada la versión ${installedVersion} y ya está disponible la ${latest.version}. ¿Quieres descargarla ahora?`,
      buttons: [
        { text: 'Más tarde', role: 'cancel' },
        { text: 'Descargar', handler: () => this.updateService.openDownload(latest.downloadUrl) },
      ],
    });
    await alert.present();
  }

  private async presentAlert(header: string, message: string) {
    const alert = await this.alertController.create({ header, message, buttons: ['Aceptar'] });
    await alert.present();
  }
}
