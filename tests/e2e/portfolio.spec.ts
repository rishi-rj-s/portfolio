import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const SCREENSHOT_DIR = process.env['SCREENSHOT_DIR'] || '';

async function maybeShot(page: Page, projectName: string, name: string) {
  if (!SCREENSHOT_DIR) return;
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  await page.waitForTimeout(650);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `${projectName}-${name}.png`),
    fullPage: false,
  });
}

async function scrollToSection(page: Page, selector: string) {
  await page.locator(selector).evaluate((el) => {
    const top = Math.max(0, window.scrollY + el.getBoundingClientRect().top);
    window.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
  });
  await page.waitForTimeout(450);
}

async function assertFitsDesktopViewport(page: Page, selector: string, isDesktop: boolean) {
  const metrics = await page.locator(selector).evaluate((el) => {
    const slot = el.querySelector<HTMLElement>('[data-stage-slot]');
    const heading = el.querySelector<HTMLElement>('h1, h2');
    const slotRect = slot?.getBoundingClientRect();
    const headingRect = heading?.getBoundingClientRect();
    const nonOverlapping =
      slotRect && headingRect
        ? slotRect.bottom <= headingRect.top + 6 || headingRect.bottom <= slotRect.top + 6
        : false;
    return {
      height: el.getBoundingClientRect().height,
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      vh: window.innerHeight,
      slotW: slotRect?.width ?? 0,
      slotH: slotRect?.height ?? 0,
      nonOverlapping,
    };
  });
  if (isDesktop) {
    expect(metrics.height).toBeLessThanOrEqual(metrics.vh + 2);
    expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.clientHeight + 2);
  } else {
    expect(metrics.slotW).toBeGreaterThanOrEqual(260);
    expect(metrics.slotH).toBeGreaterThanOrEqual(190);
    expect(metrics.nonOverlapping).toBe(true);
  }
}

