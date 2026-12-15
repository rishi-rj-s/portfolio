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
      class="fixed top-3 md:top-4 left-3 right-3 sm:left-6 sm:right-6 xl:left-10 xl:right-10 z-50 pointer-events-none"
      style="padding-top: env(safe-area-inset-top);"
    >
      <div class="relative mx-auto max-w-[1440px] pointer-events-auto">
        <nav
          aria-label="Primary navigation"
          class="relative px-3.5 sm:px-5 h-14 md:h-[60px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-card-solid)]/80 backdrop-blur-2xl shadow-[0_12px_36px_-10px_rgba(0,0,0,0.42)] flex items-center justify-between gap-3 transition-colors"
        >
          <!-- Brand Mark: Custom Handwritten Signature SVG -->
          <a
            href="/"
            (click)="handleLogoClick($event)"
            aria-label="Rishiraj Sajeev — Home"
            class="group relative flex items-center gap-2.5 pl-1 pr-2 py-1 text-[var(--color-text)] hover:text-[var(--color-primary)] transition-colors shrink-0"
          >
            <svg
              viewBox="0 0 184 52"
              class="h-8 sm:h-9 w-auto overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              <!-- Flowing cursive "Rishiraj" calligraphy signature -->
              <path
                d="M 15 39 C 17 28 21 15 24 9 C 34 6 43 10 41 18 C 39 24 27 25 22 25 C 29 27 36 33 42 37 C 46 34 49 26 51 24 C 51 29 51 35 55 36 C 59 35 65 27 63 23 C 60 22 62 32 66 36 C 70 30 76 14 78 9 C 75 18 72 30 72 37 C 75 29 80 25 84 28 C 86 31 84 36 89 36 C 92 33 94 26 96 24 C 96 29 96 35 100 36 C 103 31 105 24 107 24 C 109 24 111 26 112 35 C 116 25 123 23 123 28 C 122 33 115 37 115 32 C 115 26 122 24 124 27 C 124 31 124 35 128 36 C 132 31 136 24 138 24 C 138 33 136 44 128 48 C 122 50 116 47 122 43 C 132 39 152 36 172 34"
                stroke="currentColor"
                stroke-width="2.45"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="transition-all duration-300 group-hover:drop-shadow-[0_0_8px_var(--color-primary)]"
              />
              <!-- Signature ink dots & final studio flick in accent color -->
              <circle cx="52.5" cy="16.5" r="1.85" fill="var(--color-primary)" />
              <circle cx="97.5" cy="16.5" r="1.85" fill="var(--color-primary)" />
              <circle cx="140.5" cy="15.5" r="1.95" fill="var(--color-primary)" />
              <circle cx="176" cy="33.5" r="2.1" fill="var(--color-primary)" />
            </svg>
          </a>

          <!-- Center Floating Segmented Chapter Track (Desktop) -->
          <div class="hidden md:flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/55 p-1 gap-0.5">
            @for (item of navLinks; track item.id) {
              @let isActive = bridge.activeChapterIndex() === item.chapterIdx;
              <a
                [href]="item.href"
                (click)="handleNavClick($event, item.href)"
                [style.color]="isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)'"
                [style.backgroundColor]="isActive ? 'var(--color-card-solid)' : 'transparent'"
                [style.borderColor]="isActive ? 'var(--color-primary)' : 'transparent'"
                class="relative px-3 lg:px-3.5 py-1.5 rounded-full border text-[11px] font-mono uppercase tracking-[0.14em] hover:text-[var(--color-text)] transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap"
              >
                <span class="opacity-45 text-[10px]">{{ item.code }}</span>
                <span class="font-medium">{{ item.label }}</span>
              </a>
            }
          </div>

          <!-- Right Pill Utility Cluster -->
          <div class="relative flex items-center gap-2 shrink-0">
            <!-- CV Dossier Dropdown Trigger -->
            <button
              type="button"
              (click)="toggleResumeMenu()"
              [attr.aria-expanded]="resumeOpen()"
              aria-label="Resume options"
              class="px-3 py-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/45 hover:border-[var(--color-primary)] text-[var(--color-text)] text-[11px] font-mono font-semibold tracking-wider uppercase transition-colors cursor-pointer"
            >
              CV ↓
            </button>

            <!-- 2-Theme Pill Toggle -->
            <button
              type="button"
              (click)="theme.toggleTheme($event)"
              [attr.aria-label]="theme.isDark() ? 'Switch to Daylight light theme' : 'Switch to Obsidian dark theme'"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/45 hover:border-[var(--color-primary)] text-[var(--color-text)] text-[11px] font-mono font-semibold tracking-wider uppercase transition-colors cursor-pointer"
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
              class="hidden lg:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-bold tracking-wider uppercase hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <span>Let's Talk</span>
              <span aria-hidden="true">↗</span>
            </a>

            <button
              type="button"
              (click)="toggleMobileMenu()"
              aria-label="Toggle mobile menu"
              [attr.aria-expanded]="mobileMenuOpen()"
              class="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/45 text-[var(--color-text)] cursor-pointer"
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

          <!-- Integrated bottom scroll-progress seam inside floating rail -->
          <div class="pointer-events-none absolute left-4 right-4 bottom-0 h-[2px] rounded-full overflow-hidden" aria-hidden="true">
            <div
              class="h-full w-full origin-left bg-[var(--color-primary)] transition-colors"
              style="transform: scaleX(var(--scroll-progress, 0));"
            ></div>
          </div>
        </nav>

        <!-- Shared Resume Dossier Floating Card -->
        @if (resumeOpen()) {
          <div
            role="dialog"
            aria-label="Download resume formats"
            class="absolute right-0 top-full mt-2.5 w-68 border border-[var(--color-border)] bg-[var(--color-card-solid)]/95 backdrop-blur-2xl shadow-2xl rounded-2xl p-3.5 space-y-1.5"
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
                class="flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-[var(--color-card-hover)] transition-colors"
              >
                <div>
                  <div class="text-xs font-bold text-[var(--color-text)]">{{ doc.label }}</div>
                  <div class="text-[10px] text-[var(--color-text-muted)]">{{ doc.subtitle }}</div>
                </div>
                <span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border border-[var(--color-border)] text-[var(--color-primary)]">
                  {{ doc.tag }}
                </span>
              </a>
            }
          </div>
        }

        <!-- Floating Mobile Navigation Drawer -->
        @if (mobileMenuOpen()) {
          <div class="md:hidden mt-2.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card-solid)]/95 backdrop-blur-2xl shadow-2xl px-5 py-4 space-y-1">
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
              class="block mt-3 px-4 py-2.5 rounded-full text-center text-xs font-bold tracking-widest uppercase"
            >
              Let's Talk ↗
            </a>
            <div class="pt-3 flex items-center justify-between text-xs font-mono text-[var(--color-text-muted)]">
              <a href="https://github.com/rishi-rj-s" target="_blank" rel="noopener noreferrer" class="hover:text-[var(--color-primary)]">GitHub ↗</a>
              <a href="https://linkedin.com/in/rishiraj-sajeev" target="_blank" rel="noopener noreferrer" class="hover:text-[var(--color-primary)]">LinkedIn ↗</a>
              <a href="mailto:rishirajsajeev@gmail.com" class="hover:text-[var(--color-primary)]">Email</a>
            </div>
          </div>
        }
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
    await this.router.navigate(['/'], { state: { scrollTo: fragment } });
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
