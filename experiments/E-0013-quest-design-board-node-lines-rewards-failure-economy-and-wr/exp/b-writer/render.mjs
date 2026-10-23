// prints raw/out-<model>.json as the player would read it (D-0123 layout), per arm. node render.mjs [model] [seed]
import fs from 'node:fs';
const ICON = { Athletics: '🏊', Survival: '🏕', Perception: '👁', Thievery: '🔓', Streetwise: '🗣', Persuasion: '🤝', Intimidation: '😠', Lore: '📜', Smithing: '🔨', Engineering: '🔧', Cooking: '🍲' };
const FAMI = { Undead: '💀', Beasts: '🐺', Bandits: '🗡', Cult: '🕯', Constructs: '⚙' };
const out = JSON.parse(fs.readFileSync(`raw/out-${process.argv[2] || 'gpt-6-luna'}.json`)), only = +process.argv[3] || 0;
const tag = (n, w) => n.type === 'check' ? `${ICON[w.skill || n.skill] || '🎲'} ${(w.skill || n.skill || '?').toUpperCase()}${n.hiddenUntilReached ? ' (hidden)' : ''}` : `${n.type === 'fight' ? '⚔' : '🏰'} ${n.type} · ${[].concat(w.foes || n.foes || '?').join(', ')}`;
for (const o of out) {
  if (only && o.seed !== only) continue;
  const c = JSON.parse(o.card), q = o.quest;
  console.log(`\n######## seed ${o.seed} · ${q.family} · ${q.place} · keywords: ${q.keywords.join(', ')} · squad ${o.squad.join(', ')}`);
  console.log(`${c.emoji} QUEST  ${c.title}   Lv ${q.level} ${'★'.repeat(q.stars)} · ${'👤'.repeat(q.mercs)} · ${FAMI[q.family]} ${q.family}\n  ${c.hook}\n  [IMG: ${c.image}]`);
  for (const arm of Object.keys(o.runs)) {
    let w; try { w = JSON.parse(o.runs[arm].text); } catch { console.log(`  [${arm}] BAD JSON`); continue; }
    console.log(`  --- arm ${arm}\n  🚶 ${w.start}`);
    for (const n of o.runs[arm].route) { const x = (w.nodes || []).find(y => y.node === n.node) || {}; console.log(`  ${x.emoji || '?'} ${x.line}   ‹${tag(n, x)}${n.keyword ? ' · kw ' + n.keyword : ''}›`); if (n.type === 'check') console.log(`       ✔ ${x.pass}   (${n.ifPass})\n       ✘ ${x.fail}   (${n.ifFail})`); }
    console.log(`  🏁 ${w.win}  /  ${w.lose}`);
  }
}
