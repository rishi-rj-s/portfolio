import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Theme } from '../../services/theme';
import { ScrollService } from '../../services/scroll';
import { StageBridgeService } from '../../services/stage-bridge';
import { RESUME_DOCS } from '../../data/profile';

@Component({
  selector: 'app-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="fixed top-0 left-0 right-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-background)]/80 backdrop-blur-xl transition-colors"
      style="padding-top: env(safe-area-inset-top);"
    >
      <nav
        aria-label="Primary navigation"
        class="w-full px-5 sm:px-8 md:px-12 xl:px-16 h-14 md:h-16 flex items-center justify-between gap-4"
      >
        <!-- Brand Mark (Flush Left) -->
        <a
          href="/"
          (click)="handleLogoClick($event)"
          class="flex items-center gap-3 text-[var(--color-text)] hover:text-[var(--color-primary)] transition-colors shrink-0"
        >
          <span class="font-display font-bold text-base tracking-[-0.03em] uppercase">
            Rishiraj<span class="text-[var(--color-primary)]">.</span>
          </span>
          <span class="hidden lg:inline text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
            Full-Stack Engineer
          </span>
        </a>

        <!-- Desktop Sequential Chapter Links -->
        <div class="hidden md:flex items-center gap-6 lg:gap-8">
          @for (item of navLinks; track item.id) {
            <a
              [href]="item.href"
              (click)="handleNavClick($event, item.href)"
              [style.color]="
                bridge.activeChapterIndex() === item.chapterIdx ? 'var(--color-primary)' : 'var(--color-text-secondary)'
              "
              class="relative py-1 text-xs font-mono uppercase tracking-[0.16em] hover:text-[var(--color-text)] transition-colors flex items-center gap-1.5"
            >
              <span class="opacity-45">{{ item.code }}</span>
              <span>{{ item.label }}</span>
              @if (bridge.activeChapterIndex() === item.chapterIdx) {
                <span class="absolute left-0 right-0 -bottom-1 h-[1.5px] bg-[var(--color-primary)]"></span>
              }
            </a>
          }
        </div>

        <!-- Actions (Flush Right) -->
        <div class="relative flex items-center gap-2.5 sm:gap-3 shrink-0">
          <!-- CV Dossier Dropdown Trigger (Desktop + Mobile) -->
          <button
            type="button"
            (click)="toggleResumeMenu()"
            [attr.aria-expanded]="resumeOpen()"
            aria-label="Resume options"
            class="px-3 py-1.5 rounded-md border border-[var(--color-border)] hover:border-[var(--color-primary)] text-[var(--color-text)] text-[11px] font-mono font-semibold tracking-wider uppercase transition-colors cursor-pointer"
          >
            CV ↓
          </button>

          <!-- 2-Theme Toggle -->
          <button
            type="button"
            (click)="theme.toggleTheme($event)"
            [attr.aria-label]="theme.isDark() ? 'Switch to Daylight light theme' : 'Switch to Obsidian dark theme'"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--color-border)] hover:border-[var(--color-primary)] text-[var(--color-text)] text-[11px] font-mono font-semibold tracking-wider uppercase transition-colors cursor-pointer"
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
            style="background-color: var(--color-cta); color: var(--color-cta-ink);"
            class="hidden md:inline-flex items-center px-4 py-1.5 rounded-md text-xs font-bold tracking-wider uppercase hover:opacity-90 transition-opacity"
          >
            Let's Talk
          </a>

          <button
            type="button"
            (click)="toggleMobileMenu()"
            aria-label="Toggle mobile menu"
            [attr.aria-expanded]="mobileMenuOpen()"
            class="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--color-border)] text-[var(--color-text)] cursor-pointer"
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

          <!-- Shared Resume Dossier Dropdown -->
          @if (resumeOpen()) {
            <div
              role="dialog"
              aria-label="Download resume formats"
              class="absolute right-0 top-full mt-3 w-64 border border-[var(--color-border)] bg-[var(--color-card-solid)] shadow-2xl rounded-lg p-3 space-y-1.5"
            >
              <div class="flex items-center justify-between pb-2 border-b border-[var(--color-border)]">
                <span class="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--color-text-muted)] font-bold">
                  Resume Dossier
                </span>
                <button
                  type="button"
                  (click)="resumeOpen.set(false)"
                  aria-label="Close resume menu"
                  class="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text)] px-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>
              @for (doc of resumes; track doc.id) {
                <a
                  [href]="doc.url"
                  download
                  (click)="resumeOpen.set(false)"
                  class="flex items-center justify-between px-2.5 py-2 rounded-md hover:bg-[var(--color-card-hover)] transition-colors"
                >
                  <div>
                    <div class="text-xs font-bold text-[var(--color-text)]">{{ doc.label }}</div>
                    <div class="text-[10px] text-[var(--color-text-muted)]">{{ doc.subtitle }}</div>
                  </div>
                  <span class="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border border-[var(--color-border)] text-[var(--color-primary)]">
                    {{ doc.tag }}
                  </span>
                </a>
              }
            </div>
          }
        </div>
      </nav>

      <!-- Mobile Navigation Drawer -->
      @if (mobileMenuOpen()) {
        <div class="md:hidden border-t border-[var(--color-border)] bg-[var(--color-card-solid)] px-5 py-4 space-y-1">
          @for (item of navLinks; track item.id) {
            <a
              [href]="item.href"
              (click)="closeMobileMenu(); handleNavClick($event, item.href)"
              class="flex items-center justify-between py-2.5 border-b border-[var(--color-border)]/50 text-sm font-semibold text-[var(--color-text)]"
            >
              <span>{{ item.label }}</span>
              <span class="font-mono text-xs text-[var(--color-primary)]">{{ item.code }}</span>
            </a>
          }
          <a
            href="#contact"
            (click)="closeMobileMenu(); handleNavClick($event, '#contact')"
            style="background-color: var(--color-cta); color: var(--color-cta-ink);"
            class="block mt-3 px-4 py-2.5 rounded-md text-center text-xs font-bold tracking-widest uppercase"
          >
            Let's Talk
          </a>
          <div class="pt-3 flex items-center justify-between text-xs font-mono text-[var(--color-text-muted)]">
            <a href="https://github.com/rishi-rj-s" target="_blank" rel="noopener noreferrer" class="hover:text-[var(--color-primary)]">GitHub ↗</a>
            <a href="https://linkedin.com/in/rishiraj-sajeev" target="_blank" rel="noopener noreferrer" class="hover:text-[var(--color-primary)]">LinkedIn ↗</a>
            <a href="mailto:rishirajsajeev@gmail.com" class="hover:text-[var(--color-primary)]">Email</a>
          </div>
        </div>
      }

      <!-- Sleek 2px continuous scroll progress seam (replaces right sidebar) -->
      <div class="h-[2px] w-full bg-transparent overflow-hidden" aria-hidden="true">
        <div
          class="h-full w-full origin-left bg-[var(--color-primary)] transition-colors"
          style="transform: scaleX(var(--scroll-progress, 0));"
        ></div>
      </div>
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
  readonly resumeOpen = signal(false);
  readonly resumes = RESUME_DOCS;

  readonly navLinks = [
    { id: 'why-me', code: '01', label: 'About', href: '#why-me', chapterIdx: 1 },
    { id: 'experience', code: '02', label: 'Experience', href: '#experience', chapterIdx: 2 },
    { id: 'skills', code: '03', label: 'Skills', href: '#skills', chapterIdx: 3 },
    { id: 'projects', code: '04', label: 'Projects', href: '#projects', chapterIdx: 4 },
    { id: 'contact', code: '05', label: 'Contact', href: '#contact', chapterIdx: 5 },
  ];

  toggleMobileMenu(): void {
    this.resumeOpen.set(false);
    this.mobileMenuOpen.update((v) => !v);
  }

  toggleResumeMenu(): void {
    this.mobileMenuOpen.set(false);
    this.resumeOpen.update((v) => !v);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  async handleNavClick(e: Event, id: string): Promise<void> {
    e.preventDefault();
    if (!this.isBrowser) return;
    this.resumeOpen.set(false);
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
    this.resumeOpen.set(false);
    if (this.router.url === '/' || this.router.url.startsWith('/#')) {
      this.scrollService.scrollTo(0);
    } else {
      void this.router.navigateByUrl('/');
    }
  }
}
