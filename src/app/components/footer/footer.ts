import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { StageBridgeService } from '../../services/stage-bridge';
import { getVisitAtmosphere } from '../../utils/inaka-easter-egg';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (bridge.secretWhisper(); as whisper) {
      <div
        role="status"
        aria-live="polite"
        class="fixed bottom-5 left-5 z-40 max-w-sm px-3.5 py-2 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-card-solid)]/98 md:bg-[var(--color-card-solid)]/95 text-[11px] font-mono text-[var(--color-text-secondary)] shadow-xl md:backdrop-blur-md pointer-events-none"
      >
        <span class="text-[var(--color-primary)] mr-1.5">◈</span>{{ whisper }}
      </div>
    }

    <footer class="relative z-10 border-t border-[var(--color-border)] bg-[var(--color-background)]/96 md:bg-[var(--color-background)]/90 md:backdrop-blur-md py-6">
      <div class="w-full px-5 sm:px-8 md:px-12 xl:px-16 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[var(--color-text-muted)]">
        <p class="flex items-center gap-2">
          <span>© {{ currentYear }} Rishiraj Sajeev</span>
          <button
            type="button"
            (click)="triggerWhisper()"
            aria-label="Ambient studio note"
            class="text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors cursor-pointer px-1"
          >
            ·
          </button>
          <span>Sequential 3D Portfolio</span>
        </p>
        <div class="flex items-center gap-6">
          <a href="https://github.com/rishi-rj-s" target="_blank" rel="noopener noreferrer" class="hover:text-[var(--color-primary)] transition-colors">GitHub ↗</a>
          <a href="https://linkedin.com/in/rishiraj-sajeev" target="_blank" rel="noopener noreferrer" class="hover:text-[var(--color-primary)] transition-colors">LinkedIn ↗</a>
          <a href="mailto:rishirajsajeev@gmail.com" class="hover:text-[var(--color-primary)] transition-colors">Email</a>
          <a href="/assets/resumes/RISHIRAJ_SAJEEV_RESUME.pdf" download class="text-[var(--color-text)] hover:text-[var(--color-primary)] font-semibold transition-colors">Resume PDF ↓</a>
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  readonly currentYear = new Date().getFullYear();
  readonly bridge = inject(StageBridgeService);

  triggerWhisper(): void {
    const visit = getVisitAtmosphere();
    this.bridge.revealSecretWhisper(`${visit.code} — ${visit.note}`);
  }
}
