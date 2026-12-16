import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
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
          style="box-shadow: var(--shadow-nav);"
          class="relative px-3.5 sm:px-5 h-14 md:h-[60px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)]/94 md:bg-[var(--color-background)]/82 md:backdrop-blur-2xl flex items-center justify-between gap-3 transition-colors"
        >
          <!-- Brand Mark: Delicate Calligraphy Signature (subdued on Hero to avoid competing with H1) -->
          <a
            href="/"
            (click)="handleLogoClick($event)"
            aria-label="Rishiraj Sajeev — Home"
            [class.opacity-60]="bridge.activeChapterIndex() === 0"
            class="group relative flex items-center pl-1 pr-2 py-1 text-[var(--color-text)] hover:opacity-100 hover:text-[var(--color-primary)] transition-all duration-300 shrink-0"
          >
            <svg
              viewBox="0 0 232 60"
              class="h-7 sm:h-8 w-auto overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              <!-- Flowing fountain-pen "Rishiraj" signature strokes -->
              <path
                d="M 14 44 C 17 30 22 14 27 8 C 39 5 48 11 45 19 C 42 26 28 27 21 26 C 30 28 38 35 45 41"
                stroke="currentColor"
                stroke-width="2.1"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M 48 39 C 52 34 55 27 57 25 C 57 31 58 37 63 38 C 67 37 74 30 74 26 C 72 24 68 27 72 32 C 76 36 70 40 66 38 C 72 39 78 36 82 32 C 86 24 91 12 94 8 C 91 18 87 30 86 39 C 89 31 95 25 100 28 C 102 31 100 37 105 38 C 109 35 112 27 114 25 C 114 31 115 37 121 38"
                stroke="currentColor"
                stroke-width="1.95"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M 121 38 C 125 32 128 25 131 25 C 134 25 135 28 137 36 C 141 28 149 24 152 27 C 149 34 141 39 140 33 C 141 26 149 24 153 27 C 153 32 154 37 159 37 C 164 32 168 25 171 25 C 171 35 168 48 158 53 C 151 56 144 52 152 47 C 166 41 192 38 220 36"
                stroke="currentColor"
                stroke-width="1.95"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <!-- Signature ink dots & final studio flick in accent color -->
              <circle cx="58.5" cy="17" r="1.75" fill="var(--color-primary)" />
              <circle cx="115.5" cy="17" r="1.75" fill="var(--color-primary)" />
              <circle cx="172.5" cy="16.5" r="1.85" fill="var(--color-primary)" />
            </svg>
          </a>

          <!-- Center Floating Segmented Chapter Track (Desktop) -->
          <div class="hidden md:flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/75 p-1 gap-0.5">
            @for (item of navLinks; track item.id) {
              @let isActive = bridge.activeChapterIndex() === item.chapterIdx;
              <a
                [href]="item.href"
                (click)="handleNavClick($event, item.href)"
                [style.color]="isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)'"
                [style.backgroundColor]="isActive ? 'var(--color-card-hover)' : 'transparent'"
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
              class="px-3 py-1.5 rounded-full border border-[var(--color-border)] bg-transparent hover:border-[var(--color-primary)] text-[var(--color-text)] text-[11px] font-mono font-semibold tracking-wider uppercase transition-colors cursor-pointer"
            >
              CV ↓
            </button>

            <!-- 2-Theme Pill Toggle -->
            <button
              type="button"
              (click)="theme.toggleTheme($event)"
              [attr.aria-label]="theme.isDark() ? 'Switch to Daylight light theme' : 'Switch to Obsidian dark theme'"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--color-border)] bg-transparent hover:border-[var(--color-primary)] text-[var(--color-text)] text-[11px] font-mono font-semibold tracking-wider uppercase transition-colors cursor-pointer"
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
              #scrollProgressBar
              class="h-full w-full origin-left bg-[var(--color-primary)] transition-colors"
              style="transform: scaleX(0);"
            ></div>
          </div>
        </nav>

        <!-- Shared Resume Dossier Floating Card -->
        @if (resumeOpen()) {
          <div
            role="dialog"
            aria-label="Download resume formats"
            class="absolute right-0 top-full mt-2.5 w-68 border border-[var(--color-border)] bg-[var(--color-card-solid)]/98 md:bg-[var(--color-card-solid)]/95 md:backdrop-blur-2xl shadow-2xl rounded-2xl p-3.5 space-y-1.5"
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
          <div class="md:hidden mt-2.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card-solid)]/98 shadow-2xl px-5 py-4 space-y-1">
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

  private readonly scrollProgressBarRef = viewChild<ElementRef<HTMLElement>>('scrollProgressBar');
  private readonly destroyRef = inject(DestroyRef);

  readonly mobileMenuOpen = signal(false);

  constructor() {
    afterNextRender(() => {
      if (!this.isBrowser) return;
      const unregister = this.bridge.registerScrollProgressSink((progress) => {
        const el = this.scrollProgressBarRef()?.nativeElement;
        if (el) {
          el.style.transform = `scaleX(${progress.toFixed(4)})`;
        }
      });
      this.destroyRef.onDestroy(unregister);
    });
  }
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
