import assert from 'node:assert/strict';

// One diagram for the portfolio and the case. Each line stands for a request.
const graphic = `<span class="f24-flow" role="img" aria-label="F24 emergency notification. Loading alert recipients took four API requests before my change and one after.">
  <span class="f24-mast"><strong>F24</strong><span>Crisis management<br>Emergency notification</span></span>
  <span class="f24-task">Loading alert recipients</span>
  <svg aria-hidden="true" viewBox="0 0 480 136" fill="none">
    <g stroke="currentColor" stroke-width="2.5">
      <path d="M8 11H110C220 11 205 68 315 68H466"/>
      <path d="M8 49H110C220 49 205 68 315 68"/>
      <path d="M8 87H110C220 87 205 68 315 68"/>
      <path d="M8 125H110C220 125 205 68 315 68"/>
    </g>
    <g fill="currentColor"><circle cx="8" cy="11" r="6"/><circle cx="8" cy="49" r="6"/><circle cx="8" cy="87" r="6"/><circle cx="8" cy="125" r="6"/></g>
    <path d="M315 68H472M454 50L472 68 454 86" stroke="#ff815e" stroke-width="5"/>
  </svg>
  <span class="f24-counts"><span>4 requests</span><span>1 request</span></span>
</span>`;

export function f24Experience(html) {
  const block = /<p class="xp-tags">[^]*?<\/figure>/;
  assert.match(html, block);
  return html.replace(block, () => `<p class="xp-tags">Software Engineer · Berlin · Since 2022</p>
        <p class="xp-context">F24 is a European leader in crisis management and emergency notification, serving more than 5,500 customers worldwide.</p>
        <p class="xp-impact">I led frontend development for F24’s first AI product and shipped message assistance in 13 languages.</p>
        <p class="xp-detail">I built the original alerting interface in Svelte and continued the work in React. If an operator edits an alert while it’s saving, my code keeps a late response from overwriting the new message.</p>
        <div class="xp-act">
          <a class="btn-cs cs-open" data-case="0" data-cur="Open" href="/case/f24/">Read the F24 case study <i aria-hidden="true">→</i></a>
        </div>
      </div>
      <figure class="xp-fig">
        <a class="xp-ph cs-open" id="xpPh" data-case="0" data-cur="Case study" aria-label="Open the F24 case study" href="/case/f24/">${graphic}</a>
        <figcaption>I cut API requests by 75% when loading alert recipients.</figcaption>
      </figure>`);
}
