import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {

  private currentTheme: string;
  private fontMultiplier: number;
  private fontFamily: string;
  private lineHeight: number;
  private textAlign: string;
  private customBackgroundColor: string;
  private customTextColor: string;
  private mediaQueryListener: ((this: MediaQueryList, ev: MediaQueryListEvent) => any) | undefined;

  private readonly DEFAULT_FONT_FAMILY = "'Atkinson Hyperlegible', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  constructor() {
    this.currentTheme = localStorage.getItem('theme') || 'system';
    this.fontMultiplier = +(localStorage.getItem('fontMultiplier') || 1);
    this.fontFamily = localStorage.getItem('fontFamily') || 'atkinson';
    this.lineHeight = +(localStorage.getItem('lineHeight') || 1.5);
    this.textAlign = localStorage.getItem('textAlign') || 'left';
    this.customBackgroundColor = localStorage.getItem('customBackgroundColor') || '#FFFFFF';
    this.customTextColor = localStorage.getItem('customTextColor') || '#000000';
    this.setTheme(this.currentTheme, this.customBackgroundColor, this.customTextColor);
    this.setFontMultiplier(this.fontMultiplier);
    this.setFontFamily(this.fontFamily);
    this.setLineHeight(this.lineHeight);
    this.setTextAlign(this.textAlign);
  }

  setTheme(theme: string, customBgColor?: string, customTextColor?: string) {
    this.currentTheme = theme;
    localStorage.setItem('theme', theme);

    // Remove previous listener if it exists
    if (this.mediaQueryListener) {
      window.matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', this.mediaQueryListener);
      this.mediaQueryListener = undefined;
    }

    if (theme === 'custom') {
      // Nunca se aplica una combinación ilegible (WCAG 1.4.3): se mantiene la última
      // válida o, si no la hay, negro sobre blanco.
      if (!this.isReadable(customBgColor, customTextColor)) {
        customBgColor = localStorage.getItem('customBackgroundColor') || '';
        customTextColor = localStorage.getItem('customTextColor') || '';
        if (!this.isReadable(customBgColor, customTextColor)) {
          customBgColor = '#FFFFFF';
          customTextColor = '#000000';
        }
      }
      document.documentElement.setAttribute('color-theme', 'custom');
      // Set custom colors as CSS variables on the root element
      document.documentElement.style.setProperty('--custom-background-color', customBgColor || '');
      document.documentElement.style.setProperty('--custom-text-color', customTextColor || '');
      localStorage.setItem('customBackgroundColor', customBgColor || '');
      localStorage.setItem('customTextColor', customTextColor || '');

    } else if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
      this.mediaQueryListener = (e) => this.updateTheme(e.matches);
      prefersDark.addEventListener('change', this.mediaQueryListener);
      this.updateTheme(prefersDark.matches);
      // Clear custom colors if switching away from custom theme
      document.documentElement.style.removeProperty('--custom-background-color');
      document.documentElement.style.removeProperty('--custom-text-color');
      localStorage.removeItem('customBackgroundColor');
      localStorage.removeItem('customTextColor');
    } else {
      document.documentElement.setAttribute('color-theme', theme);
      // Clear custom colors if switching away from custom theme
      document.documentElement.style.removeProperty('--custom-background-color');
      document.documentElement.style.removeProperty('--custom-text-color');
      localStorage.removeItem('customBackgroundColor');
      localStorage.removeItem('customTextColor');
    }
  }

  private isReadable(bg?: string, text?: string): boolean {
    return this.getContrastRatio(bg, text) >= 4.5;
  }

  /** Ratio de contraste WCAG entre dos colores #RRGGBB (0 si alguno no es válido). */
  getContrastRatio(bg?: string, text?: string): number {
    const luminance = (hex?: string): number | null => {
      const match = /^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
      if (!match) {
        return null;
      }
      const [r, g, b] = match.slice(1).map(part => {
        const v = parseInt(part, 16) / 255;
        return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      return r * 0.2126 + g * 0.7152 + b * 0.0722;
    };

    const l1 = luminance(bg);
    const l2 = luminance(text);
    if (l1 === null || l2 === null) {
      return 0;
    }
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  updateTheme(isDark: boolean) {
    document.documentElement.setAttribute('color-theme', isDark ? 'dark' : 'light');
  }

  setFontMultiplier(multiplier: number) {
    this.fontMultiplier = multiplier;
    localStorage.setItem('fontMultiplier', multiplier.toString());
    document.documentElement.style.fontSize = `${multiplier}rem`;
  }

  getTheme() {
    return this.currentTheme;
  }

  getFontMultiplier() {
    return this.fontMultiplier;
  }

  setFontFamily(fontFamily: string) {
    this.fontFamily = fontFamily;
    localStorage.setItem('fontFamily', fontFamily);

    if (fontFamily === 'bold-font') {
      document.documentElement.style.fontWeight = 'bold';
      document.documentElement.style.setProperty('--tiflo-font-family', this.DEFAULT_FONT_FAMILY);
      document.documentElement.style.setProperty('--ion-font-family', this.DEFAULT_FONT_FAMILY);
    } else if (fontFamily === 'atkinson' || !fontFamily) {
      document.documentElement.style.fontWeight = 'normal';
      document.documentElement.style.setProperty('--tiflo-font-family', this.DEFAULT_FONT_FAMILY);
      document.documentElement.style.setProperty('--ion-font-family', this.DEFAULT_FONT_FAMILY);
    } else {
      document.documentElement.style.fontWeight = 'normal';
      document.documentElement.style.setProperty('--tiflo-font-family', fontFamily);
      document.documentElement.style.setProperty('--ion-font-family', fontFamily);
    }
  }

  getFontFamily() {
    return this.fontFamily;
  }

  setLineHeight(lineHeight: number) {
    this.lineHeight = lineHeight;
    localStorage.setItem('lineHeight', lineHeight.toString());
    document.documentElement.style.setProperty('--tiflo-line-height-base', lineHeight.toString());
  }

  getLineHeight() {
    return this.lineHeight;
  }

  setTextAlign(textAlign: string) {
    this.textAlign = textAlign;
    localStorage.setItem('textAlign', textAlign);
    document.body.style.textAlign = textAlign;
  }

  getTextAlign() {
    return this.textAlign;
  }

  resetAllSettings() {
    this.setTheme('system');
    localStorage.removeItem('theme');
    localStorage.removeItem('customBackgroundColor');
    localStorage.removeItem('customTextColor');

    this.setFontMultiplier(1);
    localStorage.removeItem('fontMultiplier');

    this.setFontFamily('atkinson');
    localStorage.removeItem('fontFamily');
    document.documentElement.style.fontWeight = 'normal';

    this.setLineHeight(1.5);
    localStorage.removeItem('lineHeight');

    this.setTextAlign('left');
    localStorage.removeItem('textAlign');
  }
}