import { engineeringNotes } from './engineering-notes.mjs';
import assert from 'node:assert/strict';
import works from './needle-artworks.json' with { type: 'json' };

const gallery = '/projects/needle/gallery';
const caption = ([, title, artist, date]) => `${title} · ${artist}, ${date}`;
const [first] = works;

function thumbnail(work, index) {
  const [id] = work;
  return `<button type="button" aria-pressed="${index === 0}" aria-label="Show ${caption(work)}">
    <img src="${gallery}/${id}.webp" alt="" loading="lazy" decoding="async">
  </button>`;
}

const needle = caseIndex => `<div class="needle-intro cap">
  <b role="heading" aria-level="3">Needle</b><small>Art discovery</small>
  <p>I designed and built a search engine for 10,000 works from The Met. Start with what you remember, even if you’ve forgotten the title.</p>
</div>
<a class="needle-feature cs-open" data-case="${caseIndex}" href="/case/needle/" aria-label="Open the Needle case study">
  <span class="frame"><img src="${gallery}/${first[0]}.webp" alt="" loading="lazy" decoding="async"></span>
  <span class="needle-caption"><span aria-live="polite" aria-atomic="true">${caption(first)}</span>
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="M3 12h18m-7-7 7 7-7 7"/></svg>
  </span>
</a>
<div class="needle-browser">
  <p id="needle-count">${works.length} works from The Met</p>
  <div class="needle-strip" role="group" aria-labelledby="needle-count">
    ${works.map(thumbnail).join('\n    ')}
  </div>
</div>`;

const about = `<section id="about" aria-label="About Miguel">
  <div class="aviation">
    <img src="/images/aviation-wing.webp" width="531" height="396" alt="An aircraft wing above the clouds" loading="lazy" decoding="async">
    <div>
      <h2>I’m Miguel, a Portuguese engineer in Berlin. Before software, I worked in aviation.</h2>
      <p>I still think about what people need to see when something goes wrong. At F24, that question became part of my job.</p>
    </div>
  </div>
</section>`;

export function applyPortfolioSections(html) {
  // Retain the original card, responsive controls and both project actions.
  const content = /(<article class="card" id="p-needle"[^>]*>[^]*?<div class="project-panel-inner">)[^]*?(<div class="project-actions">[^]*?<\/div>)<\/div><\/div><\/div><\/article>/;
  const bio = /<section id="about">[^]*?<\/section>/;
  assert.match(html, content);
  assert.match(html, bio);
  return html
    .replace(content, (_, start, actions) => {
      const match = actions.match(/data-case="(\d+)" href="\/case\/needle\/"/);
      assert.ok(match, 'Expected Needle case action');
      return start + needle(match[1]) + actions + '</div></div></article>';
    })
    .replace(bio, engineeringNotes + about)
    .replace('</head>', `<link rel="stylesheet" href="/projects/f24/experience.css?v=2"><link rel="stylesheet" href="/projects/needle/portfolio-sections.css?v=5"><script defer src="${gallery}/select.js?v=2"></script></head>`);
}
