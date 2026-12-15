import { ChangeDetectionStrategy, Component, DestroyRef, PLATFORM_ID, afterNextRender, inject } from '@angular/core';
import { Location, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Hero } from '../components/hero/hero';
import { WhyMe } from '../components/why-me/why-me';
import { Experience } from '../components/experience/experience';
import { Skills } from '../components/skills/skills';
import { ProjectsGrid } from '../components/projects-grid/projects-grid';
import { ContactForm } from '../components/contact-form/contact-form';
import { ScrollService } from '../services/scroll';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Hero,
    WhyMe,
    Experience,
    Skills,
    ProjectsGrid,
    ContactForm,
  ],
  template: `
    <main class="relative z-10">
      <app-hero />
      <app-why-me />
      <app-experience />
      <app-skills />
      <app-projects-grid />
      <app-contact-form />
    </main>
  `,
})
export class Home {
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  private readonly scrollService = inject(ScrollService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;

    let initialHandled = false;

    afterNextRender(() => {
      const stateTarget = (window.history.state as { scrollTo?: string } | null)?.scrollTo;
      const hashTarget = window.location.hash.replace(/^#/, '');
      const targetSection = stateTarget || this.route.snapshot.fragment || hashTarget;
      initialHandled = true;
      if (targetSection) {
        this.scrollAndClearUrl(targetSection);
      }
    });

    const onHashChange = () => {
      if (!initialHandled) return;
      const hashTarget = window.location.hash.replace(/^#/, '');
      if (hashTarget) {
        this.scrollAndClearUrl(hashTarget);
      }
    };

    window.addEventListener('hashchange', onHashChange);
    this.destroyRef.onDestroy(() => window.removeEventListener('hashchange', onHashChange));

    this.route.fragment.pipe(takeUntilDestroyed()).subscribe((fragment) => {
      if (initialHandled && fragment) {
        this.scrollAndClearUrl(fragment);
      }
    });
  }

  private scrollAndClearUrl(sectionId: string): void {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    this.location.replaceState('/');
    setTimeout(() => {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
      this.location.replaceState('/');
      this.scrollService.scrollTo(`#${sectionId}`);
    }, 180);
  }
}
