import { Injectable, signal } from '@angular/core';

export interface StageBridgeState {
  activeChapterIndex: number;
  hoveredWhyIndex: number | null;
  activeSkillCategoryIndex: number;
  activeProjectIndex: number;
  contactPulseSeq: number;
  hovered3DStationLabel: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class StageBridgeService {
  readonly activeChapterIndex = signal<number>(0);
  readonly hoveredWhyIndex = signal<number | null>(null);
  readonly activeSkillCategoryIndex = signal<number>(0);
  readonly activeProjectIndex = signal<number>(0);
  readonly contactPulseSeq = signal<number>(0);
  readonly hovered3DLabel = signal<string | null>(null);

  setActiveChapter(index: number): void {
    if (this.activeChapterIndex() !== index) {
      this.activeChapterIndex.set(index);
    }
  }

  setHoveredWhy(index: number | null): void {
    this.hoveredWhyIndex.set(index);
  }

  setActiveSkillCategory(index: number): void {
    this.activeSkillCategoryIndex.set(index);
  }

  setActiveProject(index: number): void {
    this.activeProjectIndex.set(index);
  }

  triggerContactPulse(): void {
    this.contactPulseSeq.update((v) => v + 1);
  }

  setHovered3DLabel(label: string | null): void {
    if (this.hovered3DLabel() !== label) {
      this.hovered3DLabel.set(label);
    }
  }
}
