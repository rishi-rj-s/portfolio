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
      class="chapter-section relative min-h-[100svh] pt-20 pb-24 md:py-28 px-5 sm:px-8 md:px-16 lg:pl-24 lg:pr-20 flex items-center"
    >
      <div class="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div class="lg:col-span-7 space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div class="space-y-2">
              <span class="text-[11px] font-mono uppercase tracking-[0.22em] text-[var(--color-primary)] font-bold">
                04 · Selected Works
              </span>
              <h2 class="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[var(--color-text)] leading-[0.95]">
                Production <span class="font-serif italic font-normal">Systems</span>
              </h2>
            </div>

            <!-- Sequential Carousel Stepper -->
            <div class="flex items-center gap-2">
              <button
                type="button"
                (click)="stepProject(-1)"
                aria-label="Previous project"
                class="w-9 h-9 rounded-full glass-panel flex items-center justify-center text-[var(--color-text)] hover:border-[var(--color-primary)] cursor-pointer"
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
                class="w-9 h-9 rounded-full glass-panel flex items-center justify-center text-[var(--color-text)] hover:border-[var(--color-primary)] cursor-pointer"
              >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Project Selector Tabs (rotates 3D Diorama Totems) -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist" aria-label="Featured projects">
            @for (proj of projects; track proj.title; let i = $index) {
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="activeIndex() === i"
                (click)="selectProject(i)"
                [class.border-[var(--color-primary)]]="activeIndex() === i"
                [class.bg-[var(--color-card-hover)]]="activeIndex() === i"
                class="glass-panel px-3 py-2.5 text-left cursor-pointer"
              >
                <div class="text-[10px] font-mono text-[var(--color-primary)] font-bold">0{{ i + 1 }} · {{ proj.year }}</div>
                <div class="text-xs font-bold text-[var(--color-text)] truncate mt-0.5">{{ proj.title }}</div>
              </button>
            }
          </div>

          <!-- Featured Active Project Card -->
          @if (activeProject(); as proj) {
            <article class="glass-panel p-5 sm:p-7 space-y-5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest border border-[var(--color-border)] text-[var(--color-primary)]">
                  {{ proj.type }} · {{ proj.year }}
                </span>
                <span class="text-[11px] font-mono text-[var(--color-text-muted)]">
                  3D Totem 0{{ activeIndex() + 1 }} active
                </span>
              </div>

              <div class="space-y-2.5">
                <h3 class="text-2xl sm:text-3xl font-black tracking-tight text-[var(--color-text)]">
                  {{ proj.title }}
                </h3>
                <p class="text-sm sm:text-base font-semibold text-[var(--color-text-secondary)] leading-relaxed">
                  {{ proj.outcome }}
                </p>
                <p class="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
                  {{ proj.description }}
                </p>
              </div>

              <div class="flex flex-wrap gap-1.5">
                @for (tech of proj.stack; track tech) {
                  <span class="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                    {{ tech }}
                  </span>
                }
              </div>

              <div class="pt-3 border-t border-[var(--color-border)] flex flex-wrap items-center gap-3">
                @if (proj.caseStudySlug) {
                  <a
                    [routerLink]="['/work', proj.caseStudySlug]"
                    class="px-5 py-2.5 rounded-full bg-[var(--color-primary)] text-[var(--color-primary-ink)] text-xs font-extrabold tracking-widest uppercase hover:brightness-110 transition-all"
                  >
                    Read Case Study →
                  </a>
                }
                @if (proj.links.live) {
                  <a
                    [href]="proj.links.live"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="px-4 py-2.5 rounded-full border border-[var(--color-border)] text-xs font-bold tracking-wider uppercase text-[var(--color-text)] hover:border-[var(--color-primary)] transition-colors"
                  >
                    Live Demo ↗
                  </a>
                }
                @if (proj.links.source) {
                  <a
                    [href]="proj.links.source"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="px-4 py-2.5 rounded-full border border-[var(--color-border)] text-xs font-bold tracking-wider uppercase text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:border-[var(--color-primary)] transition-colors"
                  >
                    GitHub ↗
                  </a>
                }
              </div>
            </article>
          }
        </div>

        <!-- Right viewport reserved for Station 4: 4 Interactive Project Dioramas -->
        <div class="hidden lg:block lg:col-span-5 pointer-events-none"></div>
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
