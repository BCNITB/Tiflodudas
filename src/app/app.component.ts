import { Component, HostListener, OnInit, OnDestroy } from '@angular/core';
import { Platform, AlertController, MenuController, NavController } from '@ionic/angular';
import { Title } from '@angular/platform-browser';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { ThemeService } from './services/theme.service';
import { UpdateService } from './services/update.service';
import { PushNotificationService } from './services/push-notification.service';
import { InteractionService } from './services/interaction.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {

  isMobileView: boolean = false;
  isMenuOpen: boolean = false;
  liveAnnouncement: string = '';
  private lastFocusedElement: HTMLElement | null = null;
  private routerSub?: Subscription;
  private isFirstNavigation: boolean = true;
  private pendingFocusSearchInput: boolean = false;

  constructor(
    private platform: Platform,
    private themeService: ThemeService,
    private updateService: UpdateService,
    private alertController: AlertController,
    private menuCtrl: MenuController,
    private navCtrl: NavController,
    private router: Router,
    private titleService: Title,
    private pushNotificationService: PushNotificationService,
    private interactionService: InteractionService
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
    // 1. Esc: cerrar menú en móvil o volver atrás en subpáginas cuando no hay overlays
    if (event.key === 'Escape') {
      if (this.isMenuOpen && this.isMobileView) {
        event.preventDefault();
        this.closeMenu();
        return;
      }
      if (this.canNavigateBackWithShortcut(event, true)) {
        event.preventDefault();
        this.navCtrl.back();
        return;
      }
    }

    // 2. Alt + Retroceso: volver atrás desde subpáginas
    if (event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.key === 'Backspace') {
      if (this.canNavigateBackWithShortcut(event, false)) {
        event.preventDefault();
        this.navCtrl.back();
        return;
      }
    }

    // 3. Alt + F6: saltar del menú lateral al contenido principal (y viceversa)
    if (event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.key === 'F6') {
      event.preventDefault();
      this.switchLandmarkFocus();
      return;
    }

    // 4. Enter dentro de cualquier formulario: pulsar automáticamente el botón de Enviar
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.metaKey &&
      !event.isComposing
    ) {
      this.handleFormEnter(event);
    }

    // 5. Atajos globales Shift + Alt + Tecla
    if (event.shiftKey && event.altKey && !event.ctrlKey && !event.metaKey) {
      const upperKey = event.key.toUpperCase();
      switch (upperKey) {
        case 'I':
          event.preventDefault();
          this.router.navigate(['/tabs/index']);
          break;
        case 'C':
          event.preventDefault();
          this.router.navigate(['/tabs/consult']);
          break;
        case 'B':
          event.preventDefault();
          this.router.navigate(['/tabs/search']);
          break;
        case 'A':
          event.preventDefault();
          this.router.navigate(['/tabs/assistant']);
          break;
        case 'E':
          event.preventDefault();
          this.router.navigate(['/tabs/new-entry/colaboración']);
          break;
        case 'S':
          event.preventDefault();
          this.router.navigate(['/tabs/settings']);
          break;
        case 'K':
          event.preventDefault();
          this.router.navigate(['/tabs/keyboard-shortcuts']);
          break;
        case 'O':
          event.preventDefault();
          this.toggleMenu();
          break;
        case 'T':
          event.preventDefault();
          this.cycleTheme();
          break;
        case 'F':
          event.preventDefault();
          this.focusSearchOrFilter();
          break;
      }
    }
  }

  private checkPlatform() {
    this.isMobileView = this.platform.width() < 992;
  }

  private initializeApp() {
    this.platform.ready().then(async () => {
      this.checkPlatform();
      this.pushNotificationService.initPush();
      this.checkForAppUpdate();
    });
  }

  /** En la app Android, avisa al arrancar si GitHub Releases tiene una versión más reciente */
  private async checkForAppUpdate() {
    const result = await this.updateService.checkForUpdates();
    if (result.status !== 'update-available') return;

    const { installedVersion, latest } = result;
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

  private setupRouteListener() {
    this.routerSub = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const url = event.urlAfterRedirects || event.url;
        this.updatePageTitle(url);

        // En la carga inicial el foco queda al principio para poder usar el enlace de salto
        if (this.isFirstNavigation) {
          this.isFirstNavigation = false;
          return;
        }

        if (this.pendingFocusSearchInput && url.includes('/tabs/search')) {
          this.pendingFocusSearchInput = false;
          setTimeout(() => {
            const searchInput = this.getActivePageScope().querySelector('#search-input') as HTMLElement | null;
            if (searchInput) {
              searchInput.focus();
            } else {
              this.moveFocusToNewContent();
            }
          }, 180);
        } else {
          this.pendingFocusSearchInput = false;
          this.moveFocusToNewContent();
        }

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
    if (url.includes('/tabs/keyboard-shortcuts')) return 'Comandos de teclado';
    if (url.includes('/tabs/accessibility-statement')) return 'Declaración de accesibilidad';
    if (url.includes('/tabs/accesibilidad')) return 'Accesibilidad';
    if (url.includes('/tabs/settings')) return 'Configuración';
    if (url.includes('/tabs/about')) return 'Acerca de';
    if (url.includes('/tabs/login')) return 'Área Personal';
    if (url.includes('/items-list')) return 'Incidencias';
    if (url.includes('/details')) return 'Detalle de incidencia';
    return 'Tiflodudas';
  }

  /** Páginas hoja visibles (Ionic conserva en el DOM, ocultas, las ya visitadas). */
  private getVisiblePages(): Element[] {
    const mainContent = document.getElementById('main-content');
    if (!mainContent) return [];
    return Array.from(mainContent.querySelectorAll('.ion-page')).filter(
      page =>
        !page.closest('.ion-page-hidden, .ion-page-invisible') &&
        !page.querySelector('.ion-page')
    );
  }

  private getActivePageScope(): Element {
    const pages = this.getVisiblePages();
    return pages[pages.length - 1] || document.getElementById('main-content') || document.body;
  }

  /** Lleva el foco al h1 cuando termina la transición (queda una única página visible). */
  private moveFocusToNewContent(attempt: number = 0) {
    setTimeout(() => {
      if (this.getVisiblePages().length !== 1 && attempt < 15) {
        this.moveFocusToNewContent(attempt + 1);
        return;
      }
      this.focusMainContent();
    }, 150);
  }

  isCurrentRoute(routePath: string): boolean {
    const currentUrl = this.router.url;
    if (routePath === '/tabs/index') {
      return currentUrl === '/' || currentUrl.startsWith('/tabs/index');
    }
    if (routePath === '/tabs/accesibilidad') {
      return (
        currentUrl.startsWith('/tabs/accesibilidad') ||
        currentUrl.startsWith('/tabs/keyboard-shortcuts') ||
        currentUrl.startsWith('/tabs/accessibility-statement')
      );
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
    if (!this.lastFocusedElement && document.activeElement instanceof HTMLElement) {
      this.lastFocusedElement = document.activeElement;
    }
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
    setTimeout(() => {
      const target = this.lastFocusedElement;
      this.lastFocusedElement = null;

      // Si el foco ya está en el contenido (p. ej. en el h1 tras navegar), no se mueve
      const active = document.activeElement;
      if (active && active !== document.body && !active.closest('ion-menu') && active.id !== 'main-content') {
        return;
      }

      if (target && target !== document.body && document.contains(target) && !target.closest('ion-menu')) {
        this.focusElement(target);
      } else {
        const menuBtn = document.querySelector('.ion-page:not(.ion-page-hidden) ion-menu-button, ion-menu-button, .mobile-menu-btn') as HTMLElement;
        if (menuBtn) this.focusElement(menuBtn);
      }
    }, 50);
  }

  /** Los componentes Ionic no son enfocables: el foco va a su botón interno. */
  private focusElement(el: HTMLElement) {
    const inner = el.shadowRoot?.querySelector('button, a, input') as HTMLElement | null;
    (inner || el).focus();
  }

  /**
   * Gestiona navegación con flechas (↑, ↓, Inicio, Fin) dentro del menú lateral
   * y el focus trap en vista móvil.
   */
  handleMenuKeydown(event: KeyboardEvent) {
    const menuEl = document.querySelector('ion-menu[menuId="main-menu"]');
    if (!menuEl) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Home' || event.key === 'End') {
      const links = Array.from(menuEl.querySelectorAll('.menu-nav-link')) as HTMLElement[];
      if (links.length === 0) return;

      const currentIdx = links.indexOf(document.activeElement as HTMLElement);
      let nextIdx = 0;

      if (event.key === 'ArrowDown') {
        nextIdx = currentIdx >= 0 ? (currentIdx + 1) % links.length : 0;
      } else if (event.key === 'ArrowUp') {
        nextIdx = currentIdx >= 0 ? (currentIdx - 1 + links.length) % links.length : links.length - 1;
      } else if (event.key === 'Home') {
        nextIdx = 0;
      } else if (event.key === 'End') {
        nextIdx = links.length - 1;
      }

      event.preventDefault();
      links[nextIdx].focus();
      return;
    }

    if (!this.isMobileView || !this.isMenuOpen) return;
    if (event.key === 'Tab') {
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
    this.focusMainContent();
  }

  private focusMainContent() {
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      const activeScope = this.getActivePageScope();
      const firstHeading =
        activeScope.querySelector('h1, [role="heading"][aria-level="1"]') ||
        activeScope.querySelector('h2, ion-title, [role="heading"]');
      if (firstHeading) {
        (firstHeading as HTMLElement).setAttribute('tabindex', '-1');
        (firstHeading as HTMLElement).focus();
      } else {
        mainContent.focus();
      }
    }
  }

  private async switchLandmarkFocus() {
    const menuEl = document.querySelector('ion-menu[menuId="main-menu"]');
    const activeEl = document.activeElement as HTMLElement | null;
    const isFocusInMenu = !!(menuEl && activeEl && menuEl.contains(activeEl));

    if (isFocusInMenu) {
      if (this.isMobileView && this.isMenuOpen) {
        this.isMenuOpen = false;
        this.lastFocusedElement = null;
        await this.menuCtrl.close('main-menu');
      }
      this.focusMainContent();
      return;
    }

    if (this.isMobileView && !this.isMenuOpen) {
      await this.openMenu();
      return;
    }

    const activeMenuLink = document.querySelector(
      'ion-menu[menuId="main-menu"] .menu-nav-link.active, ion-menu[menuId="main-menu"] .menu-nav-link'
    ) as HTMLElement | null;
    if (activeMenuLink) {
      activeMenuLink.focus();
    }
  }

  private cycleTheme() {
    const current = this.themeService.getTheme();
    const order = ['system', 'light', 'dark'];
    const currentIdx = order.indexOf(current);
    const nextTheme = currentIdx >= 0 ? order[(currentIdx + 1) % order.length] : 'light';

    this.themeService.setTheme(nextTheme);

    const labelMap: Record<string, string> = {
      system: 'Tema del sistema',
      light: 'Tema claro',
      dark: 'Tema oscuro',
    };
    const msg = `${labelMap[nextTheme] || nextTheme} activado.`;
    this.announce(msg);
    this.interactionService.presentToast(msg, 2000);
  }

  private focusSearchOrFilter() {
    const activeScope = this.getActivePageScope();
    const filterOrSearch = activeScope.querySelector('#consult-filter, #search-input') as HTMLElement | null;
    if (filterOrSearch) {
      filterOrSearch.focus();
      return;
    }

    this.pendingFocusSearchInput = true;
    this.router.navigate(['/tabs/search']);
  }

  private canNavigateBackWithShortcut(event: KeyboardEvent, isEscape: boolean): boolean {
    if (document.querySelector('ion-modal, ion-alert, ion-popover, ion-action-sheet')) {
      return false;
    }

    const target = event.target as HTMLElement | null;
    if (target) {
      const tag = target.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable) {
        return false;
      }
    }

    const url = this.router.url;
    if (isEscape) {
      return url.includes('/items-list') || url.includes('/details');
    }

    return (
      url.includes('/items-list') ||
      url.includes('/details') ||
      url.includes('/tabs/keyboard-shortcuts') ||
      url.includes('/tabs/accessibility-statement')
    );
  }

  private announce(message: string) {
    this.liveAnnouncement = '';
    setTimeout(() => {
      this.liveAnnouncement = message;
    }, 30);
  }

  private handleFormEnter(event: KeyboardEvent) {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    if (target.closest('ion-popover, ion-alert, ion-action-sheet, .popover-viewport, .alert-wrapper')) {
      return;
    }

    const tag = target.tagName.toLowerCase();
    if (
      tag === 'button' ||
      tag === 'a' ||
      tag === 'summary' ||
      tag === 'ion-button' ||
      tag === 'select' ||
      target.closest('button, a, summary, ion-button')
    ) {
      return;
    }

    if (tag === 'input') {
      const inputType = (target as HTMLInputElement).type?.toLowerCase();
      if (inputType === 'submit' || inputType === 'reset' || inputType === 'button') {
        return;
      }
    }

    const form = target.closest('form');
    if (!form) return;

    const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]') as
      | HTMLButtonElement
      | HTMLInputElement
      | null;

    if (!submitBtn) return;

    event.preventDefault();
    if (!submitBtn.disabled) {
      submitBtn.click();
    }
  }
}
