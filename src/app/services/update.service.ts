import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom, timeout } from 'rxjs';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';

/** Datos de la última versión publicada en GitHub Releases */
export interface LatestRelease {
  /** Versión normalizada, p. ej. «4.0.0» (de la etiqueta «V4.0.0») */
  version: string;
  /** Página de la versión en GitHub */
  pageUrl: string;
  /** Descarga directa del APK si la versión lo incluye; si no, la página de la versión */
  downloadUrl: string;
}

export type UpdateCheckResult =
  | { status: 'update-available'; installedVersion: string; latest: LatestRelease }
  | { status: 'up-to-date'; installedVersion: string; latest: LatestRelease }
  | { status: 'not-android' }
  | { status: 'error' };

@Injectable({
  providedIn: 'root'
})
export class UpdateService {
  private readonly GITHUB_REPO = 'BCNITB/Tiflodudas';
  private readonly GITHUB_API_URL = `https://api.github.com/repos/${this.GITHUB_REPO}/releases/latest`;
  readonly RELEASES_PAGE_URL = `https://github.com/${this.GITHUB_REPO}/releases`;

  /** Versión de la web (no hay instalación que comparar) */
  private readonly WEB_VERSION = '4.0.0';

  constructor(private http: HttpClient) { }

  /** Solo la app Android instalada se compara con GitHub Releases */
  isAndroidApp(): boolean {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  }

  /** Versión instalada (versionName de Android) o la de la web */
  async getCurrentAppVersion(): Promise<string> {
    if (Capacitor.isNativePlatform()) {
      const info = await App.getInfo();
      return info.version;
    }
    return this.WEB_VERSION;
  }

  /** Última versión publicada (excluye borradores y versiones preliminares) */
  async getLatestRelease(): Promise<LatestRelease> {
    const headers = new HttpHeaders({ Accept: 'application/vnd.github+json' });
    const data = await firstValueFrom(
      this.http.get<any>(this.GITHUB_API_URL, { headers }).pipe(timeout(15000))
    );

    const version = this.normalizeVersion(data?.tag_name ?? '');
    if (!version) {
      throw new Error(`Etiqueta de versión no reconocida: ${data?.tag_name}`);
    }

    const apk = (data.assets ?? []).find((asset: any) =>
      typeof asset?.name === 'string' && asset.name.toLowerCase().endsWith('.apk')
    );

    return {
      version,
      pageUrl: data.html_url || this.RELEASES_PAGE_URL,
      downloadUrl: apk?.browser_download_url || data.html_url || this.RELEASES_PAGE_URL,
    };
  }

  /** Compara la versión instalada en Android con la última de GitHub Releases */
  async checkForUpdates(): Promise<UpdateCheckResult> {
    if (!this.isAndroidApp()) {
      return { status: 'not-android' };
    }

    try {
      const [installedVersion, latest] = await Promise.all([
        this.getCurrentAppVersion(),
        this.getLatestRelease(),
      ]);

      return this.compareVersions(latest.version, installedVersion) > 0
        ? { status: 'update-available', installedVersion, latest }
        : { status: 'up-to-date', installedVersion, latest };
    } catch (err) {
      console.error('Error al comprobar actualizaciones:', err);
      return { status: 'error' };
    }
  }

  /** Abre la descarga en el navegador del sistema */
  openDownload(url: string) {
    window.open(url, '_system');
  }

  /**
   * «V4.0.0», «v3.0.1a» o «4.0» → «4.0.0», «3.0.1», «4.0».
   * Ignora prefijos y sufijos no numéricos; devuelve '' si no hay número.
   */
  normalizeVersion(raw: string): string {
    const match = String(raw).trim().match(/\d+(?:\.\d+)*/);
    return match ? match[0] : '';
  }

  /** > 0 si v1 es posterior a v2, < 0 si es anterior, 0 si son iguales */
  compareVersions(v1: string, v2: string): number {
    const parts1 = this.normalizeVersion(v1).split('.').map(Number);
    const parts2 = this.normalizeVersion(v2).split('.').map(Number);

    for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
      const p1 = parts1[i] || 0;
      const p2 = parts2[i] || 0;

      if (p1 > p2) return 1;
      if (p1 < p2) return -1;
    }
    return 0;
  }
}
