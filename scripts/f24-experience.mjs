import assert from 'node:assert/strict';

export function f24Experience(html) {
  const block = /<p class="xp-tags">[^]*?(?=<figure class="xp-fig">)/;
  assert.match(html, block);
  return html.replace(block, () => `<p class="xp-tags">Software Engineer · Berlin · Since 2022</p>
        <p class="xp-context">F24 is a European leader in crisis management and emergency notification, serving more than 5,500 customers worldwide.</p>
        <p class="xp-impact">I led frontend development for F24’s first AI product and shipped message assistance in 13 languages.</p>
        <p class="xp-detail">I built the original alerting interface in Svelte and continued the work in React. I cut the API requests needed to load alert recipients from four to one, a 75% reduction.</p>
        <div class="xp-act">
          <a class="btn-cs cs-open" data-case="0" data-cur="Open" href="/case/f24/">Read the F24 case study <i aria-hidden="true">→</i></a>
        </div>
      </div>
      `).replace('<figcaption>F24 hackathon.</figcaption>', '<figcaption>F24 hackathon · Crisis management and emergency notification</figcaption>');
}
