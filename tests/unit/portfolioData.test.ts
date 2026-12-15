import { describe, expect, it } from 'vitest';
import { profile } from '../../src/app/data/profile';
import { projects } from '../../src/app/data/projects';
import { skillCategories } from '../../src/app/data/skills';
import { getCaseStudy } from '../../src/app/data/case-studies';

describe('Portfolio Content & Case Study Integrity', () => {
  it('exposes complete profile highlights with 4 hiring pillars', () => {
    expect(profile.whyMe.points).toHaveLength(4);
    expect(profile.suitedFor.length).toBeGreaterThanOrEqual(3);
  });

  it('links every caseStudySlug in projects to a valid case study definition', () => {
    expect(projects.length).toBe(5);
    const kanjiQuest = projects.find((p) => p.title.includes('KanjiQuest'));
    expect(kanjiQuest?.links.source).toBe('https://github.com/rishi-rj-s/learnJapanese3d');
    const liveProjects = projects.filter((p) => Boolean(p.links.live));
    expect(liveProjects).toHaveLength(1);
    expect(liveProjects[0].title).toBe('Green Power India');
    for (const proj of projects) {
      expect(proj.stack.length).toBeGreaterThan(0);
      if (proj.caseStudySlug) {
        const study = getCaseStudy(proj.caseStudySlug);
        expect(study).toBeDefined();
        expect(study?.slug).toBe(proj.caseStudySlug);
      }
    }
  });

  it('organizes shipped skills into 5 domains matching the 3D Orbital Turret', () => {
    expect(skillCategories).toHaveLength(5);
    for (const cat of skillCategories) {
      expect(cat.items.length).toBeGreaterThan(0);
      for (const item of cat.items) {
        expect(item.proof.length).toBeGreaterThan(10);
        expect(item.logo).toMatch(/^assets\/icons\/.+\.svg$/);
      }
    }
  });
});
