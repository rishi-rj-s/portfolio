import { ChangeDetectionStrategy, Component } from '@angular/core';
import { profile } from '../../data/profile';

@Component({
  selector: 'app-experience',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="experience"
      class="chapter-section relative w-full pt-20 pb-8 lg:pt-24 lg:pb-8 px-5 sm:px-8 md:px-12 xl:px-16 flex items-center"
    >
      <div class="w-full space-y-6 xl:space-y-8">
        <div class="max-w-2xl space-y-2">
          <span class="text-xs font-mono uppercase tracking-[0.2em] text-[var(--color-primary)] font-semibold">
            02 · Career &amp; Credentials
          </span>
          <h2 class="font-display text-3xl sm:text-4xl xl:text-5xl font-bold tracking-tight text-[var(--color-text)] leading-[0.95]">
            Journey &amp; Foundations
          </h2>
          <p class="text-sm sm:text-base text-[var(--color-text-secondary)] leading-relaxed">
            {{ profile.currentTitle }}. Production delivery across Angular, NestJS, React, and Next.js.
          </p>
        </div>

        <!-- Edge-to-Edge Triptych: Experience Flush Left | Open 3D Career Chronometer Center | Education Flush Right -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
          <!-- Left Wing: Experience -->
          <div class="lg:col-span-4 border-t border-[var(--color-border)] pt-4 space-y-4 bg-[var(--color-background)]/55 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none p-4 lg:p-0 lg:pt-4 rounded-md lg:rounded-none">
            <div class="flex items-center justify-between">
              <span class="text-xs font-mono uppercase tracking-[0.18em] text-[var(--color-primary)] font-bold">
                Experience
              </span>
              <span class="text-xs font-mono text-[var(--color-text-muted)]">2023 – PRESENT</span>
            </div>

            <div class="space-y-4 border-l border-[var(--color-border)] pl-4">
              <article class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-base sm:text-lg font-bold text-[var(--color-text)]">Angular Developer</h3>
                  <span class="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-400">
                    <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                    Apr 2026–Now
                  </span>
                </div>
                <a
                  href="https://www.linkedin.com/company/axolonerp/posts"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[var(--color-primary)] hover:underline"
                >
                  Axolon <span aria-hidden="true">→</span>
                </a>
                <ul class="text-xs sm:text-sm text-[var(--color-text-muted)] space-y-1 list-disc list-outside ml-4 leading-relaxed">
                  <li>Shipping enterprise Angular features with scalable UI architecture.</li>
                  <li>Implementing patterns for complex business logic in an ERP codebase.</li>
                </ul>
              </article>

              <article class="space-y-1.5 pt-3 border-t border-[var(--color-border)]">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-base sm:text-lg font-bold text-[var(--color-text)]">Full Stack Engineer</h3>
                  <span class="text-xs font-mono text-[var(--color-text-muted)]">Nov 2023 – Mar 2026</span>
                </div>
                <div class="text-xs sm:text-sm font-medium text-[var(--color-text-secondary)]">
                  Independent / Freelance
                </div>
                <ul class="text-xs sm:text-sm text-[var(--color-text-muted)] space-y-1 list-disc list-outside ml-4 leading-relaxed">
                  <li>1 client contract delivered end-to-end (Green Power India) &amp; 1 OSS contribution (Ever-Gauzy ERP).</li>
                  <li>Self-directed builds across Postgres, AWS EC2 &amp; Three.js (Tagtics, Fashion Studio, KanjiQuest).</li>
                </ul>
              </article>
            </div>
          </div>

          <!-- Center Avenue completely open for Station 2: Milestone Signpost -->
          <div data-stage-slot="experience" class="hidden lg:block lg:col-span-4 self-stretch pointer-events-none"></div>

          <!-- Right Wing: Education & Credentials -->
          <div class="lg:col-span-4 border-t border-[var(--color-border)] pt-4 space-y-4 bg-[var(--color-background)]/55 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none p-4 lg:p-0 lg:pt-4 rounded-md lg:rounded-none">
            <div class="flex items-center justify-between">
              <span class="text-xs font-mono uppercase tracking-[0.18em] text-[var(--color-accent)] font-bold">
                Education &amp; Language
              </span>
              <span class="text-xs font-mono text-[var(--color-text-muted)]">FOUNDATION</span>
            </div>

            <div class="space-y-4 border-l border-[var(--color-border)] pl-4">
              <article class="space-y-1">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-base sm:text-lg font-bold text-[var(--color-text)]">B.Sc. Computer Science</h3>
                  <span class="text-xs font-mono text-[var(--color-text-muted)]">2020 – 2023</span>
                </div>
                <p class="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
                  University of Kerala, India
                </p>
              </article>

              <article class="space-y-1.5 pt-3 border-t border-[var(--color-border)]">
                <h3 class="text-base sm:text-lg font-bold text-[var(--color-text)]">
                  Japanese Language Certificate
                </h3>
                <p class="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
                  Upper-Beginner Level — cross-cultural engineering communication &amp; N4/N5 fluency track.
                </p>
                <a
                  href="https://www.credly.com/badges/1dbf4ba3-e87b-48eb-8411-2d5a76b379be/linked_in_profile"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--color-primary)] hover:underline pt-0.5"
                >
                  View Credly Badge <span aria-hidden="true">→</span>
                </a>
              </article>

              <div class="pt-3 border-t border-[var(--color-border)] flex items-center justify-between text-xs font-mono text-[var(--color-text-muted)]">
                <span>English · Japanese CV ready</span>
                <span class="text-[var(--color-primary)] font-semibold">履歴書対応</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class Experience {
  readonly profile = profile;
}
