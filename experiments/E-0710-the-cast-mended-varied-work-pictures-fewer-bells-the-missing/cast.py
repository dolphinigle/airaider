"""Who becomes a missing RPG job, and who leaves the six odd trades (the designer, 2026-12-28). One casting over the whole cast, side by side. -> cast.json"""
from work_all import *
F = {q['job']: q for q in J(ROOT + '/found.json')}; O = J(ROOT + '/occ.json')
WANT = [l.split('|') for l in """ninja|2|smoke bombs, throwing stars, chain sickle, short straight sword. One of the two is the classic SLEEVELESS ninja of the old action games: a lean muscular man with bare arms, a tight dark sleeveless suit, a mask and hood or headband, long bracers|a cold, quiet or driven one
monster hunter|3|trophy cloak, silver sword, big crossbow, potions on the belt|a weary professional, a grim or dry one
witch|3|a pointed hat, cauldron, black cat, crooked broom|a teasing, vain, cranky or sultry woman
treasure hunter or dungeon delver|3|rope, lantern pole, trap tools, treasure sack, a wide hat|a cheeky, greedy or daring one
warlock|2|a demon's shadowy hand on the shoulder, green fire, a pact mark|a seductive or tormented one
cultist|3|hooded robe, a curved knife, an eye pendant, whispered chants|a fanatic, a too-friendly one
archmage|2|a long rich robe, a crackling staff, books floating round|old or timeless, proud, wise
dragoon|2|dragon-shaped armour and helmet, a long lance, great leaps|a proud, honourable lancer
dragon slayer|2|a huge blade, scorched armour, a necklace of dragon teeth|a legend, boastful or silent
werewolf|2|torn shirt, wolf claws and ears coming out, moonlight|a cursed, wild or gentle-when-human one (only from the beast form or natural weapon people, else leave it out)
dark lord|2|spiked black armour, a heavy cape, a horned crown, now beaten or biding time|a grand villain, vain or menacing; very fine as a captured thrall
hero|2|a cape, a famous shining sword, a big pose|a hot-blooded or reluctant hero
death knight|3|black plate, a cold blue flame, a rune sword, pale skin|brooding, silent, haunted; big
valkyrie|3|a winged helm, spear, shining shield, white and gold|a curvy or powerful proud woman
witch hunter|3|a tall buckled hat, long coat, stakes, silver bolts, a lantern|stern, obsessed, or a charming hypocrite
vampire hunter|3|a whip, holy vials, garlic, a long coat, crossbow|brooding, handsome, or a jolly old hand
demon hunter|3|a blindfold, twin curved blades, horned trophies, tattoos|an intense, half-damned outcast
rune knight|3|runes glowing along the arms and on the axe or sword|a stoic warrior, often northern or orc
fallen paladin|2|tarnished gold armour, a cracked halo or sun disc, a dimmed light|guilty or bitter
red mage|2|a feathered hat, a fine sword, fire in one hand and healing in the other|a dashing show-off
mind mage|2|floating stones and spoons, fingers on the temple|cool, all-knowing, or a shy one
witch doctor|3|a big carved mask, a bone rattle, hexes, smoke|a laughing or eerie one, often orc, tribal or island
reaper|3|a black hood, a great scythe, a pale lantern|calm, cold, or oddly kind
arcane archer|3|a bow that shoots arrows of light or magic|elegant, precise, proud
amazon|2|a bronze shield, long spear or javelins, strong bare shoulders and legs|a tall, strong, competitive woman
shrine maiden|2|white and red robes, a paper wand, folded paper charms|a serene or clumsy eastern woman
escaped prisoner|2|ragged stripes, broken shackles used as weapons|a tough, wary one; a merc, not a thrall
guild receptionist|2|a counter book, a stamp, a stack of quest scrolls, a neat waistcoat|a bright, unflappable or secretly fierce clerk (leadership, negotiation or lore work)
time mage|1|a floating hourglass, slowed sand|unhurried
blue mage|1|spells learned from monsters: a toad's bubble, a serpent's breath|a curious, odd one
evil vizier|1|long nails or a thin beard, a snake staff, a sly bow|a smooth schemer (lore, negotiation or leadership work, or magic)
inquisitor|1|a heavy book, red gloves, a cold stare|merciless and polite
cursed swordsman|2|a whispering black blade chained to the arm|haunted, gentle but dangerous
hedge knight|2|dented armour, a patched surcoat, a big heart|a poor, honest or clumsy one
sultan or sultana|2|a jewelled turban, silks, a curved sword|a spoilt, generous or cunning desert ruler
shogun|2|a horned lacquered helmet, a war fan, layered armour|a commanding eastern lord
sword immortal|2|flowing white robes, a sword that flies by itself|a serene, aloof eastern sage or beauty
talisman priest|2|yellow paper talismans, a peach-wood sword|a sly or grumpy eastern ghost sealer
hypnotist|2|a swinging pendulum, hooded eyes|a silky charmer
phantom thief|1|a top hat, half mask, calling cards, a white cape|a flamboyant gentleman or lady
masked avenger|1|a black mask, cape, thin sword|a dashing one with a double life
detective|1|a magnifying lens, a long coat, a notebook|sharp, tired or eccentric (lore or roguery work)
hoplite|1|a bronze crested helmet, a round shield, a spear|a disciplined or boastful southerner or westerner
wild mage|1|spells that go wrong, singed hair|a cheerful disaster""".split('\n')]
BELL = re.compile(r"\b(?:hand|cow|door|sleigh|jingle|temple)?-?bells?(?! ?-?(?:shaped|sleeved?|bottom|muzzled?|guard|mouthed|flowers?|jar))\b|\bchimes?\b|\bgongs?\b", re.I); HELD = ('name', 'twist', 'kit', 'variant', 'keepsake', 'jobPiece', 'work', 'before')
CUT = {'bell-ringer': 10, 'beekeeper': 10, 'gravekeeper': 10, 'puppeteer': 10, 'lamplighter': 10, 'juggler': 10}
LEAVE = {}
def splashed(k): return k[0] == 'O' or os.path.exists(f"{W}/raw/pics/{k[1].replace('/', '~')}.png") or os.path.exists(f"/mnt/work/airaider/airaider-splash-v6/pics/{k[1]}.webp")
def pool():
    taken = {tuple(k) for q in F.values() if q['classic'] >= 1 and q['n'] <= 14 for k in q['ids']}; sh = {tuple(k) for o in O if o['occ'] in ('shapeshifter', 'dragon rider') for k in o['ids']}
    P0 = [k for k in A if not drawn(k) and k not in taken and k not in sh and k[1] not in ('wolfkin-man/two-handed-heavy-8', 'catkin-man/frost-magic-7', 'wolfkin-man/two-handed-heavy-5', 'elf-man/throwing-5') and not (k[1].startswith('dragonkin-man') and 'crocodile' in json.dumps(R[k]))]
    jobs = {'lore', 'leadership', 'negotiation', 'roguery', 'intimidation', 'survival', 'alchemy'}; free = [k for k in P0 if not splashed(k)]; paid = [k for k in P0 if splashed(k) and kind(k) == 'merc' and (trade(k) in BUILD or trade(k) in jobs)]; random.Random(12).shuffle(paid); return free, paid[:760]
