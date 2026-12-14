import { ChangeDetectionStrategy, Component } from '@angular/core';
import { profile } from '../../data/profile';

@Component({
  selector: 'app-experience',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="experience"
      class="chapter-section relative min-h-[90svh] py-20 md:py-28 px-5 sm:px-8 md:px-16 lg:px-24 flex items-center"
    >
      <div class="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div class="lg:col-span-7 space-y-6">
          <div class="space-y-2">
            <span class="text-[11px] font-mono uppercase tracking-[0.22em] text-[var(--color-primary)] font-bold">
              02 · Career &amp; Credentials
            </span>
            <h2 class="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[var(--color-text)] leading-[0.95]">
              Journey &amp; Foundations
            </h2>
            <p class="text-sm md:text-base text-[var(--color-text-secondary)] max-w-xl leading-relaxed">
              {{ profile.currentTitle }}. Production delivery across Angular, NestJS, React, and Next.js.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Work Experience -->
            <div class="glass-panel p-5 space-y-5">
              <div class="flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
                <span class="text-xs font-mono uppercase tracking-widest text-[var(--color-primary)] font-bold">
                  Experience
                </span>
                <span class="text-[10px] font-mono text-[var(--color-text-muted)]">2023 – PRESENT</span>
              </div>

              <div class="space-y-4">
                <article class="space-y-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <h3 class="text-base font-bold text-[var(--color-text)]">Angular Developer</h3>
                    <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-500">
                      <span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                      Apr 2026–Now
                    </span>
                  </div>
                  <a
                    href="https://www.linkedin.com/company/axolonerp/posts"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    Axolon <span aria-hidden="true">→</span>
                  </a>
                  <ul class="text-xs text-[var(--color-text-muted)] space-y-1 list-disc list-outside ml-4">
                    <li>Shipping enterprise Angular features with scalable UI architecture.</li>
                    <li>Implementing patterns for complex business logic in an ERP codebase.</li>
                  </ul>
                </article>

                <article class="space-y-1.5 pt-3 border-t border-[var(--color-border)]">
                  <div class="flex items-center justify-between gap-2">
                    <h3 class="text-base font-bold text-[var(--color-text)]">Full Stack Engineer</h3>
                    <span class="text-[10px] font-mono text-[var(--color-text-muted)]">2023 – Mar 2026</span>
                  </div>
                  <div class="text-xs font-medium text-[var(--color-text-secondary)]">
                    Independent / Freelance
                  </div>
                  <ul class="text-xs text-[var(--color-text-muted)] space-y-1 list-disc list-outside ml-4">
                    <li>Delivered client &amp; SaaS products end-to-end (Green Power India, Tagtics).</li>
                    <li>Operated production backends on AWS EC2 with payments, auth, &amp; Postgres/Mongo.</li>
                  </ul>
                </article>
              </div>
            </div>

            <!-- Education & Certifications -->
            <div class="glass-panel p-5 space-y-5 flex flex-col justify-between">
              <div class="space-y-4">
                <div class="flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
                  <span class="text-xs font-mono uppercase tracking-widest text-[var(--color-accent)] font-bold">
                    Education &amp; Lang
                  </span>
                  <span class="text-[10px] font-mono text-[var(--color-text-muted)]">FOUNDATION</span>
                </div>

                <article class="space-y-1">
                  <div class="flex items-center justify-between gap-2">
                    <h3 class="text-base font-bold text-[var(--color-text)]">B.Sc. Computer Science</h3>
                    <span class="text-[10px] font-mono text-[var(--color-text-muted)]">2020 – 2023</span>
                  </div>
                  <p class="text-xs text-[var(--color-text-muted)]">University of Kerala, India</p>
                </article>

                <article class="space-y-1.5 pt-3 border-t border-[var(--color-border)]">
                  <h3 class="text-base font-bold text-[var(--color-text)]">
                    Japanese Language Certificate
                  </h3>
                  <p class="text-xs text-[var(--color-text-muted)]">
                    Upper-Beginner Level — cross-cultural engineering communication &amp; N4/N5 fluency track.
                  </p>
                  <a
                    href="https://www.credly.com/badges/1dbf4ba3-e87b-48eb-8411-2d5a76b379be/linked_in_profile"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)] hover:underline pt-0.5"
                  >
                    View Credly Badge <span aria-hidden="true">→</span>
                  </a>
                </article>
              </div>

              <div class="pt-3 border-t border-[var(--color-border)] flex items-center justify-between text-[11px] font-mono text-[var(--color-text-muted)]">
                <span>English · Japanese CV ready</span>
                <span class="text-[var(--color-primary)]">履歴書対応</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Right viewport reserved for Station 2: Chrono-Helix & Origami Crest -->
        <div class="hidden lg:block lg:col-span-5 pointer-events-none"></div>
      </div>
    </section>
  `,
})
export class Experience {
  readonly profile = profile;
}
