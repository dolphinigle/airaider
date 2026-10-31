// Feeds each merc card to the game AI model and asks for its bedroom furniture wants.
// node run.mjs [n=1]  → samples/wants.txt (n runs per card)
import fs from 'node:fs';
const env = fs.readFileSync('/home/irvan/airaider/.env', 'utf8');
const key = env.match(/^OPENAI_API_KEY=(.*)$/m)[1].trim();
const prompt = fs.readFileSync('prompt.md', 'utf8');
const cards = fs.readFileSync('cards.txt', 'utf8').split(/\n(?=#)/).map(s => s.trim());
const n = +(process.argv[2] || 1);
const out = [];
for (const card of cards) {
  for (let i = 0; i < n; i++) {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: 'gpt-6-luna', messages: [{ role: 'user', content: prompt.replace('{CARD}', card) }] }),
    });
    const j = await r.json();
    const line = j.choices?.[0]?.message?.content?.trim() ?? JSON.stringify(j.error);
    out.push(`${card.split('\n')[0]}\n   → ${line}`);
  }
}
fs.writeFileSync('samples/wants.txt', out.join('\n') + '\n');
console.log(out.join('\n'));
