(() => {
  const panel = document.querySelector('#panel-needle');
  const strip = panel?.querySelector('.needle-strip');
  if (!strip) return;

  const featured = panel.querySelector('.needle-feature');
  const image = featured.querySelector('img');
  const caption = featured.querySelector('[aria-live]');
  const choices = [...strip.querySelectorAll('button')];

  function select(button) {
    strip.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    image.src = button.querySelector('img').src;
    featured.href = new URL(button.dataset.object, featured.href).href;
    caption.textContent = button.getAttribute('aria-label').slice('Show '.length);
    button.scrollIntoView({block: 'nearest', inline: 'nearest'});
  }

  strip.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) select(button);
  });
  strip.addEventListener('keydown', event => {
    const current = choices.indexOf(event.target);
    if (current < 0 || event.metaKey || event.ctrlKey || event.altKey) return;
    const last = choices.length - 1;
    const index = {
      ArrowLeft: Math.max(0, current - 1),
      ArrowRight: Math.min(last, current + 1),
      Home: 0,
      End: last
    }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    choices[index].focus({preventScroll: true});
    select(choices[index]);
  });
})();
