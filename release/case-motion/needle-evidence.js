const evidenceAssets = '/case-motion/needle-evidence/';
let bundle;
let attempts = 0;

function loadEvidence() {
  if (!bundle) {
    const stylesheet = document.createElement('link');
    const retry = attempts ? '?attempt=' + attempts : '';
    attempts += 1;
    stylesheet.rel = 'stylesheet';
    stylesheet.href = evidenceAssets + 'evidence.css' + retry;
    const stylesReady = new Promise((resolve, reject) => {
      stylesheet.onload = resolve;
      stylesheet.onerror = reject;
    });
    document.head.append(stylesheet);
    // A failed module request is cached in the document's module map.
    bundle = Promise.all([import(evidenceAssets + 'evidence.js' + retry), stylesReady])
      .then(([entry]) => entry)
      .catch(error => {
        stylesheet.remove();
        bundle = undefined;
        throw error;
      });
  }
  return bundle;
}

export function observeNeedleEvidence(dialog, content) {
  let active;
  const jump = id => {
    const chapter = document.getElementById(id);
    if (!chapter || !content.contains(chapter)) return;
    chapter.tabIndex = -1;
    chapter.focus({preventScroll:true});
    chapter.scrollIntoView({block:'start', behavior:'instant'});
  };
  content.addEventListener('click', event => {
    const link = event.target.closest('.cs-needle-chapters a, [data-needle-study] a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.replaceState(history.state, '', link.hash);
    jump(link.hash.slice(1));
  });

  function sync() {
    const host = dialog.open && content.querySelector('[data-needle-evidence]');
    if (active?.host === host) return;
    active?.dispose?.();
    active = undefined;
    if (!host) return;

    const request = {host};
    active = request;
    const mount = async () => {
      host.setAttribute('aria-busy', 'true');
      try {
        const {mountEvidence} = await loadEvidence();
        if (active !== request) return;
        host.replaceChildren();
        request.dispose = mountEvidence(host);
        host.removeAttribute('aria-busy');
        if (location.hash) requestAnimationFrame(() => {
          if (active === request) jump(location.hash.slice(1));
        });
      } catch {
        if (active !== request) return;
        host.removeAttribute('aria-busy');
        const status = document.createElement('p');
        status.setAttribute('role', 'status');
        status.textContent = 'The engineering demos could not load.';
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.textContent = 'Retry demos';
        retry.addEventListener('click', mount, {once:true});
        host.replaceChildren(status, retry);
      }
    };
    void mount();
  }
  const observer = new MutationObserver(sync);
  observer.observe(content, {childList:true});
  observer.observe(dialog, {attributes:true, attributeFilter:['open']});
  sync();
}
