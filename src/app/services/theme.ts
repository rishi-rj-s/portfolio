import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  THEME_PALETTES,
  type ThemeOption,
  type ThemePalette,
  normalizeThemeOption,
} from '../core/portfolio-stage.config';
import { printAsciiArt } from '../utils/console-art';

export type { ThemeOption, ThemePalette };

@Injectable({
  providedIn: 'root',
})
export class Theme {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly syncPainters = new Set<(theme: ThemeOption) => void>();

  readonly currentTheme = signal<ThemeOption>('obsidian');
  readonly isDark = computed(() => this.currentTheme() === 'obsidian');
  readonly palette = computed(() => THEME_PALETTES[this.currentTheme()]);

  constructor() {
    if (this.isBrowser) {
      const saved = localStorage.getItem('theme');
      this.currentTheme.set(normalizeThemeOption(saved));
      this.applyTheme();
    }

    effect(() => {
      const theme = this.currentTheme();
      if (this.isBrowser) {
        localStorage.setItem('theme', theme);
        this.applyTheme();
      }
    });
  }

  registerSyncPainter(painter: (theme: ThemeOption) => void): () => void {
    this.syncPainters.add(painter);
    return () => this.syncPainters.delete(painter);
  }

  toggleTheme(event?: MouseEvent): void {
    const next: ThemeOption = this.currentTheme() === 'obsidian' ? 'daylight' : 'obsidian';
    this.setTheme(next, event);
  }

  setTheme(theme: ThemeOption, event?: MouseEvent): void {
    if (theme === this.currentTheme()) return;

    const prefersReduced =
      this.isBrowser && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const docWithTransition = this.isBrowser
      ? (document as Document & {
          startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished?: Promise<void> };
        })
      : null;

    if (!this.isBrowser || !docWithTransition?.startViewTransition || !event || prefersReduced) {
      this.currentTheme.set(theme);
      return;
    }

    const targetEl = event.currentTarget as HTMLElement | null;
    const rect = targetEl?.getBoundingClientRect();
    const x = event.clientX > 0 ? event.clientX : rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.5;
    const y = event.clientY > 0 ? event.clientY : rect ? rect.top + rect.height * 0.5 : 32;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    document.documentElement.classList.add('theme-instant');

    const transition = docWithTransition.startViewTransition(() => {
      this.currentTheme.set(theme);
      this.applyTheme();
      for (const paint of this.syncPainters) {
        paint(theme);
      }
    });

    void transition.ready
      .then(() => {
        document.documentElement.animate(
          [
            { clipPath: `circle(0px at ${x}px ${y}px)` },
            { clipPath: `circle(${endRadius}px at ${x}px ${y}px)` },
          ],
          {
            duration: 500,
            easing: 'ease-in',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {
        // Ignore aborted view transitions on rapid toggles
      });

    void (transition.finished ?? transition.ready).finally(() => {
      document.documentElement.classList.remove('theme-instant');
    });
  }

  private applyTheme(): void {
    if (!this.isBrowser) return;
    const theme = this.currentTheme();
    const pal = THEME_PALETTES[theme];
    const root = document.documentElement;

    root.setAttribute('data-theme', theme);
    root.classList.remove('dark', 'light', 'theme-ocean', 'theme-sunset', 'theme-cyberpunk', 'theme-forest');
    root.classList.add(pal.isDark ? 'dark' : 'light');
    root.style.colorScheme = pal.isDark ? 'dark' : 'light';
    root.style.backgroundColor = pal.background;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', pal.background);
    }

    printAsciiArt(pal.primary);
  }
}
