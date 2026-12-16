import { Injectable, signal } from '@angular/core';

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
  readonly secretWhisper = signal<string | null>(null);

  private whisperTimer: ReturnType<typeof setTimeout> | null = null;
  private scrollProgressSink: ((progress: number) => void) | null = null;
  private lastScrollProgress = -1;

  registerScrollProgressSink(sink: (progress: number) => void): () => void {
    this.scrollProgressSink = sink;
    if (this.lastScrollProgress >= 0) {
      sink(this.lastScrollProgress);
    }
    return () => {
      if (this.scrollProgressSink === sink) {
        this.scrollProgressSink = null;
      }
    };
  }

  setScrollProgress(progress: number): void {
    const clamped = Math.min(1, Math.max(0, progress));
    if (Math.abs(clamped - this.lastScrollProgress) < 0.0005) return;
    this.lastScrollProgress = clamped;
    this.scrollProgressSink?.(clamped);
  }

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

  revealSecretWhisper(message: string): void {
    this.secretWhisper.set(message);
    if (this.whisperTimer) clearTimeout(this.whisperTimer);
    this.whisperTimer = setTimeout(() => {
      this.secretWhisper.set(null);
    }, 5200);
  }
}