def odd():
    out = {}
    for o in O:
        if o['occ'] in CUT: I = [tuple(k) for k in o['ids']]; out[o['occ']] = (I, len(I) - CUT[o['occ']])
    return out
line = lambda k: f"{k[1]} | {'FREE' if not splashed(k) else 'paid'} | {R[k]['name']} | {R[k]['archetypeFamily']} | {R[k]['body']} | {R[k]['twist'][:120]} | {R[k]['kit'][:80]}"
if __name__ == '__main__':
    free, paid = pool(); print(len(free), 'free', len(paid), 'paid', sum(int(w[1]) for w in WANT), 'wanted', {o: n for o, (I, n) in odd().items()}, flush=True)
    SY = 'You cast a medieval-fantasy mercenary-company game: hundreds of finished characters, mercs and thralls (captives who fight or work), each with a body, a face, a temper and a skill that stay as they are. You find the people who ought to have been a classic role-playing-game job all along.'
    msg = 'THE JOBS THAT ARE MISSING: job | how many | how a player knows it | the kind of person it usually is\n' + '\n'.join(' | '.join(w) for w in WANT) + '\n\nTHE PEOPLE: id | FREE or paid | name | temper family | body | who they are | what they carry\n' + '\n'.join(line(k) for k in free + paid) + '''\n\nCast the missing jobs. For each place choose the one person who would make the player say "of course": their temper, body, gender, people and fighting style already lean that way, so that only their trade, clothes and gear have to be told anew. The death knight broods; the valkyrie is a proud, shapely woman; the sultana comes from the desert. The id shows race, gender and fighting style or work skill, and the style stays: a person with a bow can become an arcane archer, never a reaper with a scythe. Never force it: when nobody suits a place, leave it empty.
- Take a FREE person whenever they are as good as a paid one; together about half are FREE (thralls: a captured dark lord, a beaten death knight, a sultan in chains are fine; heroes, receptionists and escaped prisoners are mercs).
- The people of one job differ clearly from each other: another race, gender, temper or style. The whole cast keeps its spread of races and of men and women.
- Prefer people whose present trade is the most ordinary or the most repeated; leave a person who is already special as they are.
Reply with one JSON object on ONE line for each place, job after job: {"job": "...", "id": "...", "why": "in 5 to 15 words, why this person", "becomes": "the new person in one plain sentence, 12 to 25 words, the way the 'who they are' lines are written"}.'''
    ids = {k[1] for k in free + paid}
    def go():
        q = [json.loads(l) for l in P.ask(SY, msg, effort='medium', writes=False)[0].split('\n') if l.strip().startswith('{')]; open(ME + '/raw-cast.jsonl', 'w').write('\n'.join(map(json.dumps, q))); no = [x['job'] for x in q if not x.get('id')]; print('left empty', no); q = [x for x in q if x.get('id')]; b = [x['id'] for x in q if x['id'] not in ids]; assert len(b) < 3, b[:5]; q = [x for x in q if x['id'] in ids]; c = collections.Counter(x['id'] for x in q); assert max(c.values()) == 1, c.most_common(3); assert len(q) >= 80, len(q); return q
    q = P.tries(go, 'cast'); json.dump(q, open(ME + '/cast.json', 'w'), indent=0, ensure_ascii=False); fr = {k[1] for k in free}; print(len(q), 'cast', sum(x['id'] in fr for x in q), 'free')
    for x in q: print(f"{x['job']} | {x['id']} {'FREE' if x['id'] in fr else 'paid'} | {x['becomes']} | {x['why']}")
