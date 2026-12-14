import { ChangeDetectionStrategy, Component } from '@angular/core';
import { profile } from '../../data/profile';

@Component({
  selector: 'app-experience',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="experience"
      class="chapter-section relative min-h-[92svh] pt-20 pb-28 md:py-32 px-5 sm:px-8 md:px-14 xl:px-20 flex items-center"
    >
      <div class="max-w-[1400px] mx-auto w-full space-y-8">
        <div class="max-w-2xl space-y-2.5">
          <span class="text-xs font-mono uppercase tracking-[0.2em] text-[var(--color-primary)] font-semibold">
            02 · Career &amp; Credentials
          </span>
          <h2 class="font-display text-3xl sm:text-4xl md:text-5xl xl:text-6xl font-bold tracking-tight text-[var(--color-text)] leading-[0.95]">
            Journey &amp; Foundations
          </h2>
          <p class="text-base md:text-lg text-[var(--color-text-secondary)] leading-relaxed">
            {{ profile.currentTitle }}. Production delivery across Angular, NestJS, React, and Next.js.
          </p>
        </div>

        <!-- Triptych Layout on Large Viewports: Experience Left | 3D Spiral Atrium & Torii Center | Education Right -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <!-- Left Wing: Work Experience -->
          <div class="lg:col-span-4 glass-panel p-6 space-y-5">
            <div class="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <span class="text-xs font-mono uppercase tracking-[0.18em] text-[var(--color-primary)] font-bold">
                Experience
              </span>
              <span class="text-xs font-mono text-[var(--color-text-muted)]">2023 – PRESENT</span>
            </div>

            <div class="space-y-5">
              <article class="space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-lg font-bold text-[var(--color-text)]">Angular Developer</h3>
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-500/15 text-emerald-400">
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

          <!-- Center Avenue reserved for Station 2: Spiral Atrium & Curved-Eave Torii Gate -->
          <div class="hidden lg:flex lg:col-span-4 flex-col items-center justify-end pb-2 pointer-events-none select-none">
            <div class="glass-panel px-4 py-2 text-center">
              <span class="text-[11px] font-mono uppercase tracking-[0.18em] text-[var(--color-primary)]">
                Spiral Atrium &amp; Torii Crest
              </span>
            </div>
          </div>

          <!-- Right Wing: Education & Credentials -->
          <div class="lg:col-span-4 glass-panel p-6 space-y-5 flex flex-col justify-between">
            <div class="space-y-5">
              <div class="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                <span class="text-xs font-mono uppercase tracking-[0.18em] text-[var(--color-accent)] font-bold">
                  Education &amp; Lang
                </span>
                <span class="text-xs font-mono text-[var(--color-text-muted)]">FOUNDATION</span>
              </div>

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
            </div>

            <div class="pt-4 border-t border-[var(--color-border)] flex items-center justify-between text-xs font-mono text-[var(--color-text-muted)]">
              <span>English · Japanese CV ready</span>
              <span class="text-[var(--color-primary)] font-semibold">履歴書対応</span>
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
