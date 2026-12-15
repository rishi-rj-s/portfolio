import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { profile } from '../../data/profile';
import { StageBridgeService } from '../../services/stage-bridge';

@Component({
  selector: 'app-why-me',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="why-me"
      class="chapter-section relative w-full pt-20 pb-8 lg:pt-24 lg:pb-8 px-5 sm:px-8 md:px-12 xl:px-16 flex items-center"
    >
      <div class="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <!-- Left 6 cols left completely open for Station 1: Bed, Fan, Coffee & Snack -->
        <div data-stage-slot="why-me" class="hidden lg:block lg:col-span-6 self-stretch pointer-events-none"></div>

        <!-- Right 6 cols flush right with clean Swiss hairline rows -->
        <div class="lg:col-span-6 space-y-5 xl:space-y-6">
          <div class="space-y-2">
            <span class="text-xs font-mono uppercase tracking-[0.2em] text-[var(--color-primary)] font-semibold">
              01 · Engineering Ethos
            </span>
            <h2 class="font-display text-3xl sm:text-4xl xl:text-5xl font-bold tracking-tight text-[var(--color-text)] leading-[0.95]">
              {{ copy.headline }}
            </h2>
            <p class="text-sm sm:text-base text-[var(--color-text-secondary)] max-w-2xl leading-relaxed">
              {{ copy.support }}
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 xl:gap-y-5">
            @for (point of copy.points; track point.title; let i = $index) {
              <article
                (mouseenter)="bridge.setHoveredWhy(i)"
                (mouseleave)="bridge.setHoveredWhy(null)"
                (focusin)="bridge.setHoveredWhy(i)"
                (focusout)="bridge.setHoveredWhy(null)"
                tabindex="0"
                [style.borderColor]="bridge.hoveredWhyIndex() === i ? 'var(--color-primary)' : 'var(--color-border)'"
                class="border-t pt-3.5 xl:pt-4 transition-colors cursor-default space-y-1.5 bg-[var(--color-background)]/45 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-none p-3 sm:p-0 sm:pt-3.5 rounded-md sm:rounded-none"
              >
                <div class="flex items-center justify-between">
                  <span class="font-mono text-xs font-bold tracking-widest text-[var(--color-primary)]">
                    0{{ i + 1 }}
                  </span>
                </div>
                <h3 class="text-base sm:text-lg font-bold text-[var(--color-text)] tracking-tight">
                  {{ point.title }}
                </h3>
                <p class="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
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
