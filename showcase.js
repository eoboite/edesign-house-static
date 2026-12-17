// Enhance the CSS slideshow with manual controls. Start without waiting for all images.
(() => {
  const gallery = document.querySelector('.showcase');
  const controls = gallery.querySelector('.screen-controls');
  const dots = [...controls.querySelectorAll('.dot')];
  const phones = [...gallery.querySelectorAll('.phone')];
  const labels = dots.map(dot => dot.getAttribute('aria-label'));
  let current = 0;
  let paused = false;
  let timer;

  function schedule(delay = 5000) {
    clearTimeout(timer);
    if (!paused) timer = setTimeout(advance, delay);
  }

  function advance() {
    // Skip slow or unavailable pairs, retrying on the next pass.
    for (let step = 1; step < dots.length; step++) {
      const next = (current + step) % dots.length;
      if (phones.every(phone => phone.children[next].naturalWidth > 0)) {
        show(next);
        return;
      }
    }
    schedule(1000);
  }

  function show(index) {
    const previous = current;
    current = index;
    dots.forEach((dot, i) => {
      const active = i === current;
      const action = paused ? 'Resume rotation' : 'Pause rotation';
      dot.setAttribute('aria-label', active ? labels[i] + '. ' + action : labels[i]);
      if (active) {
        dot.setAttribute('aria-current', 'true');
        dot.title = action;
      } else {
        dot.removeAttribute('aria-current');
        dot.removeAttribute('title');
      }
      if (previous === current) return;
      for (const phone of phones) {
        const image = phone.children[i];
        image.classList.toggle('previous', i === previous);
        image.classList.toggle('arriving', active);
        if (active) image.removeAttribute('aria-hidden');
        else image.setAttribute('aria-hidden', 'true');
      }
    });
    schedule();
  }

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      paused = index === current ? !paused : true;
      show(index);
    });
  });

  // Allow keyboard users to inspect the gallery without changing the active pair.
  gallery.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) clearTimeout(timer);
  });
  gallery.addEventListener('focusout', event => {
    if (!gallery.contains(event.relatedTarget)) schedule();
  });
  show(0);
  schedule(2000);
  controls.hidden = false;
  gallery.classList.add('interactive');
})();
