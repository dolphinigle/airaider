// The pictures lie over the mock; a button with data-pt shows its picture, any other button at the top goes to the mock.
(() => { const im = document.getElementById('pt'), nav = document.querySelector('nav'), ps = [...nav.querySelectorAll('[data-pt]')];
  const show = b => { im.hidden = !b; ps.forEach(x => x.setAttribute('aria-pressed', x === b)); if (b) { im.src = b.dataset.pt + '.jpg'; im.alt = b.textContent; nav.querySelectorAll('button:not([data-pt])').forEach(x => x.setAttribute('aria-pressed', false)); } };
  nav.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTimeout(() => show(ps.includes(b) ? b : null)); }); show(ps[0]); })();
