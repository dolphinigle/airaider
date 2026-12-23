// The two weeks the concept picture is drawn from: one full week of each company, as a picture and its facts. Usage: node frame.cjs <out dir>
const { chromium } = require('/home/irvan/airaider/1/v5/node_modules/playwright'), path = require('path'), fs = require('fs');
(async () => { const b = await chromium.launch({ executablePath: '/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell' }), p = await b.newPage({ viewport: { width: 1600, height: 1010 } });
  await p.goto('file://' + __dirname + '/index.html'); await p.waitForTimeout(400); await p.addStyleTag({ content: '*{animation:none!important}' });
  for (const k of ['merc', 'thrall']) {
    const f = await p.evaluate(k => { document.querySelector(`[data-kind=${k}]`).click(); MOCK.open(...(k === 'merc' ? [42, 11] : [15, 43]));
      MOCK.draw(true); const r = MOCK.G.s.report, st = document.getElementById('stage'), U = id => MOCK.G.unit(id);
      const who = [...new Set([...r.ups, ...r.stuck, ...r.soon].map(x => x.u))].map(i => { const u = U(i); return [i, u.n, u.race, u.sex || u.gender, u.skill, u.lvl, u.star, u.thrall ? 'thrall' : ''].join(' '); });
      return { week: r.week, text: st.innerText.replace(/\s*\n\s*/g, ' | '), alts: [...st.querySelectorAll('img[alt]')].map(e => e.alt).join(','), who, r: { gold: r.gold, prestige: r.prestige, mood: r.mood, control: r.control, captives: r.captives, trouble: r.trouble, stuck: r.stuck, ups: r.ups, soon: r.soon } }; }, k);
    await p.locator('#stage').screenshot({ path: path.join(process.argv[2], `frame-${k}.png`) }); fs.writeFileSync(path.join(process.argv[2], `frame-${k}.json`), JSON.stringify(f, null, 1));
    console.log(k, f.week, '\n', f.text, '\n', f.alts, '\n', f.who.join('; '), '\n', JSON.stringify(f.r).slice(0, 2600)); }
  await b.close(); })();
