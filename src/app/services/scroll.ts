import { Injectable, NgZone, OnDestroy, PLATFORM_ID, afterNextRender, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import type Lenis from 'lenis';
import { clamp01 } from '../core/portfolio-stage.config';

export interface ScrollStatePayload {
  progress: number;
  velocity: number;
  direction: 'down' | 'up' | 'idle';
}

type ScrollListener = (payload: ScrollStatePayload) => void;

@Injectable({
  providedIn: 'root',
})
export class ScrollService implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly ngZone = inject(NgZone);
  private readonly router = inject(Router);

  private lenis: Lenis | null = null;
  private unsubRouter: { unsubscribe: () => void } | null = null;

  private rafId = 0;
  private initStarted = false;
  private destroyed = false;
  private readyPromise: Promise<void> | null = null;
  private resolveReady: (() => void) | null = null;
  private listeners = new Set<ScrollListener>();
  private nativeScrollHandler: (() => void) | null = null;
  private lastScrollY = 0;
  private lastScrollTs = 0;

  readonly scrollDirection = signal<'down' | 'up' | 'idle'>('idle');

  constructor() {
    if (this.isBrowser) {
      this.readyPromise = new Promise<void>((resolve) => {
        this.resolveReady = resolve;
      });
      afterNextRender(() => {
        void this.init();
      });
    }
  }

  whenReady(): Promise<void> {
    return this.readyPromise ?? Promise.resolve();
  }

  private async init(): Promise<void> {
    if (!this.isBrowser || this.initStarted || this.destroyed) return;
    this.initStarted = true;

    try {
      const isTouchOrMobile =
        window.matchMedia?.('(pointer: coarse)')?.matches ||
        window.innerWidth < 768 ||
        ('ontouchstart' in window && window.innerWidth < 1024);

      if (isTouchOrMobile) {
        // Native hardware scrolling on mobile — respects browser chrome collapse/expand naturally
        this.lastScrollY = window.scrollY;
        this.lastScrollTs = performance.now();

        this.nativeScrollHandler = () => {
          const now = performance.now();
          const curY = window.scrollY;
          const dt = Math.max(16, now - this.lastScrollTs);
          const dy = curY - this.lastScrollY;
          const velocity = Math.max(-4, Math.min(4, (dy / dt) * 1.2));
          const dir: 'down' | 'up' | 'idle' = dy > 2 ? 'down' : dy < -2 ? 'up' : 'idle';

          this.lastScrollY = curY;
          this.lastScrollTs = now;

          const maxScroll =
            document.documentElement.scrollHeight - document.documentElement.clientHeight;
          const progress = maxScroll > 0 ? clamp01(curY / maxScroll) : 0;

          if (dir !== 'idle' && dir !== this.scrollDirection()) {
            this.ngZone.run(() => this.scrollDirection.set(dir));
          }

          this.emit({ progress, velocity, direction: dir });
        };

        this.ngZone.runOutsideAngular(() => {
          window.addEventListener('scroll', this.nativeScrollHandler!, { passive: true });
        });
        return;
      }

      const { default: Lenis } = await import('lenis');
      if (this.destroyed) return;

      this.ngZone.runOutsideAngular(() => {
        const lenis = new Lenis({
          duration: 0.65,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          orientation: 'vertical',
          gestureOrientation: 'vertical',
          smoothWheel: true,
          wheelMultiplier: 1.0,
          touchMultiplier: 0,
          infinite: false,
          autoRaf: false,
        });
        this.lenis = lenis;

        this.unsubRouter = this.router.events.subscribe((ev) => {
          if (!(ev instanceof NavigationEnd) || this.destroyed) return;
          requestAnimationFrame(() => {
            if (!this.destroyed) {
              this.lenis?.resize();
            }
          });
        });

        lenis.on('scroll', (instance: { progress: number; velocity: number }) => {
          const progress = clamp01(instance.progress);
          const vel = instance.velocity ?? 0;
          const dir: 'down' | 'up' | 'idle' = vel > 0.05 ? 'down' : vel < -0.05 ? 'up' : 'idle';
          if (dir !== 'idle' && dir !== this.scrollDirection()) {
            this.ngZone.run(() => this.scrollDirection.set(dir));
          }
          this.emit({ progress, velocity: vel, direction: dir });
        });

        const raf = (time: number) => {
          if (this.destroyed) return;
          lenis.raf(time);
          this.rafId = requestAnimationFrame(raf);
        };
        this.rafId = requestAnimationFrame(raf);
      });
    } catch (error) {
      console.error('Failed to initialize ScrollService:', error);
    } finally {
      this.resolveReady?.();
      this.resolveReady = null;
    }
  }

  private emit(payload: ScrollStatePayload): void {
    for (const listener of this.listeners) {
      listener(payload);
    }
  }

  /** Subscribe outside Angular zone for 60fps Three.js & telemetry updates */
  onScroll(listener: ScrollListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  scrollTo(target: string | HTMLElement | number, options?: Record<string, unknown>): void {
    if (!this.isBrowser) return;

    const runLenisScroll = () => {
      if (!this.lenis) return;
      this.lenis.resize();
      const resolved =
        typeof target === 'string'
          ? (document.querySelector<HTMLElement>(target) ?? target)
          : target;
      this.lenis.scrollTo(resolved, { offset: 0, force: true, ...options });
    };

    if (this.lenis) {
      runLenisScroll();
      return;
    }

    const doNative = () => {
      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'smooth' });
        return;
      }
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      if (el instanceof HTMLElement) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    void this.whenReady().then(() => {
      if (this.lenis) {
        runLenisScroll();
      } else {
        doNative();
      }
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.unsubRouter?.unsubscribe();
    if (this.isBrowser && this.nativeScrollHandler) {
      window.removeEventListener('scroll', this.nativeScrollHandler);
    }
    this.lenis?.destroy?.();
    this.listeners.clear();
  }
}