test.describe('Sequential 3D Portfolio E2E', () => {
  test('renders 3D stage, supports 2 themes, sequential chapters, interactive controls, case studies & contact', async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const loc = msg.location()?.url || '';
        if (!loc.includes('tagtics.online') && !loc.includes('hcaptcha')) {
          errors.push(`${msg.text()} (${loc})`);
        }
      }
    });

    await page.route('https://cdn.tagtics.online/**', (route) => route.abort());

    await page.goto('/');

    // 1. Hero & Obsidian Default Theme
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'obsidian');
    await expect(page.getByRole('heading', { name: /Rishiraj\s+Sajeev/i })).toBeVisible();

    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('.stage-canvas-shell')).toHaveClass(/opacity-100/, { timeout: 15_000 });

    const box = await canvas.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(350);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(600);

    const overflowX = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowX).toBe(false);

    // Ensure custom Clash Display font applies to both headings and body copy
    const fontCheck = await page.evaluate(async () => {
      await document.fonts.ready;
      const bodyFont = getComputedStyle(document.body).fontFamily;
      const h1Font = getComputedStyle(document.querySelector('h1')!).fontFamily;
      const pFont = getComputedStyle(document.querySelector('p')!).fontFamily;
      const loadedClash = Array.from(document.fonts)
        .filter((f) => f.family.includes('Clash Display') && f.status === 'loaded')
        .map((f) => String(f.weight));
      return { bodyFont, h1Font, pFont, loadedClash };
    });
    expect(fontCheck.bodyFont).toContain('Clash Display');
    expect(fontCheck.h1Font).toContain('Clash Display');
    expect(fontCheck.pFont).toContain('Clash Display');
    expect(fontCheck.loadedClash.length).toBeGreaterThanOrEqual(2);

    const isDesktop = testInfo.project.name === 'desktop';
    await assertFitsDesktopViewport(page, '#hero', isDesktop);
    await maybeShot(page, testInfo.project.name, '01-hero-obsidian');

    // 2. Toggle to Daylight (Comfy & Playful Light Theme)
    await page.getByRole('button', { name: /Switch to Daylight light theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'daylight');
    await maybeShot(page, testInfo.project.name, '02-hero-daylight');

    await page.getByRole('button', { name: /Switch to Obsidian dark theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'obsidian');

    // 2b. Verify deliberate slow-wheel scrolling advances smoothly without snapping or stalling
    if (isDesktop) {
      await page.mouse.move(720, 450);
      await page.mouse.wheel(0, 140);
      await page.waitForTimeout(350);
      const yStep1 = await page.evaluate(() => window.scrollY);
      expect(yStep1).toBeGreaterThan(40);
      expect(yStep1).toBeLessThan(400);

      await page.mouse.wheel(0, 160);
      await page.waitForTimeout(400);
      const yStep2 = await page.evaluate(() => window.scrollY);
      expect(yStep2).toBeGreaterThan(yStep1);
      expect(yStep2).toBeLessThan(700);
      await maybeShot(page, testInfo.project.name, '02b-hero-transition');
    }

    // 3. Scroll sequentially through chapters (top-aligned per viewport, zero bleed)
    await scrollToSection(page, '#why-me');
    await assertFitsDesktopViewport(page, '#why-me', isDesktop);
    await expect(page.getByRole('heading', { name: /Quiet setup, real ownership/i })).toBeVisible();
    await page.getByText('Zero-bloat focus').hover();
    await maybeShot(page, testInfo.project.name, '03-why-me');

    await scrollToSection(page, '#experience');
    await assertFitsDesktopViewport(page, '#experience', isDesktop);
    await expect(page.getByRole('heading', { name: /Experience & Education/i })).toBeVisible();
    await expect(page.getByText('Japanese Language Certificate')).toBeVisible();
    await maybeShot(page, testInfo.project.name, '04-experience');

    await scrollToSection(page, '#skills');
    await assertFitsDesktopViewport(page, '#skills', isDesktop);
    const skillsHeading = page.getByRole('heading', { name: /Technical Skills/i });
    await expect(skillsHeading).toBeVisible();
    const skillsHeadingY0 = (await skillsHeading.boundingBox())!.y;
    await page.getByRole('tab', { name: /Realtime \(shipped\)/i }).click();
    await expect(page.getByText('Redis Pub/Sub')).toBeVisible();
    expect(Math.abs((await skillsHeading.boundingBox())!.y - skillsHeadingY0)).toBeLessThanOrEqual(1);
    await page.getByRole('tab', { name: /Database & Security/i }).click();
    await expect(page.getByText('RLS multi-tenant isolation designed for Tagtics.')).toBeVisible();
    expect(Math.abs((await skillsHeading.boundingBox())!.y - skillsHeadingY0)).toBeLessThanOrEqual(1);
    await page.getByRole('tab', { name: /Frontend Engineering/i }).click();
    await expect(page.getByText('Angular v20')).toBeVisible();
    expect(Math.abs((await skillsHeading.boundingBox())!.y - skillsHeadingY0)).toBeLessThanOrEqual(1);
    await maybeShot(page, testInfo.project.name, '05-skills');

    await scrollToSection(page, '#projects');
    await assertFitsDesktopViewport(page, '#projects', isDesktop);
    const projectsHeading = page.getByRole('heading', { name: /Featured\s+Projects/i });
    await expect(projectsHeading).toBeVisible();
    const projectsHeadingY0 = (await projectsHeading.boundingBox())!.y;
    await page.getByRole('tab', { name: /KanjiQuest N4 & N5/i }).click();
    await expect(page.getByText(/Project 05 active/i)).toBeVisible();
    expect(Math.abs((await projectsHeading.boundingBox())!.y - projectsHeadingY0)).toBeLessThanOrEqual(1);
    await expect(page.locator('a[href="https://github.com/rishi-rj-s/learnJapanese3d"]')).toBeVisible();
    await page.waitForTimeout(550);
    await maybeShot(page, testInfo.project.name, '07b-projects-kanjiquest');

    await page.getByRole('tab', { name: /Tagtics/i }).click();
    await expect(page.getByText(/Project 02 active/i)).toBeVisible();
    expect(Math.abs((await projectsHeading.boundingBox())!.y - projectsHeadingY0)).toBeLessThanOrEqual(1);
    await page.waitForTimeout(550);
    await maybeShot(page, testInfo.project.name, '06-projects-obsidian');

    await page.getByRole('button', { name: /Switch to Daylight light theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'daylight');
    await maybeShot(page, testInfo.project.name, '07-projects-daylight');
    await page.getByRole('button', { name: /Switch to Obsidian dark theme/i }).click();

    // 4. Resume Dossier Dropdown in unified architectural header
    await page.getByRole('button', { name: 'Resume options' }).click();
    await expect(page.getByText('Rirekisho (履歴書)')).toBeVisible();
    await page.getByRole('button', { name: 'Close resume menu' }).click();

    // 5. Chapter 05: Contact Form (Localhost submission + Signal Beacon pulse)
    await scrollToSection(page, '#contact');
    await assertFitsDesktopViewport(page, '#contact', isDesktop);
    await expect(page.getByRole('heading', { name: /GET IN TOUCH/i })).toBeVisible();
    await page.locator('#contact-name').fill('Akira Test');
    await page.locator('#contact-email').fill('akira@example.com');
    await page.locator('#contact-message').fill('Testing the sequential 3D signal transmitter.');
    await maybeShot(page, testInfo.project.name, '08-contact');
    await page.locator('#submit-button').click();
    await expect(page.getByText('MESSAGE RECEIVED')).toBeVisible({ timeout: 10_000 });

    // 6. Mobile dynamic browser toolbar height change simulation
    if (testInfo.project.name === 'mobile') {
      await page.setViewportSize({ width: 412, height: 999 });
      await page.waitForTimeout(200);
      await page.setViewportSize({ width: 412, height: 915 });
      await page.waitForTimeout(200);

      const postResizeOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(postResizeOverflow).toBe(false);
    }

    // 7. Navigate to Case Study route and back
    await scrollToSection(page, '#projects');
    await page.getByRole('tab', { name: /Tagtics/i }).click();
    await page.getByRole('link', { name: /Read Case Study/i }).click();
    await expect(page).toHaveURL(/\/work\/tagtics/);
    await expect(page.getByRole('heading', { name: 'Tagtics' })).toBeVisible();
    await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' as ScrollBehavior }));
    await maybeShot(page, testInfo.project.name, '09-case-study-scrolled');
    await page.getByRole('link', { name: /Back to projects/i }).first().click();
    await expect(page).toHaveURL(/\/$/);
    await page.waitForTimeout(900);
    await expect(page.getByRole('heading', { name: /Featured\s*Projects/i })).toBeInViewport();

    // 8. Navigate to Case Study, scroll to footer, and click "Get in touch" -> must reach Contact and keep clean '/' URL
    await page.getByRole('link', { name: /Read Case Study/i }).click();
    await expect(page).toHaveURL(/\/work\/tagtics/);
    const getInTouch = page.getByRole('link', { name: /Get in touch/i });
    await getInTouch.scrollIntoViewIfNeeded();
    await getInTouch.click();
    await expect(page).toHaveURL(/\/$/);
    await page.waitForTimeout(900);
    await expect(page.getByRole('heading', { name: /GET IN TOUCH/i })).toBeInViewport();

    // 9. Direct fragment deep-link clears '#contact' from URL after scrolling to Contact
    await page.goto('/#contact', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/$/);
    await page.waitForTimeout(900);
    await expect(page.getByRole('heading', { name: /GET IN TOUCH/i })).toBeInViewport();

    expect(errors).toEqual([]);
  });
});
