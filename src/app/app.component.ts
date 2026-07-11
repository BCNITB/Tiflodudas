import { Component, HostListener } from '@angular/core';
import { Platform, AlertController } from '@ionic/angular';
import { ThemeService } from './services/theme.service';
import { UpdateService } from './services/update.service';
import { Router } from '@angular/router';
import { PushNotificationService } from './services/push-notification.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent {
  
  logged: string;
  isMobileView: boolean;
  isAdmin: boolean = false; // TODO: Implement logic to check if the user is an admin
  showTabs: boolean;
  menuCollapsed: boolean = false;

  constructor(
    private platform: Platform, 
    private themeService: ThemeService, 
    private updateService: UpdateService, 
    private alertController: AlertController, 
    private router: Router,
    private pushNotificationService: PushNotificationService
  ) {
    this.initializeApp();
    this.checkPlatform();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    if (event.shiftKey && event.altKey && event.key === 'I') {
      this.router.navigate(['/']);
    } else if (event.shiftKey && event.altKey && event.key === 'C') {
      this.router.navigate(['/tabs/consult']);
    } else if (event.shiftKey && event.altKey && event.key === 'B') {
      this.router.navigate(['/tabs/search']);
    } else if (event.shiftKey && event.altKey && event.key === 'O') {
      this.toggleMenuCollapse();
    } else if (event.key === 'Tab' && !event.shiftKey) {
      // Handle Tab from the last menu item to the main content
      this.handleTabFromMenu(event);
    }
  }

  initializeApp() {
    this.platform.ready().then(async () => {
      this.checkPlatform();
      this.pushNotificationService.initPush();
      // Check for updates after platform is ready
      // const updateInfo = await this.updateService.checkForUpdates();
      // if (updateInfo) {
      //   this.presentUpdateAlert(updateInfo.newVersion, updateInfo.downloadUrl);
      // }
    });
  }

  async presentUpdateAlert(newVersion: string, downloadUrl: string) {
    const alert = await this.alertController.create({
      header: 'Nueva Versión Disponible',
      message: `Hay una nueva versión (${newVersion}) de la aplicación disponible. ¿Deseas descargarla ahora?`,
      buttons: [
        {
          text: 'Más Tarde',
          role: 'cancel',
          handler: () => {
            console.log('Update deferred');
          },
        },
        {
          text: 'Descargar',
          handler: () => {
            window.open(downloadUrl, '_system');
          },
        },
      ],
    });

    await alert.present();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.checkPlatform();
  }

  private checkPlatform() {
    this.isMobileView = this.platform.width() < 768;
    const isApp = this.platform.is('hybrid');
    const isMobileWeb = this.isMobileView && !isApp;
    this.showTabs = isApp || isMobileWeb;
  }

  toggleMenuCollapse() {
    this.menuCollapsed = !this.menuCollapsed;
  }

  skipToContent(event: Event) {
    event.preventDefault();
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.focus();
      // Try to find the first heading or title and focus it
      const firstHeading = mainContent.querySelector('ion-title, h1, h2, [role="heading"]');
      if (firstHeading) {
        (firstHeading as HTMLElement).setAttribute('tabindex', '-1');
        (firstHeading as HTMLElement).focus();
      }
    }
  }

  private handleTabFromMenu(event: KeyboardEvent) {
    const menu = document.querySelector('ion-menu');
    if (!menu) return;

    // Check if the current focus is within the last item of the menu
    const menuItems = Array.from(menu.querySelectorAll('ion-item'));
    const lastMenuItem = menuItems[menuItems.length - 1];

    if (lastMenuItem && (document.activeElement === lastMenuItem || lastMenuItem.contains(document.activeElement))) {
      // Find the first visible focusable element outside the menu
      const focusableSelector = [
        'button', '[href]', 'input', 'select', 'textarea', '[tabindex]:not([tabindex="-1"])',
        'ion-button', 'ion-menu-button', 'summary', 'a', 'ion-select', 'ion-checkbox',
        'ion-radio', 'ion-toggle', 'ion-searchbar', 'ion-segment-button', 'ion-item[button]',
        'ion-datetime', 'ion-range'
      ].join(', ');

      const allFocusable = Array.from(document.querySelectorAll(focusableSelector)) as HTMLElement[];
      const firstOutsideMenu = allFocusable.find(el => {
        // Skip if inside menu
        if (menu.contains(el)) return false;
        
        // Skip the accessibility skip link as we want to go to the page content
        if (el.classList.contains('skip-link')) return false;

        // Skip if it's the menu button on desktop (already open)
        if (el.tagName.toLowerCase() === 'ion-menu-button' && !this.isMobileView) return false;

        const rect = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        
        // Broaden the visibility check to catch elements that might have 0 height 
        // but are still focusable (like some Ionic component hosts)
        const isVisible = (rect.width > 0 || rect.height > 0) && style.display !== 'none' && style.visibility !== 'hidden';
        
        return isVisible;
      });

      if (firstOutsideMenu) {
        event.preventDefault();
        firstOutsideMenu.focus();
        // Force focus for Ionic components if necessary
        if (firstOutsideMenu.tagName.toLowerCase().startsWith('ion-')) {
          setTimeout(() => {
            firstOutsideMenu.focus();
            // Deep focus into shadow DOM if available
            const shadowRoot = firstOutsideMenu.shadowRoot;
            if (shadowRoot) {
              const innerButton = shadowRoot.querySelector('button, a, input, [tabindex]:not([tabindex="-1"])') as HTMLElement;
              if (innerButton) innerButton.focus();
            }
          }, 50);
        }
      }
    }
  }
}
