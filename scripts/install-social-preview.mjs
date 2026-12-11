import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const origin = 'https://miguelalmeida.is-a.dev';
const image = origin + '/images/portfolio-social-hero-v2.jpg';
const title = 'Miguel Almeida — Frontend & Product Engineer';
const description = 'Explore Morrow, Second Voice, Leu and Needle: four interactive projects by Miguel Almeida, a frontend and product engineer based in Berlin.';

const socialTags = [
  '<link rel="canonical" href="' + origin + '/">',
  '<meta property="og:type" content="website">',
  '<meta property="og:site_name" content="Miguel Almeida">',
  '<meta property="og:title" content="' + title + '">',
  '<meta property="og:description" content="' + description + '">',
  '<meta property="og:url" content="' + origin + '/">',
  '<meta property="og:image" content="' + image + '">',
  '<meta property="og:image:secure_url" content="' + image + '">',
  '<meta property="og:image:type" content="image/jpeg">',
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="630">',
  '<meta property="og:image:alt" content="Miguel Almeida — Frontend and Product Engineer portfolio">',
  '<meta name="twitter:card" content="summary_large_image">',
  '<meta name="twitter:title" content="' + title + '">',
  '<meta name="twitter:description" content="' + description + '">',
  '<meta name="twitter:image" content="' + image + '">'
].join('\n');

export function injectSocialMetadata(html) {
  assert.ok(html.includes('<head>') && html.includes('</head>'), 'Homepage must have a head element');
  assert.ok(!html.includes('property="og:image"'), 'Expected the standalone homepage without duplicate OG tags');
  // The optical homepage contains hundreds of KB of inline CSS in <head>.
  // Crawlers may stop reading before the closing tag, so place social metadata
  // immediately after the existing charset declaration instead.
  const charset = '<meta charset="UTF-8">';
  assert.ok(html.includes(charset), 'Homepage must declare UTF-8');
  const withMetadata = html.replace(charset, charset + '\n' + socialTags);
  assert.ok(withMetadata.indexOf('property="og:image"') < 4096, 'OG tags must appear in the first 4 KB');
  return withMetadata;
}

const MEDIA_EXT = { 'font/ttf':'ttf', 'image/png':'png', 'image/jpeg':'jpg', 'image/webp':'webp', 'audio/x-wav':'wav', 'video/mp4':'mp4' };

async function externalizeEmbeddedAssets(output, html) {
  const files = new Map();
  let count = 0;
  const compact = html.replace(
    /data:(font\/ttf|image\/png|image\/jpeg|image\/webp|audio\/x-wav|video\/mp4);base64,([A-Za-z0-9+/]+={0,2})/g,
    (_source, mime, encoded) => {
      const bytes = Buffer.from(encoded, 'base64');
      const name = createHash('sha256').update(bytes).digest('hex') + '.' + MEDIA_EXT[mime];
      files.set(name, bytes);
      count += 1;
      return '/images/embedded/' + name;
    }
  );
  assert.ok(count >= 20, 'Expected optical portfolio embedded assets');
  assert.ok(Buffer.byteLength(compact, 'utf8') < 1024 * 1024, 'Homepage too large for link previews');
  const dir = join(output, 'images', 'embedded');
  await mkdir(dir, { recursive: true });
  await Promise.all([...files].map(([name, data]) => writeFile(join(dir, name), data)));
  console.log('Externalized ' + count + ' inline assets; homepage now ' + Buffer.byteLength(compact, 'utf8') + ' bytes');
  return compact;
}


export function prioritizeHeroPortrait(html, path, width, height) {
  if (!/^\/images\/embedded\/hero-[a-f0-9]{64}\.webp$/.test(path)) throw new Error('Expected content-addressed WebP portrait');
  if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) throw new Error('Invalid portrait dimensions');
  const tag = /<img id="photoImg" src="[^"]+"[^>]*>/g;
  const matches = [...html.matchAll(tag)];
  if (matches.length !== 1) throw new Error('Expected exactly one optical hero image');
  if (/\b(?:loading|fetchpriority|width|height)\s*=/.test(matches[0][0])) throw new Error('Portrait markup already has priority or dimensions');
  const charset = '<meta charset="UTF-8">';
  if (html.split(charset).length !== 2) throw new Error('Expected exactly one UTF-8 declaration');
  const preload = `<link rel="preload" as="image" href="${path}" type="image/webp" fetchpriority="high">`;
  return html.replace(charset, charset + '\n' + preload).replace(matches[0][0], matches[0][0].replace(/src="[^"]+"/, `src="${path}" loading="eager" fetchpriority="high" width="${width}" height="${height}"`));
}

