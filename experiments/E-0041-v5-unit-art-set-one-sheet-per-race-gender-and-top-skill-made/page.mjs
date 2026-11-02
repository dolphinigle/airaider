// E-0041: builds the designer's review page from units.mjs and prompt.mjs, so the page never drifts from the specs.
//   node page.mjs <head.html> <out.html>
import fs from 'node:fs';
import { UNITS, subject } from './units.mjs';
import { sheet, STYLE } from './prompt.mjs';
const [headFile, out] = process.argv.slice(2);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cap = s => s[0].toUpperCase() + s.slice(1);
const card = (id, u) => {
  const ch = f => (u.changed.includes('all') || u.changed.includes(f)) ? ' <span class="tag new">changed</span>' : '';
  const row = (label, f, v) => `<dt>${label}</dt><dd>${v}${ch(f)}</dd>`;
  const sw = u.colors.map(([n, c]) => `<span class="swatch"><i style="background:${c}"></i>${esc(n)}</span>`).join('');
  const P = u.poses;
  return `<article id="${id}">
      <figure><img src="img/${id}-${u.img || "run13"}.jpg" alt="${u.img || "run13"} sheet of the ${esc(u.name)}: splash on the left, six poses on magenta" loading="lazy"><figcaption>${({ run16: "Run 16: bara furry build", run15: "Run 15: new sample" })[u.img] || "Run 13, made from these specs"}</figcaption></figure>
      <div class="body">
        <h2>${esc(u.name)}</h2>
        <div class="chips"><span class="chip">${u.race}</span><span class="chip">${u.gender}</span><span class="chip">${esc(u.skill)}</span><span class="chip">${esc(u.build)}</span></div>
        <div><h3>Look</h3><dl>
          ${row('Build', 'body', esc(cap(u.body)))}
          ${row('Face', 'face', esc(cap(u.face)))}
          ${row('Personality', 'personality', esc(cap(u.personality)))}
          ${row('Expression', 'expression', esc(cap(u.expression)))}
          ${row('Colors', 'colors', `<span class="swatches">${sw}</span>`)}
          ${row('Clothes', 'clothes', esc(cap(u.clothes)))}
          ${row('Carries', 'gear', esc(cap(u.gear)))}
          ${row('Details', 'details', esc(cap(u.details)))}
        </dl></div>
        <div><h3>Poses</h3><dl>
          ${row('Splash', 'splash', esc(cap(P.splash)))}
          ${row('Idle', 'idle', esc(cap(P.idle)))}
          <dt>Walk</dt><dd>Mid-stride to the right, one leg forward (same for everyone)</dd>
          ${row('Attack', 'attack', esc(cap(P.attack)))}
          ${row('Hurt', 'hurt', esc(cap(P.hurt)))}
          ${row('Celebrate', 'cheer', esc(cap(P.cheer)))}
          ${row('Work', 'work', esc(cap(P.work)))}
        </dl></div>
        <details><summary>The whole prompt for this sheet</summary><pre>${esc(sheet({ who: subject(u), furry: u.furry, ...P }))}</pre></details>
      </div>
    </article>`;
};
const body = `
<div class="wrap">
  <header>
    <h1>Four hero specs</h1>
    <p>The proposed look for the four sample units, field by field: build, face, personality and expression, colors, clothes, details and every pose. No new images are made until you say so. The picture on each card is run 13, made from these specs: the inked style you picked, dynamic full-body splashes without light streaks that face right with the face visible, and poses following the key principles; the game will scale each one by a fixed height per race and gender (wolfkin man 192 cm, human man 178, elf woman 176, catkin woman 156; see the strip below). Fields marked <span class="tag new">changed</span> changed in run 12.</p>
    <figure style="margin:12px 0 0"><img src="img/heights.jpg" alt="The four full-body splashes scaled in code to their heights on one baseline" style="max-width:100%;border-radius:8px"><figcaption>Splashes scaled in code by height, on one baseline</figcaption></figure>
    <section style="margin-top:20px"><h2 style="margin:0 0 6px">Style test (run 11): the wolfkin's inked look on everyone</h2>
      <p style="margin:0 0 8px">Why the wolfkin looked different: only his prompt named two art genres ("bara" in his build, "kemono (furry)" in the first line), and the model drew him the way those communities draw (bold inking, hatched muscles, painted shading). Run 11 tries to give everyone that look. Rows, top to bottom: <b>run 10</b> (current), <b>A</b> describes that rendering in words after the style line ("bold dark outlines, dense ink hatching in the shadows of muscles, cloth and leather, textured strokes on hair and fur, painted shading layered over the cel shadows, a rugged, gritty finish"), <b>B</b> names the genre for every sheet ("drawn in the bara and kemono art tradition", saying plainly when a hero has no fur), <b>C</b> is A without "rugged, gritty finish". A gives everyone the look but turns every outfit ragged; B barely moves the human and elf; <b>C gives everyone the look and keeps the clothes whole outside the hurt pose (Claude's pick)</b>.</p>
      <figure style="margin:0"><img src="img/run11-splash-compare.jpg" alt="Splashes of the four units in rows: run 10, variant A, variant B, variant C" style="max-width:100%;border-radius:8px"><figcaption>Splashes: run 10, A, B, C (top to bottom)</figcaption></figure>
      <details style="margin-top:8px"><summary>Full sheets: C, A, B, run 10</summary>
        <img src="img/run11c-four-samples.jpg" alt="Variant C full sheets" style="max-width:100%"><p>C</p>
        <img src="img/run11a-four-samples.jpg" alt="Variant A full sheets" style="max-width:100%"><p>A</p>
        <img src="img/run11b-four-samples.jpg" alt="Variant B full sheets" style="max-width:100%"><p>B</p>
        <img src="img/run10-four-samples.jpg" alt="Run 10 full sheets" style="max-width:100%"><p>Run 10</p>
      </details></section>
  </header>
  <section class="roster" aria-label="The four units">
    ${Object.entries(UNITS).map(([id, u]) => card(id, u)).join('\n    ')}
  </section>
  <section class="notes" aria-label="What every sheet shares">
    <h2>Fixed on every sheet</h2>
    <ul>
      <li>One gpt-image-2 low call at 2048x1024: the splash fills the left third, six poses in a 3x2 grid on magenta (D-0319).</li>
      <li>The style line is D-0319's again, word for word: <em>${esc(STYLE.replace('Style: ', ''))}</em></li>
      <li><strong>New:</strong> every sprite is drawn at the same quality, detail and finish as the splash, never a simplified or downgraded version.</li>
      <li><strong>New:</strong> every hurt pose has the clothes torn and scuffed, kept tasteful and safe for work.</li>
      <li><strong>New:</strong> the work pose needn't be mid-task (a break, an inspection, a taste).</li>
      <li>Sprites face right, toward the enemies, unless the pose says otherwise. "Kemono (furry)" is in the prompt only for furry units.</li>
      <li>Walk is the same pose for everyone: mid-stride to the right, one leg forward.</li>
    </ul>
  </section>
</div>`;
fs.writeFileSync(out, fs.readFileSync(headFile, 'utf8') + body);
console.log('wrote', out);
