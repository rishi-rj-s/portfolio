import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { skillCategories } from '../../data/skills';
import { StageBridgeService } from '../../services/stage-bridge';

@Component({
  selector: 'app-skills',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="skills"
      class="chapter-section relative w-full min-h-[95svh] py-24 md:py-28 px-5 sm:px-8 md:px-12 xl:px-16 flex items-center"
    >
      <div class="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <!-- Left 6 cols completely open for Station 3: 5-Blade Precision Compute Core -->
        <div class="hidden lg:block lg:col-span-6 pointer-events-none"></div>

        <!-- Right 6 cols flush right with clean architectural underlined domain tabs -->
        <div class="lg:col-span-6 space-y-7">
          <div class="space-y-2.5">
            <span class="text-xs font-mono uppercase tracking-[0.2em] text-[var(--color-primary)] font-semibold">
              03 · Technical Arsenal
            </span>
            <h2 class="font-display text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tight text-[var(--color-text)] leading-[0.95]">
              Shipped Stack
            </h2>
            <p class="text-base md:text-lg text-[var(--color-text-secondary)] max-w-2xl leading-relaxed">
              Every tool below is tied directly to production architecture, multi-tenant data isolation, or live client handoffs.
            </p>
          </div>

          <!-- Architectural Underline Tab Bar (Zero rounded pill clutter, 100% legible) -->
          <div class="flex flex-wrap gap-x-6 gap-y-2 border-b border-[var(--color-border)]" role="tablist" aria-label="Skill domains">
            @for (cat of categories; track cat.category; let i = $index) {
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="bridge.activeSkillCategoryIndex() === i"
                (click)="selectCategory(i)"
                (mouseenter)="selectCategory(i)"
                [style.color]="
                  bridge.activeSkillCategoryIndex() === i ? 'var(--color-text)' : 'var(--color-text-muted)'
                "
                [style.borderBottomColor]="
                  bridge.activeSkillCategoryIndex() === i ? 'var(--color-primary)' : 'transparent'
                "
                class="pb-3 border-b-2 text-xs sm:text-sm font-bold tracking-wide transition-colors flex items-center gap-2 cursor-pointer -mb-[1px]"
              >
                <span class="w-2 h-2 rounded-full shrink-0" [style.backgroundColor]="cat.color"></span>
                <span>{{ cat.category }}</span>
              </button>
            }
          </div>

          @if (activeCategory(); as cat) {
            <div class="space-y-5 bg-[var(--color-background)]/55 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-none p-4 sm:p-0 rounded-md sm:rounded-none">
              <div class="flex items-center justify-between">
                <h3 class="text-lg sm:text-xl font-bold text-[var(--color-text)] flex items-center gap-2.5">
                  <span class="w-2.5 h-2.5 rounded-full" [style.backgroundColor]="cat.color"></span>
                  <span>{{ cat.category }}</span>
                </h3>
                <span class="font-mono text-xs text-[var(--color-text-muted)]">
                  {{ cat.items.length }} tools
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                @for (item of cat.items; track item.name) {
                  <div class="flex items-start gap-3.5 border-t border-[var(--color-border)] pt-4">
                    <div class="w-10 h-10 shrink-0 rounded-md border border-[var(--color-border)] bg-[var(--color-card-solid)] flex items-center justify-center">
                      <img
                        [src]="item.logo"
                        [alt]="item.name"
                        [class.theme-inverse]="item.invertDark"
                        class="w-5 h-5 object-contain"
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
