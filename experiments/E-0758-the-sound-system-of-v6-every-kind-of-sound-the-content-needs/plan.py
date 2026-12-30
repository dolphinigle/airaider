"""The Plan tab of the page "Every sound in the game" (E-0757 page.py asks for it): tab() -> html. The examples are real answers of pass.py."""
import html, json, glob, os
H = os.path.dirname(os.path.abspath(__file__)); e = html.escape
STEPS = [('done', 'Demo', '20 people with their sounds, and the layered attacks.'),
 ('now', 'Read everything, make the full list of sounds', 'Opus reads the texts of everything below and picks sounds by name. The list grows as it reads.'),
 ('', 'New poses get their sounds at once', 'The AI that writes a person’s poses also picks the sounds, in the same answer. In the game too. There it may only pick from the finished list, and the game checks every name: a misspelt or different name becomes the right one from the list, and one it cannot place becomes a plain sound that suits the weapon, or silence for work.'),
 ('', 'Fill in the old ones: all 10,892 mercs, thralls, enemies and envoys', 'Everybody who already has poses gets their sounds written into the pose tables. The picks come from the reading in step 2, with the names of the finished list.'),
 ('', 'Fill in the rest: curios, rooms, places, decorations and lands', 'The same, into their own tables.'),
 ('', 'The recordings', 'Each sound on the list: we have it, we find it in a free library, or we make it.')]
NEXT = [('Finish the reading.', ''), ('Join the new names.', 'When Opus finds nothing that fits, it writes a new name. Names for the same sound become one. A name only one or two things want is replaced by the nearest sound.'),
 ('Show you the full list, here.', 'Every sound, how many things use it, some examples, and whether we have it, can find it or must make it.'), ('You cut, rename and add.', 'No recording is looked for before that.'),
 ('Change the prompt that writes poses.', 'I try it on 10 new people and show you what it picks.'), ('Fill in the old ones.', 'Then I show you 20 by chance.')]
P, A = 'people', 'ambience'
KINDS = [('Mercs and thralls', '6,212', 'Attack, work, now and then ambience at leisure', 'Elf shipwright: she whacks a mallet onto an iron to close a spurting crack', [('Attack', 'heavy swing, stab, metal with wood, normal'), ('Struck', 'cloth'), ('Work', 'hammer on metal, normal'), ('Beside it', 'trickle or fountain'), ('Leisure', 'quiet')]),
 ('Envoys', '72', 'The same as mercs', 'Dragonkin knight in black plate: she lets a long contract fall open', [('Attack', 'heavy swing, chop, metal with cloth, loud'), ('Struck', 'metal'), ('Work', 'page or letter unfolded, soft'), ('Leisure', 'quiet')]),
 ('Enemies', '4,608', 'Attack, what a blow on them meets, a cry if they are not people', 'Iron hydra machine with three cannon heads', [('Attack', 'gun, a swarm of small hits, metal, loud'), ('Struck', 'metal, hollow metal under it'), ('Cry', 'machine')]),
 ('Curios', '4,680', 'What is heard before, the work of each skill, how it gives way, what is heard after', 'Cat in golden boots: Animal Handling scratches its chin and slips the boots off', [('Cry', 'cat'), ('Work', 'animal is stroked, soft'), ('Gives way', 'metal thing drops'), ('After', 'cats purring')]),
 ('Quest rooms', '4,320', 'A footstep, up to three ambience sounds', 'Steaming back lane, the tea town', [('Footstep', 'stone'), ('Heard', 'steam hissing; frying and sizzling; dishes')]),
 ('Fort rooms', '404', 'The same', 'Tidy Laundry', [('Footstep', 'stone'), ('Heard', 'pot boiling; steam hissing; drips')]),
 ('Quest places', '360', 'What runs on, what comes now and then, something far off', 'The white cathedral', [('Runs on', 'empty hall echo'), ('Now and then', 'footsteps far off; paper and pages; praying or chanting'), ('Far off', 'church bell')]),
 ('Lands round the fort', '14', 'The same, for each season and for the night', 'Jungle, a spring day', [('Runs on', 'waterfall; leaves rustling'), ('Now and then', 'parrot; monkeys; bees'), ('Far off', 'big cat or bear growling')]),
 ('Decorations', '157', 'One ambience sound, or quiet', 'Slime Bowl', [('Heard', 'thick bubbling')])]
def tab():
    o = '<p class="lead">Every thing in the game gets its sounds from one shared list, picked by name from its text. Then each name on the list gets a recording.</p>'
    o += '<h2>All the steps</h2><ol class="st">' + ''.join(f'<li class="{s}"><b>{e(a)}</b>{" <i>" + {"done": "done", "now": "running now"}[s] + "</i>" if s else ""}<span>{e(b)}</span></li>' for s, a, b in STEPS) + '</ol>'
    o += '<h2>Next</h2><ol class="st">' + ''.join(f'<li><b>{e(a)}</b><span>{e(b)}</span></li>' for a, b in NEXT) + '</ol>'
    o += '<h2>What gets written</h2><p>One real answer from the reading for each kind.</p><div class="wr">'
    o += ''.join(f'<section><h3>{e(a)} <small>{n}</small></h3><p>{e(w)}</p><div><em>{e(x)}</em><dl>' + ''.join(f'<dt>{e(k)}</dt><dd>{e(v)}</dd>' for k, v in y) + '</dl></div></section>' for a, n, w, x, y in KINDS) + '</div>'
    o += '<h2>Not read from texts</h2><ul class="no"><li><b>Set by hand, about 110:</b> weather, elements, poison and bleeding, critical hits and blocks, abilities, battle items.</li><li><b>From the voice system:</b> every noise of a human mouth.</li><li><b>No sound:</b> faction homes, and enemies walking, because they never do.</li></ul>'
    return o
CSS = '''.st{padding-left:26px;max-width:48em}.st li{margin:9px 0;padding-left:4px}.st li::marker{font-weight:700}.st span{display:block}.st i{font-style:normal;font-size:15px;font-weight:700;border:1px solid var(--line);border-radius:4px;padding:0 7px;margin-left:6px;background:var(--card)}.st .now i{background:var(--btn);color:var(--bi)}
.wr section{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr);gap:2px 26px;padding:14px 0;border-top:1px solid var(--line)}.wr h3{margin:0}.wr h3 small{font:400 17px 'Alegreya Sans',system-ui,sans-serif;color:var(--mut);margin-left:4px}.wr section>p{grid-column:1;margin:0}.wr section>div{grid-column:2;grid-row:1/3}.wr em{font:18px/1.25 Alegreya,Georgia,serif}.wr dl{display:grid;grid-template-columns:110px minmax(0,1fr);gap:1px 12px;margin:5px 0 0}.wr dt{color:var(--mut)}.wr dd{margin:0;font-weight:700}.no{padding-left:20px;max-width:48em}.no li{margin:6px 0}
@media(max-width:760px){.wr section{grid-template-columns:minmax(0,1fr)}.wr section>div{grid-column:1;grid-row:auto;margin-top:6px}}'''
