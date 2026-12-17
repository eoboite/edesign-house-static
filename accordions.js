// Native details/summary handles keyboard activation and the no-script fallback.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function animateDisclosure(panel) {
  const summary = panel.querySelector('summary');
  let motion;
  let expanding;

  function settle() {
    if (!motion) return;
    panel.open = expanding;
    panel.classList.remove('is-closing');
    motion.cancel();
    motion = null;
  }

  summary.addEventListener('click', event => {
    if (event.defaultPrevented || reducedMotion.matches) return;
    event.preventDefault();

    // Reverse in place when a second tap arrives before the transition ends.
    if (motion) {
      expanding = !expanding;
      panel.classList.toggle('is-closing', !expanding);
      motion.reverse();
      return;
    }

    expanding = !panel.open;
    panel.classList.toggle('is-closing', !expanding);
    // Keep content rendered until the collapse finishes. Measure at the current width.
    panel.open = true;
    const full = panel.getBoundingClientRect().height;
    const closed = summary.getBoundingClientRect().height + parseFloat(getComputedStyle(panel).borderTopWidth);
    const heights = expanding ? [closed, full] : [full, closed];
    motion = panel.animate(heights.map(height => ({ height: height + 'px' })), {
      duration: 280,
      easing: 'cubic-bezier(.25,.8,.25,1)',
      fill: 'both'
    });
    motion.onfinish = settle;
  });

  reducedMotion.addEventListener('change', settle);
}

if (Element.prototype.animate && reducedMotion.addEventListener) {
  document.querySelectorAll('#capabilities details').forEach(animateDisclosure);
}
