import { test, expect } from '@playwright/test';

for (const width of [390, 1440]) {
  test(`one coordinated hero entrance at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => {
      const starts: string[] = [];
      document.addEventListener('animationstart', event => {
        if (event.animationName.startsWith('hero-')) {
          starts.push((event.target as HTMLElement).id || (event.target as HTMLElement).className);
          document.documentElement.dataset.starts = starts.join(',');
        }
      });
    });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const starts = () => page.evaluate(() => document.documentElement.dataset.starts?.split(',').sort());
    const expected = ['headline', 'hero-experience', 'hero-role', 'photoImg'];
    await expect.poll(starts).toEqual(expected);
    await expect(page.locator('#photoImg')).toHaveCSS('opacity', '1');
    await page.locator('.cap-cs[href="/case/needle/"]').click();
    await page.locator('#csBack').click();
    await expect(page.locator('#cs')).toBeHidden();
    expect(await starts()).toEqual(expected);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('#photoImg')).toHaveCSS('opacity', '1');
    await expect(page.locator('#headline')).toHaveCSS('transform', 'none');
    expect(await starts()).toBeUndefined();
  });
}
