import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { profile } from '../../data/profile';
import { ScrollService } from '../../services/scroll';

@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="hero"
      class="chapter-hero chapter-section relative flex flex-col justify-between px-5 sm:px-8 md:px-14 xl:px-20 pt-24 pb-8"
    >
      <div class="my-auto max-w-[1400px] mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <!-- Editorial Left Column (Right stage showcases the Tourbillon Chronometer) -->
        <div class="lg:col-span-7 space-y-6">
          <div class="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full glass-panel">
            <span class="relative flex h-2 w-2">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span class="text-xs font-mono font-semibold tracking-[0.16em] uppercase text-[var(--color-text-secondary)]">
              {{ profile.eyebrow }}
            </span>
          </div>

          <h1 class="font-display text-5xl sm:text-6xl md:text-7xl xl:text-[5.5rem] font-bold tracking-[-0.03em] leading-[0.9] text-[var(--color-text)] uppercase">
            Rishiraj
            <span class="block text-[var(--color-primary)]">Sajeev</span>
          </h1>

          <div class="max-w-2xl glass-panel p-5 sm:p-6 space-y-2.5">
            <p class="text-base sm:text-lg xl:text-[1.15rem] text-[var(--color-text)] leading-relaxed font-medium">
              {{ profile.subhead }}
            </p>
            <p class="text-xs sm:text-sm text-[var(--color-text-muted)] font-mono">
              {{ profile.currentTitle }} · {{ profile.availability }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3.5 pt-1">
            <a
              href="#projects"
              (click)="scrollTo($event, '#projects')"
              style="background-color: var(--color-cta); color: var(--color-cta-ink);"
              class="px-7 py-3.5 rounded-full text-xs font-bold tracking-[0.16em] uppercase hover:opacity-90 transition-all shadow-lg"
            >
              Explore Works
            </a>
            <a
              href="#why-me"
              (click)="scrollTo($event, '#why-me')"
              class="px-7 py-3.5 rounded-full glass-panel text-xs font-semibold tracking-[0.16em] uppercase text-[var(--color-text)] hover:border-[var(--color-primary)] transition-all"
            >
              Scroll Journey ↓
            </a>
          </div>
        </div>

        <div class="hidden lg:flex lg:col-span-5 flex-col items-end justify-end self-end pb-4 pointer-events-none select-none">
          <div class="text-right space-y-1">
            <div class="text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--color-primary)]">
              00 · Tourbillon Chronometer
            </div>
            <div class="text-xs text-[var(--color-text-muted)]">
              Click 3D core to impulse · Scroll to navigate
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Scroll Cue -->
      <div class="max-w-[1400px] mx-auto w-full flex items-center justify-end pt-4 text-[11px] font-mono uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
        <span class="inline-flex items-center gap-2.5">
          <span class="w-8 h-[1px] bg-[var(--color-border)]"></span>
          Scroll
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
