import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PORTFOLIO_CHAPTERS } from '../../core/portfolio-stage.config';
import { ScrollService } from '../../services/scroll';
import { StageBridgeService } from '../../services/stage-bridge';

@Component({
  selector: 'app-chapter-rail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Ultra-slim Desktop Sequential Telemetry Rail -->
    <aside
      aria-label="Sequential chapters"
      class="hidden lg:flex fixed right-3.5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-2 pointer-events-none"
    >
      <div class="pointer-events-auto group/rail glass-panel px-2 py-2.5 flex flex-col items-end gap-2 rounded-2xl">
        @for (ch of chapters; track ch.id; let i = $index) {
          <button
            type="button"
            (click)="jumpTo(ch.anchor)"
            [attr.aria-label]="'Jump to chapter ' + ch.code + ' ' + ch.label"
            [attr.aria-current]="bridge.activeChapterIndex() === i ? 'step' : null"
            class="group flex items-center gap-2 py-0.5 cursor-pointer text-right"
          >
            <span
              class="text-[10px] font-mono uppercase tracking-widest transition-all duration-200 overflow-hidden whitespace-nowrap"
              [class.max-w-28]="bridge.activeChapterIndex() === i"
              [class.opacity-100]="bridge.activeChapterIndex() === i"
              [class.max-w-0]="bridge.activeChapterIndex() !== i"
              [class.opacity-0]="bridge.activeChapterIndex() !== i"
              [class.group-hover/rail:max-w-28]="true"
              [class.group-hover/rail:opacity-75]="bridge.activeChapterIndex() !== i"
              [class.text-[var(--color-primary)]]="bridge.activeChapterIndex() === i"
              [class.font-bold]="bridge.activeChapterIndex() === i"
            >
              {{ ch.code }} {{ ch.label }}
            </span>
            <span
              class="h-2 rounded-full transition-all duration-300 shrink-0"
              [class.w-4]="bridge.activeChapterIndex() === i"
              [class.w-2]="bridge.activeChapterIndex() !== i"
              [style.backgroundColor]="
                bridge.activeChapterIndex() === i ? 'var(--color-primary)' : 'var(--color-border)'
              "
            ></span>
          </button>
        }
      </div>

      @if (bridge.hovered3DLabel(); as label3d) {
        <div
          class="px-2.5 py-1 rounded-full glass-panel text-[10px] font-mono tracking-wider uppercase text-[var(--color-primary)]"
        >
          ◆ {{ label3d }}
        </div>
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
