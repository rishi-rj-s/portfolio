import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { skillCategories } from '../../data/skills';
import { StageBridgeService } from '../../services/stage-bridge';

@Component({
  selector: 'app-skills',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="skills"
      class="chapter-section relative w-full pt-20 pb-8 lg:pt-24 lg:pb-8 px-5 sm:px-8 md:px-12 xl:px-16 flex items-center"
    >
      <div class="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
        <!-- Dedicated 3D Stage Zone for Station 3: Interactive Shokado Bento Box -->
        <div data-stage-slot="skills" class="h-[220px] sm:h-[260px] lg:h-auto lg:col-span-6 self-stretch pointer-events-none"></div>

        <!-- Right 6 cols flush right with clean architectural underlined domain tabs -->
        <div class="lg:col-span-6 space-y-5">
          <div class="space-y-2">
            <span class="text-xs font-mono uppercase tracking-[0.2em] text-[var(--color-primary)] font-semibold">
              03 · Skills
            </span>
            <h2 class="font-display text-3xl sm:text-4xl xl:text-5xl font-bold tracking-tight text-[var(--color-text)] leading-[0.95]">
              Technical Skills
            </h2>
            <p class="text-sm sm:text-base text-[var(--color-text-secondary)] max-w-2xl leading-relaxed">
              Five production domains packed into an interactive Shokado bento — select any layer to inspect the tools shipped.
            </p>
          </div>

          <!-- Architectural Underline Tab Bar -->
          <div class="flex flex-wrap gap-x-5 gap-y-1.5 border-b border-[var(--color-border)]" role="tablist" aria-label="Skill domains">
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
                class="pb-2.5 border-b-2 text-xs sm:text-sm font-bold tracking-wide transition-colors flex items-center gap-2 cursor-pointer -mb-[1px]"
              >
                <span class="w-2 h-2 rounded-full shrink-0" [style.backgroundColor]="cat.color"></span>
                <span>{{ cat.category }}</span>
              </button>
            }
          </div>

          <!-- Stacked grid keeps container height locked to tallest tab so heading & tabs never jump -->
          <div class="grid grid-cols-1">
            @for (cat of categories; track cat.category; let i = $index) {
              @let isActive = bridge.activeSkillCategoryIndex() === i;
              <div
                [class.invisible]="!isActive"
                [class.pointer-events-none]="!isActive"
                [attr.aria-hidden]="!isActive"
                [attr.inert]="!isActive ? '' : null"
                class="col-start-1 row-start-1 space-y-4"
              >
                <div class="flex items-center justify-between">
                  <h3 class="text-base sm:text-lg font-bold text-[var(--color-text)] flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full" [style.backgroundColor]="cat.color"></span>
                    <span>{{ cat.category }}</span>
                  </h3>
                  <span class="font-mono text-xs text-[var(--color-text-muted)]">
                    {{ cat.items.length }} tools
                  </span>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5">
                  @for (item of cat.items; track item.name) {
                    <div class="flex items-start gap-3 border-t border-[var(--color-border)] pt-3">
                      <div class="w-9 h-9 shrink-0 rounded-md border border-[var(--color-border)] bg-[var(--color-card-solid)] flex items-center justify-center">
                        <img
                          [src]="item.logo"
                          [alt]="item.name"
                          [class.theme-inverse]="item.invertDark"
                          class="w-4 h-4 object-contain"
                          decoding="async"
                          width="16"
                          height="16"
                        />
                      </div>
                      <div class="min-w-0">
                        <div class="text-sm font-bold text-[var(--color-text)]">{{ item.name }}</div>
                        <p class="text-xs sm:text-sm text-[var(--color-text-muted)] leading-snug mt-0.5">{{ item.proof }}</p>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class Skills {
  readonly categories = skillCategories;
  readonly bridge = inject(StageBridgeService);

  selectCategory(index: number): void {
    this.bridge.setActiveSkillCategory(index);
  }
}
