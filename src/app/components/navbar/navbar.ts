import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Theme } from '../../services/theme';
import { ScrollService } from '../../services/scroll';
import { StageBridgeService } from '../../services/stage-bridge';

@Component({
  selector: 'app-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="fixed left-0 right-0 z-50 px-3 sm:px-6 pointer-events-none"
      style="top: max(0.75rem, env(safe-area-inset-top));"
    >
      <nav
        aria-label="Primary navigation"
        class="pointer-events-auto mx-auto max-w-5xl glass-panel px-3.5 sm:px-5 py-2 flex items-center justify-between gap-3 rounded-full"
      >
        <!-- Brand Mark -->
        <a
          href="/"
          (click)="handleLogoClick($event)"
          class="flex items-center gap-2.5 text-[var(--color-text)] hover:text-[var(--color-primary)] transition-colors shrink-0"
        >
          <span
            class="inline-flex h-8 w-8 items-center justify-center rounded-full font-black text-xs tracking-tighter border border-[var(--color-border)] bg-[var(--color-card-solid)]"
          >
            RS
          </span>
          <span class="hidden sm:inline text-xs font-semibold tracking-[0.18em] uppercase opacity-80">
            Rishiraj
          </span>
        </a>

        <!-- Desktop Sequential Chapter Links -->
        <div class="hidden md:flex items-center gap-1">
          @for (item of navLinks; track item.id) {
            <a
              [href]="item.href"
              (click)="handleNavClick($event, item.href)"
              [class.text-[var(--color-primary)]]="bridge.activeChapterIndex() === item.chapterIdx"
              [class.opacity-100]="bridge.activeChapterIndex() === item.chapterIdx"
              class="px-3 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase text-[var(--color-text-secondary)] opacity-80 hover:opacity-100 hover:bg-[var(--color-card-hover)] transition-all flex items-center gap-1.5"
            >
              <span class="font-mono text-[10px] opacity-55">{{ item.code }}</span>
              <span>{{ item.label }}</span>
            </a>
          }
        </div>

        <!-- Theme Switcher + Primary CTA + Mobile Toggle -->
        <div class="flex items-center gap-2">
          <button
            type="button"
            (click)="theme.toggleTheme($event)"
            [attr.aria-label]="theme.isDark() ? 'Switch to Daylight light theme' : 'Switch to Obsidian dark theme'"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-card-solid)]/80 hover:border-[var(--color-primary)] text-[var(--color-text)] text-[11px] font-bold tracking-wider uppercase transition-all cursor-pointer"
          >
            @if (theme.isDark()) {
              <svg class="w-3.5 h-3.5 text-[var(--color-primary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
              <span class="hidden sm:inline">Obsidian</span>
            } @else {
              <svg class="w-3.5 h-3.5 text-[var(--color-primary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
              </svg>
              <span class="hidden sm:inline">Daylight</span>
            }
          </button>

          <a
            href="#contact"
            (click)="handleNavClick($event, '#contact')"
            class="hidden md:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--color-primary)] text-[var(--color-primary-ink)] text-xs font-bold tracking-wider uppercase hover:brightness-110 transition-all"
          >
            <span>Let's Talk</span>
          </a>

          <button
            type="button"
            (click)="toggleMobileMenu()"
            aria-label="Toggle mobile menu"
            [attr.aria-expanded]="mobileMenuOpen()"
            class="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-text)] cursor-pointer"
          >
            @if (!mobileMenuOpen()) {
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            } @else {
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            }
          </button>
        </div>
      </nav>

      <!-- Mobile Dropdown Menu -->
      @if (mobileMenuOpen()) {
        <div
          class="pointer-events-auto md:hidden mt-2 mx-auto max-w-md glass-panel p-3 flex flex-col gap-1"
        >
          @for (item of navLinks; track item.id) {
            <a
              [href]="item.href"
              (click)="closeMobileMenu(); handleNavClick($event, item.href)"
              class="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-card-hover)] transition-colors"
            >
              <span>{{ item.label }}</span>
              <span class="font-mono text-xs text-[var(--color-primary)]">{{ item.code }}</span>
            </a>
          }
          <a
            href="#contact"
            (click)="closeMobileMenu(); handleNavClick($event, '#contact')"
            class="mt-1 px-4 py-2.5 rounded-xl bg-[var(--color-primary)] text-[var(--color-primary-ink)] text-center text-xs font-bold tracking-widest uppercase"
          >
            Let's Talk
          </a>
        </div>
      }
    </header>
  `,
})
export class Navbar {
  readonly theme = inject(Theme);
  readonly bridge = inject(StageBridgeService);
  private readonly router = inject(Router);
  private readonly scrollService = inject(ScrollService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly mobileMenuOpen = signal(false);

  readonly navLinks = [
    { id: 'why-me', code: '01', label: 'Ethos', href: '#why-me', chapterIdx: 1 },
    { id: 'experience', code: '02', label: 'Journey', href: '#experience', chapterIdx: 2 },
    { id: 'skills', code: '03', label: 'Arsenal', href: '#skills', chapterIdx: 3 },
    { id: 'projects', code: '04', label: 'Works', href: '#projects', chapterIdx: 4 },
  ];

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  async handleNavClick(e: Event, id: string): Promise<void> {
    e.preventDefault();
    if (!this.isBrowser) return;
    const fragment = id.replace(/^#/, '');
    const onHome = this.router.url === '/' || this.router.url.startsWith('/#');
    if (onHome) {
      this.scrollService.scrollTo(id);
      return;
    }
    await this.router.navigate(['/'], { fragment });
    setTimeout(() => this.scrollService.scrollTo(id), 120);
  }

  handleLogoClick(e: Event): void {
    e.preventDefault();
    if (!this.isBrowser) return;
    this.closeMobileMenu();
    if (this.router.url === '/' || this.router.url.startsWith('/#')) {
      this.scrollService.scrollTo(0);
    } else {
      void this.router.navigateByUrl('/');
    }
  }
}
