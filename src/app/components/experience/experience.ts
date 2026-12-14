import { ChangeDetectionStrategy, Component } from '@angular/core';
import { profile } from '../../data/profile';

@Component({
  selector: 'app-experience',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="experience"
      class="chapter-section relative w-full min-h-[92svh] py-24 md:py-28 px-5 sm:px-8 md:px-12 xl:px-16 flex items-center"
    >
      <div class="w-full space-y-10">
        <div class="max-w-2xl space-y-2.5">
          <span class="text-xs font-mono uppercase tracking-[0.2em] text-[var(--color-primary)] font-semibold">
            02 · Career &amp; Credentials
          </span>
          <h2 class="font-display text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tight text-[var(--color-text)] leading-[0.95]">
            Journey &amp; Foundations
          </h2>
          <p class="text-base md:text-lg text-[var(--color-text-secondary)] leading-relaxed">
            {{ profile.currentTitle }}. Production delivery across Angular, NestJS, React, and Next.js.
          </p>
        </div>

        <!-- Edge-to-Edge Triptych: Experience Flush Left | Open 3D Spiral Atrium & Torii Center | Education Flush Right -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <!-- Left Wing: Experience -->
          <div class="lg:col-span-4 border-t border-[var(--color-border)] pt-6 space-y-6 bg-[var(--color-background)]/55 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none p-4 lg:p-0 lg:pt-6 rounded-md lg:rounded-none">
            <div class="flex items-center justify-between">
              <span class="text-xs font-mono uppercase tracking-[0.18em] text-[var(--color-primary)] font-bold">
                Experience
              </span>
              <span class="text-xs font-mono text-[var(--color-text-muted)]">2023 – PRESENT</span>
            </div>

            <div class="space-y-6 border-l border-[var(--color-border)] pl-5">
              <article class="space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-lg font-bold text-[var(--color-text)]">Angular Developer</h3>
                  <span class="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-400">
                    <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                    Apr 2026–Now
                  </span>
                </div>
                <a
                  href="https://www.linkedin.com/company/axolonerp/posts"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-primary)] hover:underline"
                >
                  Axolon <span aria-hidden="true">→</span>
                </a>
                <ul class="text-sm md:text-[15px] text-[var(--color-text-muted)] space-y-1.5 list-disc list-outside ml-4 leading-relaxed">
                  <li>Shipping enterprise Angular features with scalable UI architecture.</li>
                  <li>Implementing patterns for complex business logic in an ERP codebase.</li>
                </ul>
              </article>

              <article class="space-y-2 pt-4 border-t border-[var(--color-border)]">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-lg font-bold text-[var(--color-text)]">Full Stack Engineer</h3>
                  <span class="text-xs font-mono text-[var(--color-text-muted)]">2023 – Mar 2026</span>
                </div>
                <div class="text-sm font-medium text-[var(--color-text-secondary)]">
                  Independent / Freelance
                </div>
                <ul class="text-sm md:text-[15px] text-[var(--color-text-muted)] space-y-1.5 list-disc list-outside ml-4 leading-relaxed">
                  <li>Delivered client &amp; SaaS products end-to-end (Green Power India, Tagtics).</li>
                  <li>Operated production backends on AWS EC2 with payments, auth, &amp; Postgres/Mongo.</li>
                </ul>
              </article>
            </div>
          </div>

          <!-- Center Avenue completely open for Station 2: Spiral Atrium & Torii Gate -->
          <div class="hidden lg:block lg:col-span-4 pointer-events-none"></div>

          <!-- Right Wing: Education & Credentials -->
          <div class="lg:col-span-4 border-t border-[var(--color-border)] pt-6 space-y-6 bg-[var(--color-background)]/55 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none p-4 lg:p-0 lg:pt-6 rounded-md lg:rounded-none">
            <div class="flex items-center justify-between">
              <span class="text-xs font-mono uppercase tracking-[0.18em] text-[var(--color-accent)] font-bold">
                Education &amp; Language
              </span>
              <span class="text-xs font-mono text-[var(--color-text-muted)]">FOUNDATION</span>
            </div>

            <div class="space-y-6 border-l border-[var(--color-border)] pl-5">
              <article class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-lg font-bold text-[var(--color-text)]">B.Sc. Computer Science</h3>
                  <span class="text-xs font-mono text-[var(--color-text-muted)]">2020 – 2023</span>
                </div>
                <p class="text-sm md:text-[15px] text-[var(--color-text-muted)] leading-relaxed">
                  University of Kerala, India
                </p>
              </article>

              <article class="space-y-2 pt-4 border-t border-[var(--color-border)]">
                <h3 class="text-lg font-bold text-[var(--color-text)]">
                  Japanese Language Certificate
                </h3>
                <p class="text-sm md:text-[15px] text-[var(--color-text-muted)] leading-relaxed">
                  Upper-Beginner Level — cross-cultural engineering communication &amp; N4/N5 fluency track.
                </p>
                <a
                  href="https://www.credly.com/badges/1dbf4ba3-e87b-48eb-8411-2d5a76b379be/linked_in_profile"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)] hover:underline pt-1"
                >
                  View Credly Badge <span aria-hidden="true">→</span>
                </a>
              </article>

              <div class="pt-4 border-t border-[var(--color-border)] flex items-center justify-between text-xs font-mono text-[var(--color-text-muted)]">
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
