import {test,expect,type Page} from '@playwright/test';

const caseLink = (page: Page, slug: string) => page.locator(`.cap-cs[href="/case/${slug}/"]`);
async function openFromProject(page: Page, slug: string) {
  const link = caseLink(page, slug);
  // WebKit can re-center a link while Playwright prepares a click. Record
  // the scroll position at pointer-down before the app handles the navigation.
  await link.evaluate(element => {
    element.addEventListener('pointerdown', () => {
      element.setAttribute('data-test-origin-y', String(window.scrollY));
    }, {once: true});
  });
  await link.click();
  const y = Number(await link.getAttribute('data-test-origin-y'));
  expect(y).toBeGreaterThan(300);
  await opened(page, slug);
  return {link, y};
}
async function opened(page: Page, slug: string) {
  await expect(page).toHaveURL(new RegExp('/case/'+slug+'/$'));
  await expect(page.locator('#cs')).toBeVisible();
  await expect(page.locator('#csBack')).toContainText('< Back to home');
}
async function home(page: Page) {
  await expect(page.locator('#cs')).toBeHidden();
  await expect(page).not.toHaveURL(/\/case\//);
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(300);
}
for (const width of [1440,390]) {
 test(`browser history and UI return preserve project position at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.goto('/');
  const {link,y}=await openFromProject(page,'needle');
  await page.goBack(); await home(page);
  expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(4);
  await page.goForward(); await opened(page,'needle');
  await page.reload(); await opened(page,'needle');
  await page.locator('#csBack').click(); await home(page);
  expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(4);
  await expect(link).toBeFocused();
  await expect.poll(()=>page.evaluate(()=>history.scrollRestoration)).toBe('auto');
 });
}
test('next-case history returns to its original project',async({page})=>{
 await page.goto('/');
 const {y}=await openFromProject(page,'morrow');
 await page.locator('#csNext').click();await opened(page,'second-voice');
 await expect(page.locator('#csTitle')).toContainText('Second Voice');
 await page.goBack();await opened(page,'morrow');
 await page.goForward();await opened(page,'second-voice');
 await page.locator('#csBack').click();await home(page);
 expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(4);
});
for(const slug of ['morrow','second-voice','leu','needle','f24']) {
 test(`direct ${slug} URL reloads and returns to relevant section`,async({page})=>{
  const response=await page.goto('/case/'+slug);expect(response?.status()).toBe(200);
  await opened(page,slug);await page.reload();await opened(page,slug);
  const metadata=page.locator('.cs-meta');
  await expect(metadata.locator('dt').filter({hasText:/^Tech stack$/})).toHaveCount(1);
  await expect(metadata.locator('dt').filter({hasText:/^Stage$/})).toHaveCount(1);
  const stackByCase:Record<string,string>={morrow:'Groq','second-voice':'Next.js',leu:'SwiftUI',needle:'Web Workers',f24:'TypeScript'};
  await expect(metadata.locator('dd').filter({hasText:stackByCase[slug]})).toHaveCount(1);
  if(slug==='morrow'){
    await expect(metadata.locator('dd').filter({hasText:/^Live application$/})).toHaveCount(1);
    await expect(metadata).not.toContainText('Prototype');
    await expect(metadata).toContainText('Survey creation and respondent previews');
  }
  if(slug==='second-voice')await expect(metadata).toContainText('Restricted live inference');
  if(slug==='leu')await expect(metadata).toContainText('Live browser reader');
  await page.locator('#csBack').click();await home(page);
  await expect(page).toHaveURL(slug==='f24'?/\/#experience$/:/\/#work$/);
  await expect(page.locator(slug==='f24'?'#experience':'#panel-'+slug)).toBeInViewport();
 });
}
test('next from a directly loaded case can still return home',async({page})=>{
 await page.goto('/case/morrow');await opened(page,'morrow');
 await page.locator('#csNext').click();await opened(page,'second-voice');
 await page.locator('#csBack').click();await home(page);
 await expect(page).toHaveURL(/\/#work$/);
});
test('Escape and contact preserve their intended destinations',async({page})=>{
 await page.goto('/#work');await caseLink(page,'morrow').click();await opened(page,'morrow');
 await page.keyboard.press('Escape');await home(page);
 await caseLink(page,'morrow').click();await opened(page,'morrow');
 await page.locator('#csContact').click();await home(page);
 await expect(page).toHaveURL(/\/#footer$/);
 await expect(page.locator('#frMail')).toBeFocused();
});

test('Needle artwork opens the complete case and restores focus on Escape', async ({page}) => {
 await page.goto('/#work');
 const artwork = page.getByRole('link', {name:'Open the Needle case study'});
 await artwork.click();
 await opened(page, 'needle');
 const demo = page.locator('#cs [data-needle-demo]');
 await expect(demo.getByRole('heading', {name:'Queen Louise', exact:true})).toBeVisible();
 await demo.getByRole('button', {name:'a blue scarab', exact:true}).click();
 const selection = demo.getByRole('button', {name:'Inspect Scarab of Sebekhotep V', exact:true});
 await selection.click();
 await expect(selection).toHaveAttribute('aria-pressed', 'true');
 await expect(selection).toHaveCSS('border-top-style', 'none');
 await expect(demo.locator('.inspector h3')).toHaveText('Scarab of Sebekhotep V');
 await expect(page.locator('#cs #product')).toBeAttached();
 await page.keyboard.press('Escape');
 await home(page);
 await expect(artwork).toBeFocused();
});

test('the canonical Needle case preserves chapter links and opens the standalone deep dive', async ({page}) => {
 await page.goto('/case/needle/?ref=portfolio#cache');
 await expect(page).toHaveURL(/\/case\/needle\/\?ref=portfolio#cache$/);
 await expect(page.locator('#cs #cache h3').first()).toBeInViewport();
 await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/case\/needle\/$/);
 await page.getByRole('link', {name:'Engineering deep dive'}).click();
 await expect(page).toHaveURL(/\/work\/needle$/);
 await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/case\/needle\/$/);
 await expect(page.locator('[data-ask-trigger]').first()).toBeEnabled();
 await expect(page.getByRole('combobox', {name:'Case study chapter', includeHidden:true})).toBeAttached();
 await page.locator('nav.next a').click();
 await expect(page).toHaveURL(/\/work\/second-voice$/);
});

test('Needle can retry loading the engineering demos', async ({page}) => {
 await page.route('**/case-motion/needle-evidence/evidence.js', route => route.abort(), {times:1});
 await page.goto('/case/needle/');
 await page.getByRole('button', {name:'Retry demos'}).click();
 await expect(page.locator('#cs [data-needle-demo]')).toBeVisible();
});
