import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

export interface ResumeDoc {
  id: string;
  label: string;
  subtitle: string;
  url: string;
  tag: string;
}

export const RESUME_DOCS: ResumeDoc[] = [
  {
    id: 'en',
    label: 'English Resume',
    subtitle: 'Global Full-Stack CV',
    url: '/assets/resumes/RISHIRAJ_SAJEEV_RESUME.pdf',
    tag: 'PDF',
  },
  {
    id: 'rirekisho',
    label: 'Rirekisho (履歴書)',
    subtitle: 'Standard Japanese format',
    url: '/assets/resumes/Rishiraj_Sajeev_Rirekisho.pdf',
    tag: 'JP',
  },
  {
    id: 'shokumu',
    label: 'Shokumu Keirekisho',
    subtitle: 'Work history (Japanese)',
    url: '/assets/resumes/Rishiraj_Sajeev_Shokumu_Keirekisho.pdf',
    tag: 'JP',
  },
];

@Component({
  selector: 'app-social-island',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Desktop-only bottom-left dock (mobile CV & socials live cleanly in top navbar) -->
    <div
      class="hidden md:flex fixed left-6 z-40 flex-col items-start gap-2 pointer-events-none"
      style="bottom: max(1rem, env(safe-area-inset-bottom));"
    >
      @if (resumeOpen()) {
        <div
          class="pointer-events-auto glass-panel p-3 w-64 shadow-2xl"
          role="dialog"
          aria-label="Download resume formats"
        >
          <div class="flex items-center justify-between pb-2 mb-2 border-b border-[var(--color-border)]">
            <span class="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--color-text-muted)] font-bold">
              Resume Dossier
            </span>
            <button
              type="button"
              (click)="resumeOpen.set(false)"
              aria-label="Close resume menu"
              class="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer px-1"
            >
              ✕
            </button>
          </div>
          <div class="flex flex-col gap-1.5">
            @for (doc of resumes; track doc.id) {
              <a
                [href]="doc.url"
                download
                (click)="resumeOpen.set(false)"
                class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-[var(--color-card-hover)] transition-colors"
              >
                <div class="min-w-0">
                  <div class="text-xs font-bold text-[var(--color-text)] truncate">{{ doc.label }}</div>
                  <div class="text-[10px] text-[var(--color-text-muted)] truncate">{{ doc.subtitle }}</div>
                </div>
                <span class="shrink-0 font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border border-[var(--color-border)] text-[var(--color-primary)]">
                  {{ doc.tag }}
                </span>
              </a>
            }
          </div>
        </div>
      }

      <aside
        aria-label="Quick links and resumes"
        class="pointer-events-auto glass-panel px-2 py-1.5 rounded-full flex items-center gap-1"
      >
        <button
          type="button"
          (click)="resumeOpen.update(v => !v)"
          [attr.aria-expanded]="resumeOpen()"
          aria-label="Resume options"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--color-primary)] text-[var(--color-primary-ink)] text-[10px] font-extrabold tracking-widest uppercase cursor-pointer hover:brightness-110 transition-all"
        >
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v12m0 0l-4-4m4 4l4-4M4 20h16" />
          </svg>
          <span>CV</span>
        </button>

        <a
          href="https://github.com/rishi-rj-s"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub profile"
          class="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-card-hover)] transition-colors"
        >
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.79-.26.79-.58v-2.23c-3.34.73-4.03-1.42-4.03-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49 1 .11-.78.42-1.31.76-1.6-2.67-.31-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.3-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.19.69.8.58C20.57 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z" />
          </svg>
        </a>

        <a
          href="https://linkedin.com/in/rishiraj-sajeev"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn profile"
          class="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-card-hover)] transition-colors"
        >
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 0H5a5 5 0 0 0-5 5v14a5 5 0 0 0 5 5h14a5 5 0 0 0 5-5V5a5 5 0 0 0-5-5zM8 19H5V8h3v11zM6.5 6.73a1.76 1.76 0 1 1 0-3.52 1.76 1.76 0 0 1 0 3.52zM20 19h-3v-5.6c0-3.37-4-3.11-4 0V19h-3V8h3v1.77c1.4-2.59 7-2.78 7 2.48V19z" />
          </svg>
        </a>

        <a
          href="mailto:rishirajsajeev@gmail.com"
          aria-label="Email Rishiraj"
          class="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-card-hover)] transition-colors"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 0 0 2.22 0L21 8M5 19h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z" />
          </svg>
        </a>
      </aside>
    </div>
  `,
})
export class SocialIsland {
  readonly resumeOpen = signal(false);
  readonly resumes = RESUME_DOCS;
}
