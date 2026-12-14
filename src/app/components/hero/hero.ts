import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { profile } from '../../data/profile';
import { ScrollService } from '../../services/scroll';

@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="hero"
      class="chapter-hero chapter-section relative flex flex-col justify-between px-5 sm:px-8 md:px-16 lg:px-24 pt-24 pb-8"
    >
      <div class="my-auto max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <!-- Editorial Left Column (leaves right stage clear for the 3D Gyro-Core) -->
        <div class="lg:col-span-7 space-y-5 md:space-y-6">
          <div class="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full glass-panel">
            <span class="relative flex h-2 w-2">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span class="text-[11px] font-mono font-bold tracking-[0.18em] uppercase text-[var(--color-text-secondary)]">
              {{ profile.eyebrow }}
            </span>
          </div>

          <h1 class="text-5xl sm:text-6xl md:text-7xl xl:text-8xl font-black tracking-[-0.04em] leading-[0.88] text-[var(--color-text)] uppercase">
            Rishiraj
            <span class="block text-[var(--color-primary)]">Sajeev</span>
          </h1>

          <p class="max-w-xl text-sm sm:text-base md:text-lg text-[var(--color-text-secondary)] leading-relaxed glass-panel p-4 sm:p-5">
            {{ profile.subhead }}
            <span class="block mt-2 text-xs sm:text-sm font-mono text-[var(--color-text-muted)]">
              {{ profile.currentTitle }} · {{ profile.availability }}
            </span>
          </p>

          <div class="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#projects"
              (click)="scrollTo($event, '#projects')"
              class="px-6 py-3 rounded-full bg-[var(--color-primary)] text-[var(--color-primary-ink)] text-xs font-extrabold tracking-[0.18em] uppercase hover:brightness-110 transition-all shadow-lg"
            >
              Explore Works
            </a>
            <a
              href="#why-me"
              (click)="scrollTo($event, '#why-me')"
              class="px-6 py-3 rounded-full glass-panel text-xs font-bold tracking-[0.18em] uppercase text-[var(--color-text)] hover:border-[var(--color-primary)] transition-all"
            >
              Scroll Journey ↓
            </a>
          </div>
        </div>

        <!-- Mobile / Desktop visual telemetry hint on right side -->
        <div class="hidden lg:flex lg:col-span-5 flex-col items-end justify-end self-end pb-4 pointer-events-none select-none">
          <div class="glass-panel px-4 py-2.5 text-right">
            <div class="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--color-primary)]">
              00 · Kinetic Gyro-Core
            </div>
            <div class="text-[11px] text-[var(--color-text-muted)] mt-0.5">
              Click 3D core to impulse · Scroll to advance
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Scroll Cue -->
      <div class="max-w-7xl mx-auto w-full flex items-center justify-between pt-4 text-[10px] font-mono uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
        <span>Sequential 3D Showcase</span>
        <span class="inline-flex items-center gap-2">
          <span class="w-6 h-[1px] bg-[var(--color-border)]"></span>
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
