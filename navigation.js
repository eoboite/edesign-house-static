// Keep links visible when scripting is unavailable.
const toggle = document.querySelector('.menu-toggle');
const links = document.getElementById('navigation');
const mobile = window.matchMedia('(max-width: 980px)');

function setExpanded(expanded) {
  toggle.setAttribute('aria-expanded', String(expanded));
  links.hidden = mobile.matches && !expanded;
}

function resetMenu() {
  toggle.hidden = !mobile.matches;
  setExpanded(false);
}

toggle.addEventListener('click', () => setExpanded(links.hidden));
mobile.addEventListener('change', resetMenu);

// Close after navigation, outside interaction, or keyboard dismissal.
function dismiss(event) {
  if (!toggle.contains(event.target) && !links.contains(event.target)) setExpanded(false);
}
document.addEventListener('click', dismiss);
document.addEventListener('focusin', dismiss);
links.addEventListener('click', () => setExpanded(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobile.matches && !links.hidden) {
    setExpanded(false);
    toggle.focus();
  }
});
resetMenu();
