import { ChangeDetectionStrategy, Component, PLATFORM_ID, afterNextRender, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Hero } from '../components/hero/hero';
import { WhyMe } from '../components/why-me/why-me';
import { Experience } from '../components/experience/experience';
import { Skills } from '../components/skills/skills';
import { ProjectsGrid } from '../components/projects-grid/projects-grid';
import { ContactForm } from '../components/contact-form/contact-form';
import { SocialIsland } from '../components/social-island/social-island';
import { ChapterRailComponent } from '../components/chapter-rail/chapter-rail';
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
    SocialIsland,
    ChapterRailComponent,
  ],
  template: `
    <main class="relative z-10">
      <app-hero />
      <app-why-me />
      <app-experience />
      <app-skills />
      <app-projects-grid />
      <app-contact-form />
      <app-chapter-rail />
      <app-social-island />
    </main>
  `,
})
export class Home {
  private readonly route = inject(ActivatedRoute);
  private readonly scrollService = inject(ScrollService);
  private readonly platformId = inject(PLATFORM_ID);

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const fragment = this.route.snapshot.fragment;
      if (fragment) {
        setTimeout(() => this.scrollService.scrollTo(`#${fragment}`), 120);
      }
    });
  }
}
