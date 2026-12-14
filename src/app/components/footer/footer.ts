import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="relative z-10 border-t border-[var(--color-border)] bg-[var(--color-background)]/90 backdrop-blur-md py-6">
      <div class="w-full px-5 sm:px-8 md:px-12 xl:px-16 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[var(--color-text-muted)]">
        <p>© {{ currentYear }} Rishiraj Sajeev · Sequential 3D Portfolio</p>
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
}