export async function optimizeHeroPortrait(output, html) {
  const match = html.match(/<img id="photoImg" src="(\/images\/embedded\/[a-f0-9]{64}\.png)"/);
  assert.ok(match, 'Expected original content-addressed optical portrait');
  const original = await readFile(join(output, match[1].slice(1)));
  const metadata = await sharp(original).metadata();
  const { width, height } = metadata;
  assert.ok(width && height, 'Expected valid portrait dimensions');
  // Keep the entire approved composite at its original resolution. The CSS
  // crop and the interactive lens both depend on that exact image geometry.
  const optimized = await sharp(original)
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toBuffer();
  assert.ok(optimized.length < original.length / 2, 'Hero WebP must reduce the original transfer by at least 50%');
  const outputMetadata = await sharp(optimized).metadata();
  assert.equal(outputMetadata.width, width);
  assert.equal(outputMetadata.height, height);
  const name = 'hero-' + createHash('sha256').update(optimized).digest('hex') + '.webp';
  const path = '/images/embedded/' + name;
  await writeFile(join(output, path.slice(1)), optimized);
  console.log('Optical hero portrait: ' + original.length + ' → ' + optimized.length + ' bytes (' + width + '×' + height + ')');
  return { html: prioritizeHeroPortrait(html, path, width, height), path };
}

export async function installSocialPreview(output) {
  // Build from the *current portfolio hero photograph*, not an unrelated
  // historical portrait. The approved optical index includes this exact image.
  // Its media assets have already been externalized into content-hashed files.
  const homePath = join(output, 'index.html');
  const lightweight = await externalizeEmbeddedAssets(output, await readFile(homePath, 'utf8'));
  const heroSource = lightweight.match(/id="photoImg" src="([^"]+)"/);
  assert.ok(heroSource && heroSource[1].startsWith('/images/embedded/') && heroSource[1].endsWith('.png'),
    'Current optical hero portrait must be present');
  const source = join(output, heroSource[1].slice(1));
  const sourceMetadata = await sharp(source).metadata();
  assert.ok(sourceMetadata.width >= 785 && sourceMetadata.height >= 875,
    'Expected the current magnifying-glass hero composition');
  // Preserve the exact approved magnifying-glass photograph, including
  // its real face and original lens refraction. Do not use generative imagery.
  // The right side of the embedded screenshot contains stale UI; crop it out.
  const photo = await sharp(source)
    .extract({ left: 0, top: 0, width: 785, height: 875 })
    .resize(552, 630, { fit: 'cover', position: 'left' })
    .jpeg({ quality: 95, mozjpeg: true })
    .toBuffer();

  // Simplified layout for actual LinkedIn-feed thumbnail dimensions. Use
  // the same background, typography hierarchy and red accent as the site.
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">',
    '<rect x="552" y="0" width="648" height="630" fill="#ece9e4"/>',
    '<text x="620" y="83" fill="#171717" font-family="Arial,sans-serif" font-size="29" font-weight="600">Miguel Almeida</text>',
    '<g fill="#151515" font-family="Arial,sans-serif" font-size="60" font-weight="500" letter-spacing="-2">',
    '<text x="620" y="190">I build the interfaces</text>',
    '<text x="620" y="266">teams rely on when</text>',
    '<text x="620" y="342">seconds matter.</text>',
    '</g>',
    '<text x="620" y="435" fill="#4a4743" font-family="Arial,sans-serif" font-size="26">Frontend &amp; Product Engineer · Berlin</text>',
    '<text x="620" y="478" fill="#4a4743" font-family="Arial,sans-serif" font-size="22">6+ years of experience</text>',
    '<path d="M 620 530 H 1160" stroke="#c9c4bc" stroke-width="1"/>',
    '<path d="M 620 548 H 653" stroke="#c93a26" stroke-width="4"/>',
    '<text x="620" y="590" fill="#252525" font-family="Arial,sans-serif" font-size="21" font-weight="500">Morrow · Second Voice · Leu · Needle</text>',
    '</svg>'
  ].join('');
  const preview = await sharp({
    create: { width: 1200, height: 630, channels: 3, background: '#ece9e4' }
  })
    .composite([{ input: photo, left: 0, top: 0 }, { input: Buffer.from(svg), left: 0, top: 0 }])
    .jpeg({ quality: 94, mozjpeg: true })
    .toBuffer();
  const dimensions = await sharp(preview).metadata();
  assert.equal(dimensions.width, 1200);
  assert.equal(dimensions.height, 630);
  assert.ok(preview.length < 5_000_000, 'Preview must be under LinkedIn 5MB limit');
  await mkdir(join(output, 'images'), { recursive: true });
  await writeFile(join(output, 'images', 'portfolio-social-hero-v2.jpg'), preview);

  const hero = await optimizeHeroPortrait(output, lightweight);
  await writeFile(homePath, injectSocialMetadata(hero.html));
  // The filename is derived from the encoded bytes, so it is safe to cache
  // across releases. HTML still revalidates and points at the current file.
  await writeFile(join(output, '_headers'), (await readFile(join(output, '_headers'), 'utf8'))
    + '\n' + hero.path + '\n  Cache-Control: public, max-age=31536000, immutable\n');
  console.log('LinkedIn-compatible Open Graph preview installed.');
}
