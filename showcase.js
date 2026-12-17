// Keep both phones on the same scene, including when a visitor selects a pair.
const gallery = document.querySelector('.showcase');
const controls = gallery.querySelector('.screen-controls');
const playback = controls.querySelector('.playback');
const dots = [...controls.querySelectorAll('.dot')];
const phones = [...gallery.querySelectorAll('.phone')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reduced.matches;
let current = 0;
let timer;
let onscreen = true;

function schedule() {
  clearTimeout(timer);
  if (!playing || document.hidden || !onscreen) return;
  timer = setTimeout(() => {
    const next = dots.findIndex((dot, i) => i > current && !dot.disabled);
    show(next < 0 ? dots.findIndex(dot => !dot.disabled) : next);
  }, 5000);
}

function show(index) {
  current = index;
  dots.forEach((dot, i) => {
    if (i === index) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
    for (const phone of phones) {
      const image = phone.children[i];
      if (i === index) image.removeAttribute('aria-hidden');
      else image.setAttribute('aria-hidden', 'true');
    }
  });
  schedule();
}

function setPlaying(value) {
  playing = value;
  playback.classList.toggle('paused', !playing);
  playback.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
  schedule();
}

// Leave the first pair and product link usable if the additional images fail.
async function start() {
  await Promise.all(dots.map(async (dot, index) => {
    try {
      await Promise.all(phones.map(phone => phone.children[index].decode()));
    } catch {
      dot.disabled = true;
      dot.hidden = true;
    }
    dot.addEventListener('click', () => {
      setPlaying(false);
      show(index);
    });
  }));
  const first = dots.findIndex(dot => !dot.disabled);
  if (first < 0) return;
  show(first);
  if (dots.filter(dot => !dot.disabled).length < 2) {
    setPlaying(false);
    return;
  }
  controls.hidden = false;
  playback.addEventListener('click', () => setPlaying(!playing));
  gallery.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) setPlaying(false);
  });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => setPlaying(false));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      schedule();
    }).observe(gallery);
  }
  setPlaying(playing);
}
start();
