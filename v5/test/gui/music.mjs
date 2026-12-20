// Drive seed 7's medium quest through two fights in a real browser.
// npx tsx test/gui/quest-player-save.ts /tmp/music 7 medium
// node test/gui/music.mjs http://localhost:5499/ /tmp/music/quest-player.json
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const [url, save] = process.argv.slice(2);
const fixture = JSON.parse(readFileSync(save, 'utf8'));
const lib = JSON.parse(readFileSync(process.env.MUSIC_CATALOG ?? new URL('../../../v6/apps/game/music/library.json', import.meta.url)));
const quest = fixture.quest.board.find(q => q.id === fixture.quest.plan.quest);
// Keep the visual sequence while guaranteeing this audio fixture reaches a victory.
for (const node of quest.nodes) {
  if (node.kind === 'fight') for (const foe of node.line) { foe.hp = foe.maxHp = 1; foe.hit = 1; }
}
const json = JSON.stringify(fixture);
const place = quest.place.dir;
const pair = lib.quest.find(p => p.id === (lib.routes[place] ?? lib.routes[place.split('/')[0]]));
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME });
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(u => u.pathname.startsWith('/ai/'), route => route.abort());
  await page.addInitScript(save => {
    localStorage.setItem('airaider.v5.ai', 'off');
    localStorage.setItem('airaider.v5.gfx', 'low');
    localStorage.setItem('airaider.v5.save', save);
    window.music = [];
    window.Audio = class extends Audio {
      constructor(...args) { super(...args); window.music.push(this); }
    };
  }, json);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  const playing = async ids => {
    const handle = await page.waitForFunction(ids => {
      const v = window.music.find(m => !m.paused && m.currentTime > 0.3 && m.readyState >= 2 &&
        ids.some(id => m.currentSrc.includes('/' + id + '.ogg') || m.currentSrc.includes('/' + id + '-')));
      return v ? window.music.indexOf(v) + 1 : 0;
    }, ids, { timeout: 15000 });
    return (await handle.jsonValue()) - 1;
  };
  const cursor = i => page.evaluate(i => window.music[i].currentTime, i);
  const parked = i => page.waitForFunction(i => window.music[i].paused, i, { timeout: 5000 });

  await page.getByRole('button', { name: /Continue/ }).first().click();
  const spring = lib.hold.filter(t => t.seasons.includes('spring')).map(t => t.id);
  await playing(spring);
  const begin = page.locator('.k-modal-layer button:has-text("Begin the week")');
  if (await begin.count()) await begin.first().click();
  await page.locator('[data-testid="settings-btn"] button').click();
  const slider = page.getByRole('slider', { name: 'Music', exact: true });
  assert.equal(await page.locator('.snd-track').getAttribute('title'), await page.locator('.tb-track').getAttribute('title'));
  await slider.focus();
  await page.keyboard.press('Home');
  assert.equal(await slider.inputValue(), '0');
  await page.keyboard.press('End');
  await page.getByTestId('sound-mute').click();
  assert.equal(await page.getByTestId('sound-mute').getAttribute('aria-pressed'), 'true');
  await page.getByTestId('sound-mute').click();
  await page.getByText('Music credits', { exact: true }).click();
  const recordings = [...new Map([...lib.hold, ...lib.victory,
    ...lib.quest.flatMap(p => [p.exploration, p.battle])].map(t => [t.id, t])).values()];
  assert.equal(await page.locator('.snd details li').count(), recordings.length);
  assert.match(await page.locator('.snd details small').innerText(), /spring Guitar Quartet/);
  for (const credit of Object.values(lib.credits)) {
    const link = page.locator('.snd details').getByRole('link', { name: credit.label, exact: true }).first();
    assert.equal(await link.getAttribute('href'), credit.url);
  }
  const printed = await page.locator('.snd details').innerText();
  const words = value => value.replace(/\s+/g, ' ').trim();
  for (const t of [...lib.hold, ...lib.victory, ...lib.quest.flatMap(p => [p.exploration, p.battle])]) {
    if (t.credit_note) assert(words(printed).includes(words(t.credit_note)));
  }
  await page.keyboard.press('Escape');

  if (await page.getByTestId('paper').count()) await page.locator('.shead button:has-text("←")').first().click();
  if (await page.getByTestId('hold').count()) await page.locator('[data-door="board"] button').first().click();
  if (!await page.getByTestId('squad-send').count()) {
    await page.getByTestId('poster').nth(fixture.quest.board.findIndex(q => q.id === quest.id)).click();
  }
  await page.getByTestId('squad-send').click();
  await page.getByTestId('hold').waitFor();
  assert.equal(await page.evaluate(() => window.music.length), 1);
  await page.locator('button:has-text("End week")').first().click();
  await page.getByTestId('ew-confirm').click();
  await page.getByTestId('run-stage').waitFor();
  const questTrack = page.getByTestId('run-top').locator('.qp-track');
  assert.equal(quest.nodes[0].kind, 'fight');
  const battle = await playing([pair.battle.id]);
  assert(await questTrack.isVisible());
  assert.equal(await questTrack.getAttribute('title'), `${pair.battle.title} — ${pair.battle.artist}`);
  assert.equal(await page.locator('.qp.fighting').count(), 0, 'First room music must enter before attacks');
  assert(!await page.evaluate(id => window.music.some(m => m.currentSrc.includes(id)), pair.exploration.id));
  await page.getByTestId('run-speed').getByText('4×').click();
  await page.getByTestId('run-check').waitFor({ timeout: 90000 });
  // D-1103 point 1837: one track a quest: the battle recording keeps playing through the check room
  assert.equal(await playing([pair.battle.id]), battle);
  assert.equal(await questTrack.getAttribute('title'), `${pair.battle.title} — ${pair.battle.artist}`);
  const savedBattle = await cursor(battle);
  await page.getByTestId('run-boss').waitFor({ timeout: 90000 });
  assert.equal(await playing([pair.battle.id]), battle);
  assert.equal(await questTrack.getAttribute('title'), `${pair.battle.title} — ${pair.battle.artist}`);
  assert(await cursor(battle) > savedBattle + 0.5);
  assert(!await page.evaluate(id => window.music.some(m => m.currentSrc.includes(id)), pair.exploration.id), 'The exploration recording must never load');
  await page.locator('.qp.fighting').waitFor({ timeout: 90000 });
  console.log('Battle music played the whole quest without a switch (%ss at the check room)', savedBattle.toFixed(2));
  const fanfares = lib.victory.map(t => t.id);
  let fanfare, beforeReward;
  if (process.argv.includes('--skip-boss')) {
    await page.getByTestId('run-skip').click();
  } else {
    await page.waitForFunction(ids => window.music.some(m => !m.paused && ids.some(id => m.currentSrc.includes(id))), fanfares, { timeout: 120000 });
    fanfare = await playing(fanfares);
    assert(await page.getByTestId('run-stage').isVisible(), 'Fanfare must start on the final fight');
    beforeReward = await cursor(fanfare);
  }
  await page.locator('.rw-banner.win').waitFor({ timeout: 60000 });
  const rewardMusic = await playing(fanfares);
  if (fanfare !== undefined) {
    assert.equal(rewardMusic, fanfare);
    assert(await cursor(rewardMusic) >= beforeReward, 'Reward screen restarted the fanfare');
  }
  assert.equal(await page.evaluate(ids => window.music.filter(m => ids.some(id => m.currentSrc.includes(id))).length, fanfares), 1);
  if (process.argv.includes('--skip-boss')) {
    await page.locator('.rw button:has-text("Continue")').click();
    await parked(rewardMusic);
    await playing(spring);
  } else {
    await page.evaluate(i => { const audio = window.music[i]; audio.currentTime = audio.duration - 0.4; }, rewardMusic);
    const baseMusic = await playing(spring);
    assert(await page.locator('.rw-banner.win').isVisible(), 'Seasonal music must return while reading rewards');
    await page.locator('.rw button:has-text("Continue")').click();
    assert.equal(await playing(spring), baseMusic, 'Continue restarted the seasonal track');
  }
  await parked(battle);
  await page.locator('[data-testid="settings-btn"] button').click();
  await page.getByRole('button', { name: /Title screen/ }).click();
  await page.waitForFunction(() => window.music.every(m => m.paused && !m.hasAttribute('src')));
  assert.deepEqual(errors, []);
  console.log('Passed seasonal hold, credits, one track through the quest, victory, return and title exit.');
} finally {
  await browser.close();
}
