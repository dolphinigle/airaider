// ---------- version 7: room types, curio types, curios (points 206-207) ----------
const LTS = ['Wilderness', 'Mountains', 'Waterside', 'Wastes', 'Ruins', 'Settlement', 'Stronghold', 'Sanctum'];
const RT = {
  Path: 'the way through', Camp: 'the enemy\'s camp', Crossing: 'water or a gap to cross', Water: 'a pool, shore or well',
  Heights: 'a ledge, wall or tower', Hall: 'a large room or open court', Cells: 'where prisoners are kept', Shrine: 'an altar or holy spot',
  Study: 'books and learning', Store: 'stores, workshops, mines', Grave: 'graves, tombs, bones', Market: 'people trading or gathering',
};
// each location type's eight room types and how it draws them
const ROOMS = {
  Wilderness: { Path: 'a woodland trail', Camp: 'a camp in a clearing', Crossing: 'a stream or swamp boardwalk', Water: 'a misty pool', Shrine: 'a grove of standing stones', Cells: 'cages in the thicket', Store: 'a woodcutters\' hut', Grave: 'an old barrow' },
  Mountains: { Path: 'a high pass', Camp: 'a camp on the ledges', Crossing: 'a gorge', Heights: 'a cliff ledge', Hall: 'a cavern hall (in)', Store: 'a mine gallery (in)', Water: 'an underground lake (in)', Shrine: 'a crystal grotto (in)' },
  Waterside: { Path: 'a shore road', Camp: 'a camp on the beach', Crossing: 'a river ford', Water: 'a lake shore', Heights: 'sea cliffs', Store: 'the fishing sheds', Market: 'a village wharf', Grave: 'a ships\' graveyard' },
  Wastes: { Path: 'the dunes', Camp: 'a camp in a canyon', Crossing: 'a lava field', Water: 'a dead oasis', Heights: 'a canyon ledge', Grave: 'a bone field', Shrine: 'a half-buried temple', Store: 'a caravan wreck' },
  Ruins: { Path: 'a sunken street', Camp: 'a camp in the rubble', Hall: 'a broken plaza', Shrine: 'an overgrown temple', Study: 'a fallen library', Grave: 'an old battlefield', Heights: 'a ruined tower', Store: 'a broken vault' },
  Settlement: { Path: 'a village street', Camp: 'an occupied square', Hall: 'a tavern hall (in)', Market: 'a market street', Store: 'a barn (in)', Water: 'the well', Grave: 'a churchyard', Cells: 'the town jail (in)' },
  Stronghold: { Path: 'the gatehouse', Camp: 'the barracks yard', Hall: 'a great hall (in)', Cells: 'dungeon cells (in)', Heights: 'a battlement walk', Store: 'an armoury (in)', Shrine: 'a castle chapel (in)', Study: 'the lord\'s study (in)' },
  Sanctum: { Path: 'a cloister', Camp: 'an occupied nave (in)', Hall: 'a temple hall (in)', Shrine: 'an altar dais (in)', Study: 'a library (in)', Grave: 'a crypt (in)', Cells: 'penitents\' cells (in)', Heights: 'a bell tower (in)' },
};
// curio types: [name, role, holds, skills, form note]; then its eight curios, one per location type: [room type, look]
const CT = [
  ['Imprisoned', 'prize', 'recruit', 'Roguery, Smithing, Negotiation', [['Cells', 'a prisoner in a hanging cage'], ['Store', 'a prisoner chained in the mine'], ['Water', 'a prisoner in a tide cage'], ['Camp', 'a captive staked out in the sun'], ['Hall', 'a prisoner shackled to a broken pillar'], ['Cells', 'a prisoner in the town jail'], ['Cells', 'a prisoner in a dungeon cell'], ['Cells', 'a prisoner in a penitent\'s cell']]],
  ['In need', 'prize', 'recruit', 'Doctor, Cooking, Negotiation', [['Path', 'a lost traveller by the trail'], ['Heights', 'a climber stranded on a ledge'], ['Water', 'a shipwreck survivor on the shore'], ['Water', 'a parched wanderer at the oasis'], ['Grave', 'a wounded scavenger among the stones'], ['Path', 'a beggar in the street'], ['Hall', 'a wounded servant hiding in the hall'], ['Shrine', 'a pilgrim fallen ill at the altar']]],
  ['Would-be recruit', 'prize', 'recruit', 'Leadership, Intimidation, Artistry', [['Camp', 'a deserter by the campfire'], ['Hall', 'a miner itching for a fight'], ['Market', 'a sailor looking for work'], ['Camp', 'a caravan guard without a caravan'], ['Camp', 'a treasure hunter in the rubble'], ['Hall', 'a brawler in the tavern'], ['Camp', 'a disgraced soldier in the yard'], ['Study', 'an apprentice tired of the books']]],
  ['Cornered', 'prize', 'captive', 'Intimidation, Survival, Animal Handling', [['Crossing', 'a fleeing foe cornered at the stream'], ['Heights', 'a foe trapped on a ledge'], ['Heights', 'a foe cornered on the sea cliffs'], ['Heights', 'a foe cornered in the canyon'], ['Heights', 'a foe cornered in a ruined tower'], ['Store', 'a foe hiding in the barn'], ['Heights', 'a foe cornered on the battlements'], ['Heights', 'a foe cornered in the bell tower']]],
  ['Wounded straggler', 'prize', 'captive', 'Doctor, Intimidation, Roguery', [['Grave', 'a wounded foe left by the barrow'], ['Path', 'a wounded foe left on the pass'], ['Crossing', 'a wounded foe stuck in the ford'], ['Path', 'a wounded foe in the dunes'], ['Path', 'a wounded foe in the sunken street'], ['Grave', 'a wounded foe in the churchyard'], ['Path', 'a wounded foe at the gatehouse'], ['Grave', 'a wounded foe in the crypt']]],
  ['Hidden gold', 'prize', 'gold', 'Survival, Mining, Roguery', [['Store', 'a coin pot buried under the hut'], ['Store', 'a strongbox in the mine'], ['Store', 'a smuggler\'s stash under the dock'], ['Grave', 'gold buried among the bones'], ['Hall', 'a coffer under fallen stones'], ['Hall', 'a strongbox under the tavern floor'], ['Store', 'the armoury\'s strongbox'], ['Shrine', 'the collection box beneath the altar']]],
  ['Toll', 'prize', 'gold', 'Negotiation, Intimidation, Leadership', [['Path', 'a woodward\'s toll on the trail'], ['Path', 'a toll keeper at the pass'], ['Crossing', 'the ferryman\'s takings'], ['Path', 'a nomad toll on the caravan road'], ['Path', 'scavengers selling passage'], ['Market', 'the market gate\'s toll'], ['Path', 'the gatehouse toll'], ['Hall', 'the pilgrims\' fees']]],
  ['Contest', 'prize', 'gold', 'Artistry, Cooking, Tailoring', [['Camp', 'a wrestling match by the fire'], ['Hall', 'a drinking contest in the cavern'], ['Market', 'a fish-gutting contest'], ['Camp', 'a storytelling night'], ['Hall', 'an old arena wager'], ['Market', 'the fair\'s contest'], ['Hall', 'the lord\'s feast contest'], ['Hall', 'a hymn contest']]],
  ['Locked chest', 'prize', 'box', 'Roguery, Smithing, Athletics', [['Camp', 'a locked chest in the camp'], ['Store', 'a locked chest in the mine'], ['Water', 'a sunken chest in the shallows'], ['Store', 'a locked chest in the wreck'], ['Study', 'a locked chest among the books'], ['Store', 'a locked chest in the loft'], ['Store', 'a locked chest in the armoury'], ['Grave', 'a locked chest in the crypt']]],
  ['Sealed vault', 'prize', 'material', 'Lore, Mining, Smithing', [['Grave', 'a sealed barrow'], ['Hall', 'a sealed dwarven vault'], ['Grave', 'a sealed captain\'s tomb'], ['Shrine', 'a sealed vault in the temple'], ['Store', 'the broken vault\'s inner room'], ['Grave', 'a sealed family tomb'], ['Study', 'the lord\'s reliquary'], ['Grave', 'a sealed reliquary']]],
  ['Trader', 'prize', 'material', 'Negotiation, Lore, Crafting', [['Path', 'a peddler on the trail'], ['Camp', 'a prospector selling oddities'], ['Market', 'a relic seller on the wharf'], ['Camp', 'a nomad relic trader'], ['Camp', 'a scavenger selling finds'], ['Market', 'a relic seller\'s stall'], ['Hall', 'a merchant at court'], ['Study', 'a curator who trades old pieces']]],
  ['Old writings', 'prize', 'library', 'Lore, Artistry, Leadership', [['Store', 'a hermit\'s journals'], ['Shrine', 'rune stones in the grotto'], ['Store', 'a captain\'s logbooks'], ['Shrine', 'carved tablets in the temple'], ['Study', 'the fallen library\'s shelves'], ['Hall', 'a scholar\'s room above the tavern'], ['Study', 'the lord\'s library'], ['Study', 'a master\'s library']]],
  ['Remedies', 'prize', 'heal', 'Alchemy, Doctor, Nature', [['Water', 'healing herbs by the pool'], ['Water', 'a mineral spring'], ['Water', 'a healer\'s spring by the shore'], ['Water', 'the oasis\'s last sweet water'], ['Shrine', 'a healer\'s garden in the temple'], ['Market', 'an apothecary\'s stall'], ['Study', 'the physician\'s cabinet'], ['Study', 'an apothecary\'s cabinet']]],
  ['Shrine', 'prize', 'shrine', 'Lore, Artistry, Alchemy', [['Shrine', 'a sacred tree among the stones'], ['Shrine', 'a crystal shrine'], ['Grave', 'a drowned sailors\' shrine'], ['Shrine', 'a sun-scorched altar'], ['Shrine', 'an old shrine'], ['Grave', 'the churchyard shrine'], ['Shrine', 'the chapel altar'], ['Shrine', 'the high altar']]],
  ['Stores', 'prize', 'goods', 'the good\'s home skill, Athletics', [['Store', 'the woodcutters\' stores'], ['Store', 'ore carts in the mine'], ['Store', 'fish and salt in the sheds'], ['Store', 'the caravan\'s cargo'], ['Camp', 'the scavengers\' stockpile'], ['Store', 'the barn\'s stores'], ['Store', 'the castle storeroom'], ['Camp', 'supplies piled in the nave']]],
  ['Trap', 'hazard', '', 'Roguery, Crafting, Lore', [['Path', 'a snare line on the trail'], ['Hall', 'a pit trap in the cavern'], ['Crossing', 'hidden hooks in the ford'], ['Path', 'a sand pit trap'], ['Hall', 'a spiked floor in the plaza'], ['Path', 'a tripwire in the street'], ['Path', 'a murder-hole gate'], ['Hall', 'a pressure-plate floor']]],
  ['Crossing', 'hazard', '', 'Athletics, Crafting, Survival', [['Crossing', 'a rotten boardwalk'], ['Crossing', 'a rope bridge over the gorge'], ['Crossing', 'a swollen ford'], ['Crossing', 'a crust over the lava'], ['Path', 'a street fallen into a sinkhole'], ['Water', 'a broken wharf'], ['Path', 'a raised drawbridge'], ['Grave', 'a plank over a broken crypt floor']]],
  ['Collapse', 'hazard', '', 'Mining, Athletics, Crafting', [['Path', 'a fallen tree across the trail'], ['Heights', 'a rockslide on the ledge'], ['Heights', 'a crumbling cliff path'], ['Heights', 'a canyon rockfall'], ['Heights', 'a toppling tower'], ['Store', 'a sagging barn roof'], ['Heights', 'a crumbling battlement'], ['Heights', 'a failing tower stair']]],
  ['Bad water', 'hazard', '', 'Alchemy, Doctor, Nature', [['Water', 'a poisoned pool'], ['Water', 'a fouled underground lake'], ['Water', 'a red tide'], ['Water', 'the oasis gone foul'], ['Shrine', 'a fouled temple cistern'], ['Water', 'a fouled well'], ['Store', 'a fouled cistern'], ['Grave', 'rot-fumes in the crypt']]],
  ['Mire', 'hazard', '', 'Nature, Survival, Animal Handling', [['Crossing', 'a sucking bog'], ['Path', 'a mudslide on the pass'], ['Water', 'tidal mud flats'], ['Crossing', 'quicksand'], ['Path', 'a flooded street'], ['Path', 'a churned muddy lane'], ['Path', 'a flooded moat path'], ['Grave', 'a flooded crypt']]],
  ['Guards', 'hazard', '', 'Negotiation, Intimidation, Roguery', [['Camp', 'sentries at the camp'], ['Path', 'a watch post at the pass'], ['Market', 'the harbour watch'], ['Camp', 'sentries on the canyon rim'], ['Camp', 'scavenger lookouts'], ['Market', 'a checkpoint at the market gate'], ['Path', 'the gate guards'], ['Path', 'the cloister watch']]],
  ['Sealed way', 'hazard', '', 'Lore, Smithing, Artistry', [['Grave', 'a sealed barrow door'], ['Hall', 'a sealed dwarven gate'], ['Grave', 'a barred ship\'s hold'], ['Shrine', 'a sealed temple door'], ['Study', 'a sealed library door'], ['Cells', 'a barred jail door'], ['Cells', 'a sealed dungeon door'], ['Study', 'a warded library door']]],
  ['Bitter cold', 'hazard', '', 'Tailoring, Survival, Cooking', [['Path', 'a freezing night in the woods'], ['Heights', 'a freezing pass'], ['Heights', 'sea wind on the cliffs'], ['Path', 'the desert\'s freezing night'], ['Path', 'frost on the sunken street'], ['Path', 'a snowed-in lane'], ['Heights', 'the icy battlements'], ['Heights', 'the bell tower\'s cold']]],
  ['Spooked mounts', 'hazard', '', 'Animal Handling, Leadership', [['Path', 'mounts spooked by wolves'], ['Path', 'mounts balking at the pass'], ['Crossing', 'mounts balking at the ford'], ['Path', 'mounts maddened by thirst'], ['Path', 'mounts spooked by the dead'], ['Market', 'mounts bolting in the market'], ['Camp', 'warhorses panicking in the yard'], ['Path', 'mounts refusing the cloister']]],
  ['Long night', 'hazard', '', 'Leadership, Cooking, Artistry', [['Camp', 'a long watch in the woods'], ['Camp', 'a long night on the ledges'], ['Camp', 'a long night on the beach'], ['Camp', 'a long night in the canyon'], ['Camp', 'a long night in the rubble'], ['Hall', 'a night barricaded in the tavern'], ['Hall', 'a night holding the hall'], ['Hall', 'a long vigil in the hall']]],
  ['Curse', 'hazard', '', 'Lore, Alchemy, Leadership', [['Shrine', 'a cursed standing stone'], ['Shrine', 'a cursed crystal'], ['Grave', 'a drowned men\'s curse'], ['Grave', 'a cursed bone field'], ['Shrine', 'a cursed idol'], ['Grave', 'a restless grave'], ['Shrine', 'a defiled chapel'], ['Shrine', 'a profaned altar']]],
];
{
  const rtKeys = Object.keys(RT);
  const t = document.getElementById('rt-table');
  t.querySelector('thead').innerHTML = '<tr><th>Room type</th>' + LTS.map(l => `<th>${l}</th>`).join('') + '</tr>';
  const tb = t.querySelector('tbody');
  for (const k of rtKeys) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><b>${k}</b><div class="note">${RT[k]}</div></td>` + LTS.map(l => `<td class="note">${ROOMS[l][k] ?? '·'}</td>`).join('');
    tb.appendChild(tr);
  }
  const ct = document.querySelector('#ct-table tbody');
  for (const [n, role, holds, skills] of CT) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><b>${n}</b></td><td>${role}${holds ? ' · ' + holds : ''}</td><td>${skills}</td>`;
    ct.appendChild(tr);
  }
  const g = document.getElementById('cu-grid');
  g.querySelector('thead').innerHTML = '<tr><th>Curio type</th>' + LTS.map(l => `<th>${l}</th>`).join('') + '</tr>';
  const gb = g.querySelector('tbody'), bad = [];
  for (const [n, role, , , cur] of CT) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><b>${n}</b><div class="note">${role}</div></td>` + cur.map(([rt, look], i) => {
      if (!ROOMS[LTS[i]][rt]) bad.push(`${n} in ${LTS[i]}: ${rt}`);
      return `<td>${look} <span class="note">[${rt}]</span></td>`;
    }).join('');
    gb.appendChild(tr);
  }
  // the coverage checks
  const skills = role => new Set(CT.filter(c => c[1] === role).flatMap(c => c[3].split(', ')).filter(s => !s.startsWith('the good')));
  const ALL = ['Roguery', 'Smithing', 'Athletics', 'Negotiation', 'Intimidation', 'Leadership', 'Survival', 'Mining', 'Nature', 'Artistry', 'Cooking', 'Tailoring', 'Animal Handling', 'Crafting', 'Doctor', 'Lore', 'Alchemy'];
  const miss = role => ALL.filter(s => !skills(role).has(s));
  const kinds = ['gold', 'box', 'recruit', 'captive', 'material', 'library', 'heal', 'shrine', 'goods'];
  const kindMiss = kinds.filter(k => !CT.some(c => c[1] === 'prize' && c[2] === k));
  const pathCamp = LTS.filter(l => !ROOMS[l].Path || !ROOMS[l].Camp), eight = LTS.filter(l => Object.keys(ROOMS[l]).length !== 8);
  const used = Object.fromEntries(LTS.map(l => [l, new Set(CT.map(c => c[4][LTS.indexOf(l)][0]))]));
  const idle = LTS.flatMap(l => Object.keys(ROOMS[l]).filter(k => !used[l].has(k)).map(k => `${l} ${k}`));
  const items = [
    [bad.length === 0, `Every curio stands in a room type its location type offers${bad.length ? ': not yet for ' + bad.join('; ') : ''}.`],
    [kindMiss.length === 0, `Every loot kind has a prize curio type${kindMiss.length ? ': missing ' + kindMiss.join(', ') : ''}; with a curio in every location type, every LOCATION can place every prize.`],
    [miss('prize').length === 0, `Every one of the 17 work skills can be asked by a reward check${miss('prize').length ? ': missing ' + miss('prize').join(', ') : ''}.`],
    [miss('hazard').length === 0, `Every one of the 17 work skills can be asked by a deterrent${miss('hazard').length ? ': missing ' + miss('hazard').join(', ') : ''}.`],
    [pathCamp.length === 0 && eight.length === 0, `Every location type offers exactly eight room types, a Path and a Camp among them.`],
    [true, `${CT.length} curio types (${CT.filter(c => c[1] === 'prize').length} prize, ${CT.filter(c => c[1] === 'hazard').length} hazard) × 8 location types = ${CT.length * 8} curios.`],
    [idle.length === 0, idle.length ? `Rooms no curio stands in (they still host fights): ${idle.join(', ')}.` : 'Every offered room has at least one curio.'],
  ];
  document.getElementById('cov').innerHTML = items.map(([ok, t]) => `<li class="${ok ? 'dec' : 'open'}"><b>${ok ? 'Holds' : 'Check'}:</b> ${t}</li>`).join('');
}
