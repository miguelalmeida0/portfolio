import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { optimizeHeroPortrait, prioritizeHeroPortrait } from '../../scripts/install-social-preview.mjs';

const path = '/images/embedded/hero-' + 'a'.repeat(64) + '.webp';
const original = '<html><head><meta charset="UTF-8"><style>.photo{display:block}</style></head><body><img id="photoImg" src="/portrait.png" alt="Approved portrait"></body></html>';

test('portrait preload precedes CSS and matches the eager image exactly', () => {
  const html = prioritizeHeroPortrait(original, path, 1486, 1059);
  assert.ok(html.indexOf('rel="preload"') < html.indexOf('<style>'));
  assert.ok(html.includes('href="' + path + '" type="image/webp" fetchpriority="high"'));
  assert.ok(html.includes('src="' + path + '" loading="eager" fetchpriority="high" width="1486" height="1059" alt="Approved portrait"'));
  assert.ok(!html.includes('/portrait.png'));
  assert.throws(() => prioritizeHeroPortrait(html, path, 1486, 1059));
  assert.throws(() => prioritizeHeroPortrait(original.replace('id="photoImg"', 'id="other"'), path, 1486, 1059));
});

test('the real optical hero becomes a smaller content-hashed WebP at the exact original dimensions', async () => {
  const chunks = await Promise.all([1, 2, 3, 4].map(i =>
    readFile('release/optical-index/' + String(i).padStart(2, '0') + '.txt', 'utf8')));
  const match = chunks.join('').match(/<img id="photoImg" src="data:image\/png;base64,([A-Za-z0-9+/=]+)"[^>]*>/);
  assert.ok(match, 'Original portrait must remain in the approved release source');
  const bytes = Buffer.from(match[1], 'base64');
  const png = '/images/embedded/' + createHash('sha256').update(bytes).digest('hex') + '.png';
  const dir = await mkdtemp(join(tmpdir(), 'portfolio-hero-'));
  try {
    await mkdir(join(dir, 'images', 'embedded'), { recursive: true });
    await writeFile(join(dir, png.slice(1)), bytes);
    const fixture = original.replace('/portrait.png', png);
    const result = await optimizeHeroPortrait(dir, fixture);
    const webp = await readFile(join(dir, result.path.slice(1)));
    const [before, after] = await Promise.all([sharp(bytes).metadata(), sharp(webp).metadata()]);
    assert.equal(after.format, 'webp');
    assert.equal(after.width, before.width);
    assert.equal(after.height, before.height);
    assert.ok(webp.length < bytes.length / 2, 'At least 50% smaller than the original PNG');
    assert.equal(result.path, '/images/embedded/hero-' + createHash('sha256').update(webp).digest('hex') + '.webp');
    assert.ok(result.html.includes('href="' + result.path + '"'));
    assert.ok(result.html.includes('src="' + result.path + '"'));
    assert.ok(!result.html.includes(png));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
