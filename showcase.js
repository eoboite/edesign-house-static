// Keep both phones on the same scene, including when a visitor selects a pair.
const gallery = document.querySelector('.showcase');
const controls = gallery.querySelector('.screen-controls');
const dots = [...controls.querySelectorAll('.dot')];
const phones = [...gallery.querySelectorAll('.phone')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = false;
let keyboardFocus = false;
let current = -1;
let timer;
let onscreen = true;

function schedule() {
  clearTimeout(timer);
  // The current dot doubles as a pause/resume control without an extra button.
  dots.forEach((dot, index) => {
    if (index === current && !reduced.matches) {
      dot.title = paused ? 'Resume rotation' : 'Pause rotation';
      dot.setAttribute('aria-label', dot.dataset.label + '. ' + dot.title);
    } else {
      dot.removeAttribute('title');
      dot.setAttribute('aria-label', dot.dataset.label);
    }
  });
  if (paused || keyboardFocus || reduced.matches || document.hidden || !onscreen) return;
  timer = setTimeout(() => {
    const next = dots.findIndex((dot, i) => i > current && !dot.disabled);
    show(next < 0 ? dots.findIndex(dot => !dot.disabled) : next);
  }, 5000);
}

function show(index) {
  const previous = current;
  current = index;
  dots.forEach((dot, i) => {
    if (i === index) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
    for (const phone of phones) {
      const image = phone.children[i];
      if (previous !== index) {
        image.classList.toggle('previous', i === previous);
        image.classList.toggle('arriving', previous >= 0 && i === index);
      }
      if (i === index) image.removeAttribute('aria-hidden');
      else image.setAttribute('aria-hidden', 'true');
    }
  });
  schedule();
}

// Leave the first pair and product link usable if the additional images fail.
async function start() {
  await Promise.all(dots.map(async (dot, index) => {
    dot.dataset.label = dot.getAttribute('aria-label');
    try {
      await Promise.all(phones.map(phone => phone.children[index].decode()));
    } catch {
      dot.disabled = true;
      dot.hidden = true;
    }
    dot.addEventListener('click', () => {
      paused = !reduced.matches && (index !== current || !paused);
      keyboardFocus = false;
      show(index);
    });
  }));
  const first = dots.findIndex(dot => !dot.disabled);
  if (first < 0) return;
  show(first);
  if (dots.filter(dot => !dot.disabled).length < 2) {
    clearTimeout(timer);
    return;
  }
  controls.hidden = false;
  gallery.addEventListener('focusin', event => {
    keyboardFocus = event.target.matches(':focus-visible');
    schedule();
  });
  gallery.addEventListener('focusout', () => {
    keyboardFocus = false;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', schedule);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      schedule();
    }).observe(gallery);
  }
}
start();
