import { test, expect } from '@playwright/test';

const preview = '/';

test('optical portfolio retains its approved project content and source policy', async ({ page }) => {
  await page.setViewportSize({width: 1440, height: 900});
  const response = await page.goto(preview, { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/Miguel Almeida/);
  await expect(page.locator('#work .card')).toHaveCount(4);
  await expect(page.locator('#experience')).toHaveCount(1);
  await expect(page.locator('#about')).toHaveCount(1);
  await expect(page.locator('.ola-voice')).toHaveAttribute('aria-label', /Olá/i);
  for (const asset of ['/optical-mobile-restoration.css', '/optical-ola.js']) {
    const response = await page.request.get(asset);
    expect(response.status(), asset).toBe(200);
  }
  const meta = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
  expect(meta).toContain("default-src 'none'");
  for (const id of ['morrow', 'second-voice', 'leu', 'needle']) {
    await expect(page.locator('#toggle-' + id)).toHaveCount(1);
  }
});

test('mobile restores the full portrait and visible project previews under the header', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto(preview,{waitUntil:'domcontentloaded'});
  await expect(page.locator('body')).not.toHaveClass(/mobile-index/);
  await expect(page.locator('#hero .dialwrap')).toBeHidden(); // No project-scale selector on phones
  const stage=await page.locator('#stage').boundingBox();
  expect(stage).not.toBeNull();
  expect(stage!.width).toBeGreaterThanOrEqual(375);
  expect(stage!.height).toBeGreaterThanOrEqual(400);
  // Photo asset includes the old desktop layout on its right. Its mobile crop
  // must cover only the left half and stop above the embedded Leu preview.
  const portrait = await page.locator('#photoImg').boundingBox();
  expect(portrait).not.toBeNull();
  expect(portrait!.x).toBeCloseTo(stage!.x, 0);
  expect(portrait!.y).toBeCloseTo(stage!.y, 0);
  expect(portrait!.width / stage!.width).toBeGreaterThan(1.86);
  expect(portrait!.width / stage!.width).toBeLessThan(1.88);
  expect(portrait!.height).toBeGreaterThan(stage!.height);
  expect(await page.locator('#photoImg').evaluate((img) => getComputedStyle(img).objectFit)).toBe('fill');
  const hero=await page.locator('#hero').boundingBox();
  const work=await page.locator('#work').boundingBox();
  const xp = await page.locator('#experience').boundingBox();
  expect(xp!.y).toBeCloseTo(hero!.y + hero!.height, 0);
  expect(work!.y).toBeCloseTo(xp!.y + xp!.height, 0);
  await expect(page.locator('#work .card')).toHaveCount(4);
  await expect(page.locator('#work .project-toggle')).toHaveCount(4);
  for (const toggle of await page.locator('#work .project-toggle').all()) await expect(toggle).toBeHidden();
  for(const id of ['morrow','second-voice','leu','needle']){
    await expect(page.locator('#panel-'+id+' .frame')).toBeVisible();
    await expect(page.locator('#panel-'+id)).not.toHaveAttribute('aria-hidden','true');
    expect(await page.locator('#panel-'+id).evaluate((node: HTMLElement) => node.inert)).toBe(false);
  }
  const sizes=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,content:document.documentElement.scrollWidth}));
  expect(sizes.content).toBeLessThanOrEqual(sizes.viewport+1);
});
test('375px project film plays muted, inline and loops on arrival',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.goto(preview,{waitUntil:'domcontentloaded'});
  const video=page.locator('#p-morrow .media-screen video');
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute('muted','');
  await expect(video).toHaveAttribute('loop','');
  await expect(video).toHaveAttribute('playsinline','');
  await expect.poll(()=>video.evaluate((node:HTMLVideoElement)=>!node.paused&&node.readyState>=2),{timeout:12000}).toBe(true);
});

test('footer keyboard, mobile navigation and project case studies remain available', async ({ page }) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto(preview, { waitUntil: 'domcontentloaded' });
  await page.locator('#burger').click();
  await expect(page.locator('#burger')).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#burger').click();
  await expect(page.locator('#burger')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#panel-leu .cap-cs')).toBeVisible();
  await page.locator('#panel-leu .cap-cs').click();
  await expect(page.locator('#csTitle')).toBeVisible();
  await page.locator('#csBack').click();
  // The native dialog animates its close for 560ms. Focus must not escape it early.
  await expect(page.locator('#cs')).toBeHidden({timeout:4000});
  await expect(page.locator('#work')).toBeVisible();
  const mail = page.locator('#frMail');
  await mail.scrollIntoViewIfNeeded();
  await mail.focus();
  await expect(mail).toBeFocused();
});

