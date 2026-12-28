// the painted versions over the mock: [data-p] shows raw/pics/<id> (i/pt-<id>.webp), [data-n] goes back to the mock
(() => { const im = document.getElementById('pt'), B = [...document.querySelectorAll('nav button')]; let was = '';
  const show = id => { was = id; im.hidden = !id; if (id) im.src = `i/pt-${id}.webp`; for (const b of B) if (b.dataset.p || id) b.setAttribute('aria-pressed', b.dataset.p === id && !!id); };
  document.querySelector('nav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTimeout(() => show(b.dataset.p || '')); }); show(B.filter(b => b.dataset.p).at(-1).dataset.p); })();
