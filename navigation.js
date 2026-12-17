// Keep links visible when scripting is unavailable.
const toggle = document.querySelector('.menu-toggle');
const links = document.getElementById('navigation');
const contact = document.querySelector('header .btn');
const mission = links.querySelector('.mission');
const mobile = window.matchMedia('(max-width: 980px)');

function setExpanded(expanded) {
  if (!expanded) mission.open = false;
  toggle.setAttribute('aria-expanded', String(expanded));
  links.hidden = mobile.matches && !expanded;
}

function resetMenu() {
  // Match keyboard order to the visible order at each breakpoint.
  if (mobile.matches) toggle.before(contact);
  else links.after(contact);
  toggle.hidden = !mobile.matches;
  setExpanded(false);
}

toggle.addEventListener('click', () => setExpanded(links.hidden));
mobile.addEventListener('change', resetMenu);

// Close after navigation, outside interaction, or keyboard dismissal.
function dismiss(event) {
  if (!mission.contains(event.target)) mission.open = false;
  if (!toggle.contains(event.target) && !links.contains(event.target)) setExpanded(false);
}
document.addEventListener('click', dismiss);
document.addEventListener('focusin', dismiss);
links.addEventListener('click', event => {
  if (event.target.closest('a')) setExpanded(false);
});
document.addEventListener('keydown', event => {
  // Dismiss the innermost menu first and restore keyboard focus.
  if (event.key !== 'Escape') return;
  if (mission.open) {
    mission.open = false;
    mission.querySelector('summary').focus();
  } else if (mobile.matches && !links.hidden) {
    setExpanded(false);
    toggle.focus();
  }
});
resetMenu();
