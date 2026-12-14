import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

// Run in the head before first paint. The case dialog and homepage share a
// document, so opening and closing a case must never re-arm the entrance.
const entry = `(() => {
  if (location.pathname !== '/' || (location.hash && location.hash !== '#top') ||
      performance.getEntriesByType('navigation')[0]?.type === 'back_forward' ||
      document.referrer.startsWith(location.origin + '/case/') ||
      !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  const root = document.documentElement;
  root.classList.add('hero-enter');
  // The preload scanner owns the request. Start the fade on the image's
  // own load event, including a cache hit, without waiting for other media.
  function onLoad(event) {
    if (event.target.id !== 'photoImg') return;
    document.removeEventListener('load', onLoad, true);
    root.classList.add('portrait-ready');
  }
  document.addEventListener('load', onLoad, true);
  addEventListener('pagehide', () => root.classList.remove('hero-enter'), { once: true });
})();`;

const styles = `
@media (prefers-reduced-motion: no-preference) {
  /* Keep the portrait visible from first paint, even if a cached image
     arrives before the first compositor frame. */
  @keyframes hero-portrait { from { opacity: .12 } to { opacity: 1 } }
  @keyframes hero-fade { from { opacity: 0 } to { opacity: 1 } }
  @keyframes hero-rise {
    from { opacity: 0; transform: translateY(4px) }
    to { opacity: 1; transform: translateY(0) }
  }
  .hero-enter:not(.portrait-ready) #photoImg { opacity: .12 }
  .hero-enter.portrait-ready #photoImg {
    animation: hero-portrait 420ms cubic-bezier(.22, .61, .36, 1) backwards;
  }
  .hero-enter #headline {
    animation: hero-rise 320ms cubic-bezier(.2, .75, .3, 1) backwards;
  }
  .hero-enter .hero-role, .hero-enter .hero-experience {
    animation: hero-fade 320ms cubic-bezier(.2, .75, .3, 1) 45ms backwards;
  }
  .hero-enter .hero-experience { animation-delay: 90ms }
}
`;

export function installOpticalEntrance(html) {
  const role = /<p class="sub">([^<]+)<span class="hero-experience">/;
  const policy = 'script-src &#x27;self&#x27;';
  assert.match(html, role);
  assert.ok(html.includes(policy) && html.includes('</head>'));
  const hash = createHash('sha256').update(entry).digest('base64');
  return html
    .replace(role, '<p class="sub"><span class="hero-role">$1</span><span class="hero-experience">')
    .replace(policy, policy + ' &#x27;sha256-' + hash + '&#x27;')
    .replace('</head>', '<style>' + styles + '</style><script>' + entry + '</script></head>');
}
