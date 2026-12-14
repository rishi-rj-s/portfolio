import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { profile } from '../../data/profile';
import { StageBridgeService } from '../../services/stage-bridge';

@Component({
  selector: 'app-why-me',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="why-me"
      class="chapter-section relative min-h-[92svh] pt-20 pb-24 md:py-28 px-5 sm:px-8 md:px-14 xl:px-20 flex items-center"
    >
      <div class="max-w-[1400px] mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <!-- Left stage showcases Station 1: 4-Blade Architectural Vault -->
        <div class="hidden lg:block lg:col-span-5 pointer-events-none"></div>

        <div class="lg:col-span-7 space-y-6">
          <div class="space-y-2.5">
            <span class="text-xs font-mono uppercase tracking-[0.2em] text-[var(--color-primary)] font-semibold">
              01 · Engineering Ethos
            </span>
            <h2 class="font-display text-3xl sm:text-4xl md:text-5xl xl:text-6xl font-bold tracking-tight text-[var(--color-text)] leading-[0.95]">
              {{ copy.headline }}
            </h2>
            <p class="text-base md:text-lg text-[var(--color-text-secondary)] max-w-2xl leading-relaxed">
              {{ copy.support }}
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            @for (point of copy.points; track point.title; let i = $index) {
              <article
                (mouseenter)="bridge.setHoveredWhy(i)"
                (mouseleave)="bridge.setHoveredWhy(null)"
                (focusin)="bridge.setHoveredWhy(i)"
                (focusout)="bridge.setHoveredWhy(null)"
                tabindex="0"
                [style.borderColor]="bridge.hoveredWhyIndex() === i ? 'var(--color-primary)' : null"
                class="glass-panel p-5 sm:p-6 group cursor-default space-y-2.5"
              >
                <div class="flex items-center justify-between">
                  <span class="font-mono text-xs font-bold tracking-widest text-[var(--color-primary)]">
                    0{{ i + 1 }}
                  </span>
                  <span class="w-2 h-2 rounded-full bg-[var(--color-border)] group-hover:bg-[var(--color-primary)] transition-colors"></span>
                </div>
                <h3 class="text-lg md:text-xl font-bold text-[var(--color-text)] tracking-tight">
                  {{ point.title }}
                </h3>
                <p class="text-sm md:text-[15px] text-[var(--color-text-muted)] leading-relaxed">
                  {{ point.body }}
                </p>
              </article>
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class WhyMe {
  readonly copy = profile.whyMe;
  readonly bridge = inject(StageBridgeService);
}
