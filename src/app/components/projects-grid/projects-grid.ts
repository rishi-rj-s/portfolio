import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { projects } from '../../data/projects';
import { StageBridgeService } from '../../services/stage-bridge';

@Component({
  selector: 'app-projects-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section
      id="projects"
      class="chapter-section relative min-h-[100svh] pt-20 pb-24 md:py-28 px-5 sm:px-8 md:px-14 xl:px-20 flex items-center"
    >
      <div class="max-w-[1400px] mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-7 space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div class="space-y-2">
              <span class="text-xs font-mono uppercase tracking-[0.2em] text-[var(--color-primary)] font-semibold">
                04 · Selected Works
              </span>
              <h2 class="font-display text-3xl sm:text-4xl md:text-5xl xl:text-6xl font-bold tracking-tight text-[var(--color-text)] leading-[0.95]">
                Production <span class="font-serif italic font-normal">Systems</span>
              </h2>
            </div>

            <div class="flex items-center gap-2.5">
              <button
                type="button"
                (click)="stepProject(-1)"
                aria-label="Previous project"
                class="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-[var(--color-text)] hover:border-[var(--color-primary)] cursor-pointer"
              >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <span class="font-mono text-xs text-[var(--color-text-muted)] px-1.5">
                0{{ activeIndex() + 1 }} / 0{{ projects.length }}
              </span>
              <button
                type="button"
                (click)="stepProject(1)"
                aria-label="Next project"
                class="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-[var(--color-text)] hover:border-[var(--color-primary)] cursor-pointer"
              >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Project Selector Tabs -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5" role="tablist" aria-label="Featured projects">
            @for (proj of projects; track proj.title; let i = $index) {
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="activeIndex() === i"
                (click)="selectProject(i)"
                [style.borderColor]="activeIndex() === i ? 'var(--color-primary)' : null"
                [style.backgroundColor]="activeIndex() === i ? 'var(--color-card-hover)' : null"
                class="glass-panel px-3.5 py-3 text-left cursor-pointer"
              >
                <div class="text-[11px] font-mono text-[var(--color-primary)] font-bold">0{{ i + 1 }} · {{ proj.year }}</div>
                <div class="text-xs sm:text-sm font-bold text-[var(--color-text)] truncate mt-0.5">{{ proj.title }}</div>
              </button>
            }
          </div>

          @if (activeProject(); as proj) {
            <article class="glass-panel p-6 sm:p-8 space-y-5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="px-3 py-1 rounded-full text-xs font-mono font-semibold uppercase tracking-widest border border-[var(--color-border)] text-[var(--color-primary)]">
                  {{ proj.type }} · {{ proj.year }}
                </span>
                <span class="text-xs font-mono text-[var(--color-text-muted)]">
                  3D Totem 0{{ activeIndex() + 1 }} active
                </span>
              </div>

              <div class="space-y-3">
                <h3 class="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text)]">
                  {{ proj.title }}
                </h3>
                <p class="text-base sm:text-lg font-medium text-[var(--color-text)] leading-relaxed">
                  {{ proj.outcome }}
                </p>
                <p class="text-sm sm:text-[15px] text-[var(--color-text-muted)] leading-relaxed">
                  {{ proj.description }}
                </p>
              </div>

              <div class="flex flex-wrap gap-2">
                @for (tech of proj.stack; track tech) {
                  <span class="text-xs font-mono uppercase tracking-wider px-3 py-1 rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                    {{ tech }}
                  </span>
                }
              </div>

              <div class="pt-4 border-t border-[var(--color-border)] flex flex-wrap items-center gap-3">
                @if (proj.caseStudySlug) {
                  <a
                    [routerLink]="['/work', proj.caseStudySlug]"
                    style="background-color: var(--color-cta); color: var(--color-cta-ink);"
                    class="px-6 py-3 rounded-full text-xs font-bold tracking-widest uppercase hover:opacity-90 transition-all"
                  >
                    Read Case Study →
                  </a>
                }
                @if (proj.links.live) {
                  <a
                    [href]="proj.links.live"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="px-5 py-3 rounded-full border border-[var(--color-border)] text-xs font-bold tracking-wider uppercase text-[var(--color-text)] hover:border-[var(--color-primary)] transition-colors"
                  >
                    Live Demo ↗
                  </a>
                }
                @if (proj.links.source) {
                  <a
                    [href]="proj.links.source"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="px-5 py-3 rounded-full border border-[var(--color-border)] text-xs font-bold tracking-wider uppercase text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:border-[var(--color-primary)] transition-colors"
                  >
                    GitHub ↗
                  </a>
                }
              </div>
            </article>
          }
        </div>

        <div class="hidden lg:flex lg:col-span-5 flex-col items-end justify-end self-end pb-2 pointer-events-none select-none">
          <div class="glass-panel p-4 max-w-xs text-right space-y-1">
            <div class="text-[11px] font-mono uppercase tracking-[0.18em] text-[var(--color-primary)]">
              04 · Showcase Diorama
            </div>
            <p class="text-xs text-[var(--color-text-muted)] leading-relaxed">
              Click any 3D model on the turntable to inspect its architecture.
            </p>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ProjectsGrid {
  readonly projects = projects;
  private readonly bridge = inject(StageBridgeService);

  readonly activeIndex = this.bridge.activeProjectIndex;
  readonly activeProject = computed(() => this.projects[this.activeIndex()] ?? this.projects[0]);

  selectProject(index: number): void {
    this.bridge.setActiveProject(index);
  }

  stepProject(delta: number): void {
    const len = this.projects.length;
    const next = (this.activeIndex() + delta + len) % len;
    this.bridge.setActiveProject(next);
  }
}
