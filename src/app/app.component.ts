import { Component, HostListener, OnInit, OnDestroy } from '@angular/core';
import { Platform, AlertController, MenuController } from '@ionic/angular';
import { Title } from '@angular/platform-browser';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { ThemeService } from './services/theme.service';
import { UpdateService } from './services/update.service';
import { PushNotificationService } from './services/push-notification.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  
  isMobileView: boolean = false;
  isMenuOpen: boolean = false;
  private lastFocusedElement: HTMLElement | null = null;
  private routerSub?: Subscription;

  constructor(
    private platform: Platform, 
    private themeService: ThemeService, 
    private updateService: UpdateService, 
    private alertController: AlertController, 
    private menuCtrl: MenuController,
    private router: Router,
    private titleService: Title,
    private pushNotificationService: PushNotificationService
  ) {
    this.checkPlatform();
    this.initializeApp();
  }

  ngOnInit() {
    this.setupRouteListener();
  }

  ngOnDestroy() {
    this.routerSub?.unsubscribe();
  }

  @HostListener('window:resize')
  onResize() {
    this.checkPlatform();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    // Si el menú está abierto en móvil y se pulsa Esc, se cierra y devuelve el foco
    if (event.key === 'Escape' && this.isMenuOpen && this.isMobileView) {
      event.preventDefault();
      this.closeMenu();
      return;
    }

    // Atajos de teclado accesibles existentes
    if (event.shiftKey && event.altKey && event.key === 'I') {
      this.router.navigate(['/tabs/index']);
    } else if (event.shiftKey && event.altKey && event.key === 'C') {
      this.router.navigate(['/tabs/consult']);
    } else if (event.shiftKey && event.altKey && event.key === 'B') {
      this.router.navigate(['/tabs/search']);
    } else if (event.shiftKey && event.altKey && event.key === 'O') {
      this.toggleMenu();
    }
  }

  private checkPlatform() {
    // Breakpoint estricto de la especificación: >= 992px fijo, < 992px panel desplegable
    this.isMobileView = this.platform.width() < 992;
  }

  private initializeApp() {
    this.platform.ready().then(async () => {
      this.checkPlatform();
      this.pushNotificationService.initPush();
    });
  }

  /**
   * Escucha de cambios de ruta:
   * 1. Actualiza el título del documento según la página activa.
   * 2. Mueve el foco accesible al encabezado h1 de la nueva página.
   * 3. Cierra el menú desplegable en móvil.
   */
  private setupRouteListener() {
    this.routerSub = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const url = event.urlAfterRedirects || event.url;
        this.updatePageTitle(url);
        this.moveFocusToNewContent();

        if (this.isMobileView) {
          this.menuCtrl.close('main-menu');
        }
      });
  }

  private updatePageTitle(url: string) {
    const pageTitle = this.getPageTitleFromUrl(url);
    this.titleService.setTitle(`${pageTitle} — Tiflodudas`);
  }

  private getPageTitleFromUrl(url: string): string {
    if (url.includes('/tabs/index') || url === '/') return 'Inicio';
    if (url.includes('/tabs/consult')) return 'Consultar base de datos';
    if (url.includes('/tabs/search')) return 'Buscar en base de datos';
    if (url.includes('/tabs/assistant')) return 'Preguntar a Tiflo IA';
    if (url.includes('/tabs/gemini')) return 'Preguntar a Gemini';
    if (url.includes('/tabs/new-entry')) return 'Enviar una consulta';
    if (url.includes('/tabs/contact')) return 'Contacto';
    if (url.includes('/tabs/accesibilidad')) return 'Accesibilidad';
    if (url.includes('/tabs/settings')) return 'Configuración';
    if (url.includes('/tabs/about')) return 'Acerca de';
    if (url.includes('/tabs/login')) return 'Área Personal';
    if (url.includes('/items-list')) return 'Incidencias';
    if (url.includes('/details')) return 'Detalle de incidencia';
    return 'Tiflodudas';
  }

  private moveFocusToNewContent() {
    setTimeout(() => {
      const mainContent = document.getElementById('main-content');
      if (mainContent) {
        const h1 = mainContent.querySelector('h1, [role="heading"][aria-level="1"]');
        if (h1) {
          (h1 as HTMLElement).setAttribute('tabindex', '-1');
          (h1 as HTMLElement).focus();
        } else {
          const anyHeading = mainContent.querySelector('h2, ion-title, [role="heading"]');
          if (anyHeading) {
            (anyHeading as HTMLElement).setAttribute('tabindex', '-1');
            (anyHeading as HTMLElement).focus();
          } else {
            mainContent.focus();
          }
        }
      }
    }, 150);
  }

  isCurrentRoute(routePath: string): boolean {
    const currentUrl = this.router.url;
    if (routePath === '/tabs/index') {
      return currentUrl === '/' || currentUrl.startsWith('/tabs/index');
    }
    return currentUrl.startsWith(routePath);
  }

  onMenuItemClick() {
    if (this.isMobileView) {
      this.closeMenu();
    }
  }

  async toggleMenu() {
    const isOpen = await this.menuCtrl.isOpen('main-menu');
    if (isOpen) {
      await this.closeMenu();
    } else {
      await this.openMenu();
    }
  }

  async openMenu() {
    this.lastFocusedElement = document.activeElement as HTMLElement;
    this.isMenuOpen = true;
    await this.menuCtrl.open('main-menu');
  }

  async closeMenu() {
    this.isMenuOpen = false;
    await this.menuCtrl.close('main-menu');
  }

  onMenuOpened() {
    this.isMenuOpen = true;
    if (this.isMobileView) {
      setTimeout(() => {
        const closeBtn = document.querySelector('.menu-close-button') as HTMLElement;
        if (closeBtn) {
          closeBtn.focus();
        } else {
          const firstLink = document.querySelector('.menu-nav-link') as HTMLElement;
          if (firstLink) firstLink.focus();
        }
      }, 100);
    }
  }

  onMenuClosed() {
    this.isMenuOpen = false;
    // Devolver el foco al elemento que activó el menú
    setTimeout(() => {
      if (this.lastFocusedElement && typeof this.lastFocusedElement.focus === 'function') {
        this.lastFocusedElement.focus();
      } else {
        const menuBtn = document.querySelector('ion-menu-button, .mobile-menu-btn') as HTMLElement;
        if (menuBtn) menuBtn.focus();
      }
    }, 50);
  }

  /**
   * Atrapa el foco dentro del menú lateral cuando está abierto como panel en móvil (Focus Trap)
   */
  handleMenuKeydown(event: KeyboardEvent) {
    if (!this.isMobileView || !this.isMenuOpen) return;
    if (event.key === 'Tab') {
      const menuEl = document.querySelector('ion-menu[menuId="main-menu"]');
      if (!menuEl) return;
      const focusable = Array.from(menuEl.querySelectorAll('button:not(:disabled), [href], input, [tabindex]:not([tabindex="-1"])')) as HTMLElement[];
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  skipToContent(event: Event) {
    event.preventDefault();
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.focus();
      const firstHeading = mainContent.querySelector('h1, h2, ion-title, [role="heading"]');
      if (firstHeading) {
        (firstHeading as HTMLElement).setAttribute('tabindex', '-1');
        (firstHeading as HTMLElement).focus();
      }
    }
  }
}
