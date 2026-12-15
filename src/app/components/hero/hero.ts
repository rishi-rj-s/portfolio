import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { profile } from '../../data/profile';
import { ScrollService } from '../../services/scroll';

@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="hero"
      class="chapter-hero chapter-section relative w-full flex flex-col justify-between px-5 sm:px-8 md:px-12 xl:px-16 pt-24 md:pt-28 pb-6"
    >
      <!-- Full-bleed asymmetric grid: Editorial Left (6 cols) | Pitch-Black Coding Desk Right (6 cols) -->
      <div class="my-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div class="lg:col-span-6 space-y-6">
          <div class="flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.2em] text-[var(--color-text-secondary)]">
            <span class="relative flex h-2 w-2 shrink-0">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>{{ profile.eyebrow }}</span>
          </div>

          <h1 class="font-display text-5xl sm:text-6xl md:text-7xl xl:text-[5.5rem] font-bold tracking-[-0.03em] leading-[0.88] text-[var(--color-text)] uppercase">
            Rishiraj
            <span class="block text-[var(--color-primary)]">Sajeev</span>
          </h1>

          <div class="border-l-2 border-[var(--color-primary)] pl-4 sm:pl-5 space-y-2 max-w-xl">
            <p class="text-base sm:text-lg text-[var(--color-text-secondary)] leading-relaxed">
              {{ profile.subhead }}
            </p>
            <p class="text-xs sm:text-sm font-mono text-[var(--color-text-muted)]">
              {{ profile.currentTitle }} · {{ profile.availability }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#projects"
              (click)="scrollTo($event, '#projects')"
              style="background-color: var(--color-cta); color: var(--color-cta-ink);"
              class="px-7 py-3.5 rounded-md text-xs font-bold tracking-[0.18em] uppercase hover:opacity-90 transition-opacity"
            >
              View Projects →
            </a>
            <a
              href="#why-me"
              (click)="scrollTo($event, '#why-me')"
              class="px-6 py-3.5 rounded-md border border-[var(--color-border)] text-xs font-mono font-semibold tracking-[0.16em] uppercase text-[var(--color-text)] hover:border-[var(--color-primary)] transition-colors"
            >
              Begin Scroll ↓
            </a>
          </div>
        </div>

        <!-- Open 3D Stage Zone (right 6 columns completely unobstructed) -->
        <div data-stage-slot="hero" class="hidden lg:block lg:col-span-6 self-stretch pointer-events-none"></div>
      </div>

      <!-- Edge-to-Edge Architectural Bottom Bar -->
      <div class="w-full pt-4 border-t border-[var(--color-border)] flex flex-wrap items-center justify-between gap-4 text-[11px] font-mono uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
        <div class="flex items-center gap-5 sm:gap-6">
          <a href="https://github.com/rishi-rj-s" target="_blank" rel="noopener noreferrer" class="hover:text-[var(--color-primary)] transition-colors">GitHub ↗</a>
          <a href="https://linkedin.com/in/rishiraj-sajeev" target="_blank" rel="noopener noreferrer" class="hover:text-[var(--color-primary)] transition-colors">LinkedIn ↗</a>
          <a href="mailto:rishirajsajeev@gmail.com" class="hover:text-[var(--color-primary)] transition-colors">Email</a>
          <a href="/assets/resumes/RISHIRAJ_SAJEEV_RESUME.pdf" download class="text-[var(--color-text)] hover:text-[var(--color-primary)] transition-colors font-semibold">Resume PDF ↓</a>
        </div>
        <span class="hidden sm:inline-flex items-center gap-2.5">
          <span class="w-6 h-[1px] bg-[var(--color-border)]"></span>
          00 · Overview — Scroll
        </span>
      </div>
    </section>
  `,
})
export class Hero {
  readonly profile = profile;
  private readonly scrollService = inject(ScrollService);

  scrollTo(e: Event, id: string): void {
    e.preventDefault();
    this.scrollService.scrollTo(id);
  }
}
