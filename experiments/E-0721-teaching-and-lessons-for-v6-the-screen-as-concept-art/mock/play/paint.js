// The painting lies over the mock; "Painted" shows it, any other button at the top goes to the mock.
(() => { const im = document.getElementById('pt'), p = document.querySelector('[data-pt]'), nav = document.querySelector('nav');
  const show = on => { im.hidden = !on; p.setAttribute('aria-pressed', on); if (on) nav.querySelectorAll('button:not([data-pt])').forEach(b => b.setAttribute('aria-pressed', false)); };
  nav.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTimeout(() => show(b === p)); }); show(true); })();
