import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PORTFOLIO_CHAPTERS } from '../../core/portfolio-stage.config';
import { ScrollService } from '../../services/scroll';
import { StageBridgeService } from '../../services/stage-bridge';

@Component({
  selector: 'app-chapter-rail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Borderless minimal architectural progress rail on wide viewports -->
    <aside
      aria-label="Sequential chapters"
      class="hidden xl:flex group/rail fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-3.5 pointer-events-none"
    >
      @for (ch of chapters; track ch.id; let i = $index) {
        <button
          type="button"
          (click)="jumpTo(ch.anchor)"
          [attr.aria-label]="'Jump to chapter ' + ch.code + ' ' + ch.label"
          [attr.aria-current]="bridge.activeChapterIndex() === i ? 'step' : null"
          class="pointer-events-auto group flex items-center gap-3 py-0.5 cursor-pointer text-right"
        >
          <span
            class="text-[11px] font-mono uppercase tracking-[0.18em] transition-all duration-200 select-none opacity-0 group-hover/rail:opacity-75"
            [class.group-hover/rail:!opacity-100]="bridge.activeChapterIndex() === i"
            [style.color]="
              bridge.activeChapterIndex() === i ? 'var(--color-primary)' : 'var(--color-text-secondary)'
            "
          >
            {{ ch.code }} · {{ ch.label }}
          </span>
          <span
            class="h-[2px] rounded-full transition-all duration-300 shrink-0"
            [class.w-7]="bridge.activeChapterIndex() === i"
            [class.w-3]="bridge.activeChapterIndex() !== i"
            [class.group-hover:w-5]="bridge.activeChapterIndex() !== i"
            [style.backgroundColor]="
              bridge.activeChapterIndex() === i ? 'var(--color-primary)' : 'var(--color-border)'
            "
          ></span>
        </button>
      }
    </aside>
  `,
})
export class ChapterRailComponent {
  readonly chapters = PORTFOLIO_CHAPTERS;
  readonly bridge = inject(StageBridgeService);
  private readonly scrollService = inject(ScrollService);

  jumpTo(anchor: string): void {
    this.scrollService.scrollTo(anchor);
  }
}
