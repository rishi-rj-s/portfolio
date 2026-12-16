import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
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
      class="chapter-section relative w-full pt-20 pb-8 lg:pt-24 lg:pb-8 px-5 sm:px-8 md:px-12 xl:px-16 flex items-center"
    >
      <div class="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
        <!-- Editorial Showcase -->
        <div class="order-2 lg:order-1 lg:col-span-6 space-y-5">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div class="space-y-1.5">
              <span class="text-xs font-mono uppercase tracking-[0.2em] text-[var(--color-primary)] font-semibold">
                04 · Projects
              </span>
              <h2 class="font-display text-3xl sm:text-4xl xl:text-5xl font-bold tracking-tight text-[var(--color-text)] leading-[0.95]">
                Featured <span class="font-serif italic font-normal">Projects</span>
              </h2>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                (click)="stepProject(-1)"
                aria-label="Previous project"
                class="w-9 h-9 rounded-md border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text)] hover:border-[var(--color-primary)] cursor-pointer transition-colors"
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
                class="w-9 h-9 rounded-md border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text)] hover:border-[var(--color-primary)] cursor-pointer transition-colors"
              >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Architectural Underlined Project Tabs -->
          <div class="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3 lg:flex lg:flex-nowrap lg:justify-between lg:gap-x-3 border-b border-[var(--color-border)]" role="tablist" aria-label="Featured projects">
            @for (proj of projects; track proj.title; let i = $index) {
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="activeIndex() === i"
                (click)="selectProject(i)"
                [style.borderBottomColor]="activeIndex() === i ? 'var(--color-primary)' : 'transparent'"
                class="pb-2.5 pr-1 border-b-2 text-left cursor-pointer transition-colors -mb-[1px] shrink-0"
              >
                <div class="text-[10px] font-mono text-[var(--color-primary)] font-bold">0{{ i + 1 }} · {{ proj.year }}</div>
                <div
                  [style.color]="activeIndex() === i ? 'var(--color-text)' : 'var(--color-text-muted)'"
                  class="text-xs font-bold whitespace-nowrap mt-0.5"
                >
                  {{ proj.title }}
                </div>
              </button>
            }
          </div>

          <!-- Stacked grid keeps container height locked to tallest project so heading & tabs never jump -->
          <div class="grid grid-cols-1 pt-1">
            @for (proj of projects; track proj.title; let i = $index) {
              @let isActive = activeIndex() === i;
              <article
                [class.invisible]="!isActive"
                [class.pointer-events-none]="!isActive"
                [attr.aria-hidden]="!isActive"
                [attr.inert]="!isActive ? '' : null"
                class="col-start-1 row-start-1 space-y-4"
              >
                <div class="flex items-center justify-between text-xs font-mono uppercase tracking-[0.18em]">
                  <span class="text-[var(--color-primary)] font-semibold">{{ proj.type }} · {{ proj.year }}</span>
                  <span class="text-[var(--color-text-muted)]">Project 0{{ i + 1 }} active</span>
                </div>

                <div class="space-y-2">
                  <h3 class="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text)]">
                    {{ proj.title }}
                  </h3>
                  <p class="text-sm sm:text-base font-medium text-[var(--color-text)] leading-relaxed">
                    {{ proj.outcome }}
                  </p>
                  <p class="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
                    {{ proj.description }}
                  </p>
                </div>

                <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono uppercase tracking-wider text-[var(--color-text-secondary)]">
                  @for (tech of proj.stack; track tech) {
                    <span>{{ tech }}</span>
                  }
                </div>

                <div class="pt-3.5 border-t border-[var(--color-border)] flex flex-wrap items-center gap-3">
                  @if (proj.caseStudySlug) {
                    <a
                      [routerLink]="['/work', proj.caseStudySlug]"
                      style="background-color: var(--color-cta); color: var(--color-cta-ink);"
                      class="px-5 py-2.5 rounded-md text-xs font-bold tracking-widest uppercase hover:opacity-90 transition-opacity"
                    >
                      Read Case Study →
                    </a>
                  }
                  @if (proj.links.live) {
                    <a
                      [href]="proj.links.live"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="px-4 py-2.5 rounded-md border border-[var(--color-border)] text-xs font-bold tracking-wider uppercase text-[var(--color-text)] hover:border-[var(--color-primary)] transition-colors"
                    >
                      Live Demo ↗
                    </a>
                  }
                  @if (proj.links.source) {
                    <a
                      [href]="proj.links.source"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="px-4 py-2.5 rounded-md border border-[var(--color-border)] text-xs font-bold tracking-wider uppercase text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:border-[var(--color-primary)] transition-colors"
                    >
                      GitHub ↗
                    </a>
                  }
                </div>
              </article>
            }
          </div>
        </div>

        <!-- Dedicated 3D Stage Zone for Station 4: 5 Architectural Showcase Dioramas -->
        <div data-stage-slot="projects" class="order-1 lg:order-2 h-[225px] sm:h-[265px] lg:h-auto lg:col-span-6 self-stretch pointer-events-none"></div>
      </div>
    </section>
  `,
})
export class ProjectsGrid {
  readonly projects = projects;
  private readonly bridge = inject(StageBridgeService);

  readonly activeIndex = this.bridge.activeProjectIndex;

  selectProject(index: number): void {
    this.bridge.setActiveProject(index);
  }

  stepProject(delta: number): void {
    const len = this.projects.length;
    const next = (this.activeIndex() + delta + len) % len;
    this.bridge.setActiveProject(next);
  }
}
