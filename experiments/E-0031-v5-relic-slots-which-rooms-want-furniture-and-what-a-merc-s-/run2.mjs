// Round 2: the engine deals 3 Styles (the race's own + 2 random) and 4 other qualities; the AI picks 1 + 2.
// node run2.mjs [seed=1] → samples/wants2.txt
import fs from 'node:fs';
const env = fs.readFileSync('/home/irvan/airaider/.env', 'utf8');
const key = env.match(/^OPENAI_API_KEY=(.*)$/m)[1].trim();
const prompt = fs.readFileSync('prompt2.md', 'utf8');
const cards = fs.readFileSync('cards.txt', 'utf8').split(/\n(?=#)/).map(s => s.trim());
let seed = +(process.argv[2] || 1);
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const shuffle = a => a.map(v => [rnd(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const STYLES = ['Elven', 'Tribal', 'Arabesque', 'Ancient', 'Martial', 'Rustic', 'Medieval', 'Japanese', 'Tropical', 'Classical', 'Gothic'];
const RACE = { elf: 'Elven', wolfkin: 'Tribal', catfolk: 'Arabesque', dragonkin: 'Ancient', orc: 'Martial', northern: 'Rustic', western: 'Medieval', eastern: 'Japanese', southern: 'Tropical' };
const OTHER = ['Fiery', 'Icy', 'Thunder', 'Holy', 'Dark', 'Ornate', 'Craftsmanship', 'Enchanted', 'Sturdy'];
const out = [];
for (const card of cards) {
  const head = card.split('\n')[0];
  const own = Object.entries(RACE).find(([k]) => head.includes(k))[1];
  const styles = shuffle([own, ...shuffle(STYLES.filter(s => s !== own)).slice(0, 2)]);
  const quals = shuffle(OTHER).slice(0, 4);
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: 'gpt-6-luna', messages: [{ role: 'user', content: prompt.replace('{STYLES}', styles.join(', ')).replace('{QUALS}', quals.join(', ')).replace('{CARD}', card) }] }),
  });
  const j = await r.json();
  const line = j.choices?.[0]?.message?.content?.trim() ?? JSON.stringify(j.error);
  out.push(`${head}\n   dealt: ${styles.join(', ')} | ${quals.join(', ')}\n   → ${line}`);
}
fs.writeFileSync(`samples/wants2-seed${process.argv[2] || 1}.txt`, out.join('\n') + '\n');
console.log(out.join('\n'));
