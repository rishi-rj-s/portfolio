import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { skillCategories } from '../../data/skills';
import { StageBridgeService } from '../../services/stage-bridge';

@Component({
  selector: 'app-skills',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="skills"
      class="chapter-section relative min-h-[95svh] pt-20 pb-24 md:py-28 px-5 sm:px-8 md:px-16 lg:pl-20 lg:pr-28 flex items-center"
    >
      <div class="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <!-- Left space reserved for Station 3: 5-Domain Orbital Stack Turret -->
        <div class="hidden lg:block lg:col-span-5 pointer-events-none"></div>

        <div class="lg:col-span-7 space-y-6">
          <div class="space-y-2">
            <span class="text-[11px] font-mono uppercase tracking-[0.22em] text-[var(--color-primary)] font-bold">
              03 · Technical Arsenal
            </span>
            <h2 class="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[var(--color-text)] leading-[0.95]">
              Shipped Stack
            </h2>
            <p class="text-sm md:text-base text-[var(--color-text-secondary)] max-w-xl leading-relaxed">
              Select a domain to rotate the 3D Orbital Stack Turret — every item is backed by shipped production systems.
            </p>
          </div>

          <!-- Interactive Domain Pills (Synced with 3D Turret) -->
          <div class="flex flex-wrap gap-2" role="tablist" aria-label="Skill domains">
            @for (cat of categories; track cat.category; let i = $index) {
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="bridge.activeSkillCategoryIndex() === i"
                (click)="selectCategory(i)"
                (mouseenter)="selectCategory(i)"
                [class.bg-[var(--color-primary)]]="bridge.activeSkillCategoryIndex() === i"
                [class.text-[var(--color-primary-ink)]]="bridge.activeSkillCategoryIndex() === i"
                [class.border-transparent]="bridge.activeSkillCategoryIndex() === i"
                class="px-3.5 py-2 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] text-xs font-bold tracking-wide text-[var(--color-text)] hover:border-[var(--color-primary)] transition-all flex items-center gap-2 cursor-pointer"
              >
                <span
                  class="w-2 h-2 rounded-full shrink-0"
                  [style.backgroundColor]="
                    bridge.activeSkillCategoryIndex() === i ? 'var(--color-primary-ink)' : cat.color
                  "
                ></span>
                <span>{{ cat.category }}</span>
              </button>
            }
          </div>

          <!-- Active Domain Detail Cards -->
          @if (activeCategory(); as cat) {
            <div class="glass-panel p-5 sm:p-6 space-y-4">
              <div class="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                <div class="flex items-center gap-2.5">
                  <span class="w-2.5 h-2.5 rounded-full" [style.backgroundColor]="cat.color"></span>
                  <h3 class="text-lg font-bold text-[var(--color-text)]">{{ cat.category }}</h3>
                </div>
                <span class="font-mono text-[11px] text-[var(--color-text-muted)]">
                  {{ cat.items.length }} tools
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                @for (item of cat.items; track item.name) {
                  <div class="flex items-start gap-3 p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-card-solid)]/55">
                    <div class="w-10 h-10 shrink-0 rounded-full border border-[var(--color-border)] bg-[var(--color-card-solid)] flex items-center justify-center">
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
                      <div class="text-sm font-bold text-[var(--color-text)]">{{ item.name }}</div>
                      <p class="text-xs text-[var(--color-text-muted)] leading-snug mt-0.5">{{ item.proof }}</p>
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
