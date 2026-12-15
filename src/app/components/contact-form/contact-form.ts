import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgHcaptchaModule } from 'ng-hcaptcha';
import { ContactMail } from '../../services/contact';
import { StageBridgeService } from '../../services/stage-bridge';
import { environment } from '../../../environments/environment';
import { profile } from '../../data/profile';

@Component({
  selector: 'app-contact-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, NgHcaptchaModule],
  template: `
    <section
      id="contact"
      class="chapter-section relative w-full pt-20 pb-8 lg:pt-24 lg:pb-8 px-5 sm:px-8 md:px-12 xl:px-16 flex items-center"
    >
      <div class="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <!-- Left 6 cols completely open for Station 5: Rural Train Crossing Signal -->
        <div data-stage-slot="contact" class="hidden lg:block lg:col-span-6 self-stretch pointer-events-none"></div>

        <!-- Right 6 cols flush right: Editorial Architectural Form -->
        <div class="lg:col-span-6 bg-[var(--color-background)]/55 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none p-5 lg:p-0 rounded-md lg:rounded-none">
          @if (!isSubmitted()) {
            <div class="space-y-4">
              <div class="space-y-2">
                <span class="text-xs font-mono uppercase tracking-[0.2em] text-[var(--color-primary)] font-semibold">
                  05 · Direct Channel
                </span>
                <h2 class="font-display text-3xl sm:text-4xl xl:text-5xl font-bold tracking-tight text-[var(--color-text)] leading-[0.95]">
                  LET'S TALK
                </h2>
                <p class="text-sm sm:text-base text-[var(--color-text-secondary)] max-w-2xl leading-relaxed">
                  {{ profile.currentTitle }} — {{ profile.availability }} {{ profile.replySla }}
                </p>
                <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono uppercase tracking-wider text-[var(--color-text-muted)]">
                  @for (chip of profile.suitedFor; track chip) {
                    <span>· {{ chip }}</span>
                  }
                </div>
                <div class="flex flex-wrap items-center gap-4 pt-0.5">
                  <a
                    href="mailto:rishirajsajeev@gmail.com"
                    class="text-sm sm:text-base font-mono font-semibold text-[var(--color-primary)] hover:underline underline-offset-4"
                  >
                    rishirajsajeev&#64;gmail.com
                  </a>
                  <button
                    type="button"
                    (click)="copyEmail()"
                    class="px-3 py-1 rounded-md border border-[var(--color-border)] text-xs font-mono uppercase tracking-wider text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:border-[var(--color-primary)] transition-colors cursor-pointer"
                  >
                    {{ emailCopied() ? 'Copied ✓' : 'Copy email' }}
                  </button>
                </div>
              </div>

              <form [formGroup]="contactForm" (ngSubmit)="onSubmit()" autocomplete="on" class="space-y-4 border-t border-[var(--color-border)] pt-4">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label for="contact-name" class="block text-xs font-mono uppercase tracking-wider text-[var(--color-text-muted)] mb-1.5">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      formControlName="name"
                      name="name"
                      autocomplete="name"
                      placeholder="Your name"
                      class="w-full px-0 py-2 border-b border-[var(--color-border)] bg-transparent text-sm sm:text-base text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/60 focus:border-[var(--color-primary)] outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label for="contact-email" class="block text-xs font-mono uppercase tracking-wider text-[var(--color-text-muted)] mb-1.5">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      formControlName="email"
                      name="email"
                      autocomplete="email"
                      placeholder="you@company.com"
                      class="w-full px-0 py-2 border-b border-[var(--color-border)] bg-transparent text-sm sm:text-base text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/60 focus:border-[var(--color-primary)] outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label for="contact-message" class="block text-xs font-mono uppercase tracking-wider text-[var(--color-text-muted)] mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    formControlName="message"
                    name="message"
                    rows="2"
                    placeholder="Tell me about the role, architecture, or project..."
                    (input)="autoResize($event)"
                    class="w-full px-0 py-2 border-b border-[var(--color-border)] bg-transparent text-sm sm:text-base text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/60 focus:border-[var(--color-primary)] outline-none transition-colors resize-none"
                  ></textarea>
                </div>

                @if (showCaptcha()) {
                  <div class="flex justify-start">
                    <ng-hcaptcha
                      id="h-captcha"
                      name="h-captcha"
                      [siteKey]="siteKey"
                      (verify)="onCaptchaResolved($event)"
                    ></ng-hcaptcha>
                  </div>
                }

                <div class="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    id="submit-button"
                    [disabled]="contactForm.invalid || isSubmitting() || !canSubmit()"
                    style="background-color: var(--color-cta); color: var(--color-cta-ink);"
                    class="px-7 py-3.5 rounded-md text-xs font-bold tracking-[0.18em] uppercase hover:opacity-90 transition-opacity disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {{ isSubmitting() ? 'Transmitting...' : 'Send Transmission →' }}
                  </button>
                  @if (errorMessage()) {
                    <p class="text-rose-400 text-xs font-mono">{{ errorMessage() }}</p>
                  }
                </div>
              </form>
            </div>
          } @else {
            <div class="py-12 space-y-4 border-t border-[var(--color-border)]">
              <div
                style="background-color: var(--color-cta); color: var(--color-cta-ink);"
                class="inline-flex h-11 w-11 items-center justify-center rounded-md font-black text-base"
              >
                ✓
              </div>
              <h3 class="text-3xl font-bold text-[var(--color-text)]">TRANSMISSION RECEIVED</h3>
              <p class="text-base text-[var(--color-text-muted)]">
                Signal array pulsed — I'll get back to you within 48 hours.
              </p>
              <button
                type="button"
                (click)="resetForm()"
                class="px-6 py-2.5 rounded-md border border-[var(--color-border)] text-xs font-bold uppercase tracking-widest text-[var(--color-text)] hover:border-[var(--color-primary)] cursor-pointer"
              >
                Send another
              </button>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class ContactForm {
  readonly profile = profile;
  private readonly fb = inject(FormBuilder);
  private readonly contactService = inject(ContactMail);
  private readonly bridge = inject(StageBridgeService);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly isLocalhost =
    this.isBrowser &&
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  readonly contactForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    message: ['', Validators.required],
  });

  readonly isSubmitting = signal(false);
  readonly isSubmitted = signal(false);
  readonly errorMessage = signal('');
  readonly captchaToken = signal('');
  readonly emailCopied = signal(false);
  readonly siteKey = environment.hcaptchaSiteKey;

  readonly showCaptcha = computed(() => this.isBrowser && !this.isLocalhost);
  readonly canSubmit = computed(() => !!this.captchaToken() || this.isLocalhost);

  autoResize(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }

  onCaptchaResolved(token: string): void {
    this.captchaToken.set(token);
  }

  async copyEmail(): Promise<void> {
    if (!this.isBrowser) return;
    try {
      await navigator.clipboard?.writeText('rishirajsajeev@gmail.com');
      this.emailCopied.set(true);
      this.bridge.triggerContactPulse();
      setTimeout(() => this.emailCopied.set(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  }

  onSubmit(): void {
    if (this.contactForm.valid && this.canSubmit()) {
      this.isSubmitting.set(true);
      this.errorMessage.set('');
      this.bridge.triggerContactPulse();

      const payload = {
        ...this.contactForm.value,
        subject: `Portfolio Contact from ${this.contactForm.value.name}`,
      };
      const token = this.captchaToken() || 'localhost-dev-bypass';

      this.contactService.sendForm(payload, token).subscribe({
        next: (response) => {
          this.isSubmitting.set(false);
          if (response.success) {
            this.isSubmitted.set(true);
            this.bridge.triggerContactPulse();
            this.contactForm.reset();
            this.captchaToken.set('');
          } else {
            this.errorMessage.set(response.message || 'Failed to send message.');
          }
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.errorMessage.set(err?.message || 'Error occurred. Please try again.');
        },
      });
    }
  }

  resetForm(): void {
    this.isSubmitted.set(false);
    this.errorMessage.set('');
    this.contactForm.reset();
  }
}