test('the Olá speaker uses a single accented word and keeps native audio accessible',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(preview,{waitUntil:'domcontentloaded'});
  const voice=page.locator('.ola-voice');
  await voice.scrollIntoViewIfNeeded();
  await expect(voice).toHaveAttribute('aria-label',/Olá/i);
  await expect(voice.locator('.ola-word')).toHaveText('olá');
  await expect(voice.locator('.ola-glyph')).toHaveCount(0);
  await expect(voice.locator('.ola-a')).toHaveCount(0);
  await expect(voice.locator('.ola-speaker')).toBeVisible();
  await voice.click();
  await expect(voice).toHaveClass(/ola-active/);
  await expect(page.locator('#olaVoiceStatus')).toContainText(/Miguel says olá|recording could not play/i);
});

test('cold portrait request is prioritized, compact and cacheable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  try {
    const page = await context.newPage();
    const response = await page.goto(new URL('/', baseURL).href, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);
    const html = await response!.text();
    const portrait = page.locator('#photoImg');
    const src = await portrait.getAttribute('src');
    expect(src).toMatch(/^\/images\/embedded\/hero-[a-f0-9]{64}\.webp$/);
    expect(html.indexOf('href="' + src + '"')).toBeLessThan(html.indexOf('<style>'));
    await expect(page.locator('link[rel="preload"][as="image"][href="' + src + '"]')).toHaveAttribute('fetchpriority', 'high');
    await expect(portrait).toHaveAttribute('loading', 'eager');
    await expect(portrait).toHaveAttribute('fetchpriority', 'high');
    await expect.poll(() => portrait.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth === 1486)).toBe(true);
    const asset = await page.request.get(new URL(src!, baseURL).href);
    expect(asset.status()).toBe(200);
    expect(asset.headers()['content-type']).toContain('image/webp');
    expect(asset.headers()['cache-control']).toContain('immutable');
    expect((await asset.body()).length).toBeLessThan(976416);
  } finally {
    await context.close();
  }
});

test('Needle art selection and the aviation introduction work on a phone', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto(preview,{waitUntil:'domcontentloaded'});
  const needle = page.locator('#p-needle');
  const works = needle.getByRole('button', {name:/^Show /});
  await expect(works).toHaveCount(15);
  const featured = needle.locator('.needle-feature');
  await expect(featured).toContainText('Flora · Rembrandt, ca. 1654');
  await expect(featured.locator('img')).toHaveAttribute('src', /437398\.webp$/);
  await expect(featured).toHaveAttribute('href', '/case/needle/');
  await works.nth(1).click();
  await expect(featured.locator('img')).toHaveAttribute('src', /11325\.webp$/);
  await expect(featured).toHaveAttribute('href', '/case/needle/');
  await expect(works.nth(1)).toHaveAttribute('aria-pressed','true');
  await works.nth(1).press('End');
  await expect(featured.locator('img')).toHaveAttribute('src', /437471\.webp$/);
  await expect(featured).toHaveAttribute('href', '/case/needle/');
  await expect(works.last()).toBeFocused();
  await expect(needle.locator('.cap-cs')).toHaveAttribute('href','/case/needle/');
  await expect(needle.locator('.open-project')).toHaveAttribute('href','https://needle.miguelalmeida.xyz/');
  await featured.locator('img').click();
  await expect(page.locator('#csTitle')).toHaveText('Needle');
  await expect(page.locator('#csClose')).toHaveCSS('outline-style','none');
  await page.locator('#csClose').click();
  await expect(page.locator('#cs')).toBeHidden();
  const about = page.locator('#about');
  await expect(about).toContainText('Before software, I worked in aviation.');
  await about.scrollIntoViewIfNeeded();
  await expect.poll(() => about.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

for (const width of [390, 1440]) {
  test('F24 impact and consistent project type at ' + width, async ({page}) => {
    await page.setViewportSize({width, height: 844});
    await page.goto(preview);
    const photo = page.locator('#xpPh img');
    await expect(photo).toHaveAttribute('alt', /F24.*hackathon/);
    await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator('#experience')).toContainText('75%');
    await expect(page.locator('#experience')).toContainText('13 languages');
    for (const tag of ['b', 'p']) {
      const styles = await page.locator('#work .cap > ' + tag).evaluateAll(nodes =>
        nodes.map(node => {
          const s = getComputedStyle(node);
          return [s.fontFamily, s.fontSize, s.fontWeight, s.lineHeight, s.letterSpacing];
        }));
      expect(styles).toHaveLength(4);
      for (const style of styles) expect(style).toEqual(styles[0]);
    }
    await page.locator('#xpPh').click();
    await expect(page.locator('#csTitle')).toHaveText('F24');
    const casePhoto = page.locator('#csVis img');
    await expect(casePhoto).toBeVisible();
    await expect(casePhoto).toHaveAttribute('src', (await photo.getAttribute('src'))!);
    expect(await page.locator('#csVis').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
}

