import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { skillCategories } from '../../data/skills';
import { StageBridgeService } from '../../services/stage-bridge';

@Component({
  selector: 'app-skills',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="skills"
      class="chapter-section relative min-h-[95svh] pt-20 pb-24 md:py-28 px-5 sm:px-8 md:px-14 xl:px-20 flex items-center"
    >
      <div class="max-w-[1400px] mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <!-- Left stage showcases Station 3: 5-Blade Precision Compute Core -->
        <div class="hidden lg:block lg:col-span-5 pointer-events-none"></div>

        <div class="lg:col-span-7 space-y-6">
          <div class="space-y-2.5">
            <span class="text-xs font-mono uppercase tracking-[0.2em] text-[var(--color-primary)] font-semibold">
              03 · Technical Arsenal
            </span>
            <h2 class="font-display text-3xl sm:text-4xl md:text-5xl xl:text-6xl font-bold tracking-tight text-[var(--color-text)] leading-[0.95]">
              Shipped Stack
            </h2>
            <p class="text-base md:text-lg text-[var(--color-text-secondary)] max-w-2xl leading-relaxed">
              Every tool below is tied directly to production architecture, multi-tenant data isolation, or live client handoffs.
            </p>
          </div>

          <!-- High-Contrast Domain Tabs (Guaranteed legible ink on active state) -->
          <div class="flex flex-wrap gap-2.5" role="tablist" aria-label="Skill domains">
            @for (cat of categories; track cat.category; let i = $index) {
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="bridge.activeSkillCategoryIndex() === i"
                (click)="selectCategory(i)"
                (mouseenter)="selectCategory(i)"
                [style.backgroundColor]="
                  bridge.activeSkillCategoryIndex() === i ? 'var(--color-cta)' : 'var(--color-card)'
                "
                [style.color]="
                  bridge.activeSkillCategoryIndex() === i ? 'var(--color-cta-ink)' : 'var(--color-text)'
                "
                [style.borderColor]="
                  bridge.activeSkillCategoryIndex() === i ? 'var(--color-cta)' : 'var(--color-border)'
                "
                class="px-4 py-2.5 rounded-full border text-xs sm:text-sm font-bold tracking-wide transition-all flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <span
                  class="w-2.5 h-2.5 rounded-full shrink-0"
                  [style.backgroundColor]="cat.color"
                ></span>
                <span>{{ cat.category }}</span>
              </button>
            }
          </div>

          @if (activeCategory(); as cat) {
            <div class="glass-panel p-6 sm:p-7 space-y-5">
              <div class="flex items-center justify-between border-b border-[var(--color-border)] pb-3.5">
                <div class="flex items-center gap-3">
                  <span class="w-3 h-3 rounded-full" [style.backgroundColor]="cat.color"></span>
                  <h3 class="text-lg sm:text-xl font-bold text-[var(--color-text)]">{{ cat.category }}</h3>
                </div>
                <span class="font-mono text-xs text-[var(--color-text-muted)]">
                  {{ cat.items.length }} tools
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                @for (item of cat.items; track item.name) {
                  <div class="flex items-start gap-3.5 p-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card-solid)]/70">
                    <div class="w-11 h-11 shrink-0 rounded-full border border-[var(--color-border)] bg-[var(--color-card-solid)] flex items-center justify-center">
                      <img
                        [src]="item.logo"
                        [alt]="item.name"
                        [class.theme-inverse]="item.invertDark"
                        class="w-5 h-5 object-contain"
                        loading="lazy"
                        decoding="async"
                        width="20"
                        height="20"
                      />
                    </div>
                    <div class="min-w-0">
                      <div class="text-sm sm:text-base font-bold text-[var(--color-text)]">{{ item.name }}</div>
                      <p class="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed mt-1">{{ item.proof }}</p>
                    </div>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class Skills {
  readonly categories = skillCategories;
  readonly bridge = inject(StageBridgeService);

  readonly activeCategory = computed(
    () => this.categories[this.bridge.activeSkillCategoryIndex()] ?? this.categories[0]
  );

  selectCategory(index: number): void {
    this.bridge.setActiveSkillCategory(index);
  }
}
