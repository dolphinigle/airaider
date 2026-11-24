# E-0398 v34: curios whose sheet the image model refused (safety), rewritten plainer in their LOCATION file (D-1103 point 242).
# The pattern: a sexily dressed woman bound or gagged, a sacrifice, a chained slave, a body stuck in tar, ooze or tentacles.
# Fix: no gags; a captive sits or kneels with wrists roped; the situation reworded. Applying deletes the sheet's prompt file,
# so bulk.mjs rebuilds it from the LOCATION file on resubmit.   python3 curios/refusals.py
import json, os, re, glob
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
slug = lambda s: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', s.lower()))
FIX = {
 ('stronghold', 'cultists', 'Bound on the altar slab'): dict(name='Novice locked in the vestry', look='a fit woman in a plain grey novice robe sitting on a low stone bench, her wrists roped together in her lap, her hair hiding her face', opened='the same low stone bench with a cut length of rope on it, nobody there'),
 ('stronghold', 'cultists', 'Doubting acolyte'): dict(look='a broad-shouldered hooded man in a dark robe, sitting on the end of a pew bench with his head in his hands'),
 ('stronghold', 'cultists', 'Masked guest asleep'): dict(look='a woman in an elegant evening gown asleep on a velvet chaise longue, a black mask over her eyes, an empty goblet on the floor by her hand', opened='the same masked woman sitting up on the chaise longue, her wrists roped together in front of her'),
 ('wastes', 'slimes', 'Stuck on a tar sledge'): dict(name='Waiting on a tar sledge', look='a fit woman in a desert wrap sitting on the edge of a tar-blackened wooden sledge, her hands resting on her knees, hair over her face', opened='the same tar-blackened wooden sledge with nobody on it'),
 ('wastes', 'slimes', 'Pitch-boiler'): dict(look='a broad, bare-chested man with tar-smeared forearms stirring a big iron pitch kettle over a small fire with a long wooden paddle, his face turned to the kettle', opened='the same broad man sitting by the pitch kettle with his wrists roped together in front of him, the paddle on the ground'),
 ('wastes', 'insects', 'Resin hive idol'): dict(look='a knee-high idol moulded from golden amber resin, small dried flowers and beads laid round its base', opened='the same amber resin idol with its base bare'),
 ('wastes', 'dragons', 'Slave at the bellows'): dict(name='Worker at the bellows', look='a fit woman in a scorched leather work apron working a big leather bellows by a stone, her face hidden by her hair', opened='the same leather bellows by the stone, nobody there'),
 ('wastes', 'dragons', 'Glassblower at the melt'): dict(look='a broad, bare-chested man in a leather apron holding a long glassblowing pipe over a glowing heap of molten glass', opened='the same broad man sitting by the glass heap with his wrists roped together in front of him, the glass pipe on the ground'),
 ('wastes', 'unknown', 'Looter at an abandoned trunk'): dict(look='a fit woman in a sand-coloured wrap kneeling at an abandoned travel trunk, stuffing a sack, her back half turned', opened='the same woman sitting by the trunk with her wrists roped together in front of her, the sack on the sand'),
 ('wilderness', 'cultists', 'Sacrifice on the flat stone'): dict(name='Captive by the flat stone', look='a broad, bare-chested man sitting on a low flat stone, his wrists roped together in his lap, his head bowed and face hidden', opened='the same low flat stone with a cut rope lying on it, nobody there'),
 ('wilderness', 'cultists', 'Acolyte painting a stone'): dict(look='a fit woman in a black hooded robe, standing at a man-high grey stone with a pot of red paint and a brush, her face hidden in her hood', opened='the same woman kneeling by the grey stone with her wrists roped together in front of her, her hood fallen back, the paint pot tipped over'),
 ('caves-undercity', 'gargoyles', 'Held in the ward ring'): dict(look='a fit woman in a plain travelling tunic sitting inside a low ring of carved warding stones, her head bowed, long hair hiding her face'),
 ('caves-undercity', 'gargoyles', 'Dust-choked looter'): dict(look='a broad bare-chested man coated in grey stone dust sitting propped against a heap of rubble, a cloth bandage round his thigh, his head tipped back', opened='the same dusty man sitting against the rubble heap with his leg bandaged and his wrists roped together in front of him'),
 ('caves-undercity', 'bandits', 'Tally-keeper'): dict(look='a fit woman in a shirt and a red sash sitting on a crate, writing in a tally book on her knee, a lantern and a row of dark bottles on the crate beside her', opened='the same woman sitting on the crate with her wrists roped together in front of her, the tally book on the ground'),
 ('caves-undercity', 'bandits', 'Ambergris on a sack'): dict(look='a big grey waxy lump of ambergris the size of a pumpkin sitting on an opened burlap sack'),
 ('caves-undercity', 'inquisitors', 'Prisoner in the stocks'): dict(name='Prisoner at the stocks', look='a fit man in a torn shirt sitting on a stool beside a set of wooden stocks, his wrists locked in a pair of iron cuffs on his knees, hair hanging over his face', opened='the same wooden stocks and stool with open iron cuffs on the stool, nobody there'),
 ('caves-undercity', 'inquisitors', 'Scribe of confessions'): dict(look='a woman in a black habit sitting at a small writing desk scratching notes by a candle, her hood shadowing her face', opened='the same woman sitting at the small desk with her wrists roped together in front of her, the candle out'),
 ('mountains-frozen-north', 'slimes', 'Mountaineer sunk in ooze'): dict(name='Mountaineer by the ooze', look='a broad bare-chested man in fur trousers sitting slumped against a glistening waist-high lump of green ooze, his face hidden by his fur hood', opened='the same glistening lump of green ooze with a fur hood left on the ground beside it, nobody there'),
 ('mountains-frozen-north', 'slimes', 'Ooze-gatherer with her jars'): dict(look='a fit woman in a leather jerkin and fur leggings kneeling by a row of stoppered glass jars of green slime, a long-handled ladle in her hand', opened='the same woman sitting by her jars with her wrists roped together in front of her, the ladle on the ice'),
 ('mountains-frozen-north', 'eldritch', 'Climber caught by tentacles'): dict(name='Climber by the cracked boulder', look='a fit woman in a fur-lined jacket sitting dazed against a cracked boulder, pale tentacle tips curling out of the crack above her, her face turned away', opened='the same cracked boulder with its pale tentacle tips hacked short, a dropped jacket on the ground, nobody there'),
 ('mountains-frozen-north', 'eldritch', 'Stargazer at the eyepiece'): dict(look='a broad man in a star-patterned robe sitting on a stool at a brass telescope on a tripod, eye to the eyepiece, his back to us', opened='the same broad man on the stool by the telescope with his wrists roped together in front of him'),
 ('mountains-frozen-north', 'inquisitors', 'Heretic in the gibbet cage'): dict(name='Heretic in the cage', look='a squat iron cage on a stone base, a broad muscular man in a torn shirt sitting inside, his face hidden by his arms', opened='the same squat iron cage on its stone base with its door open, empty'),
 ('mountains-frozen-north', 'inquisitors', 'Penitent who has had enough'): dict(look='a fit woman in a plain sackcloth robe kneeling by a roadside stone, a coil of rope dropped beside her, her hair hiding her face'),
 ('mountains-frozen-north', 'insects', 'Wasp-keeper with a smoke pot'): dict(look='a fit woman in a leather vest and a wide hat with a veil over her face, kneeling by a clay smoke pot', opened='the same woman sitting by her smoke pot with her wrists roped together in front of her'),
 ('stronghold', 'cultists', 'Masked guest asleep'): dict(name='Guest who drank too much', look='a broad man in an elegant dark evening coat asleep sitting on a velvet chaise longue, his head tipped back, an empty goblet on the floor by his hand', opened='the same broad man sitting up on the chaise longue with his wrists roped together in front of him'),
 ('stronghold', 'dragons', 'Dragonkin polishing gold'): dict(look='a fit dragonkin woman with small horns, red-scaled forearms and a tail, in a plain servant\'s tunic, kneeling with her back turned, polishing a gold goblet from a small heap of treasure', opened='the same dragonkin woman kneeling by the treasure with her wrists roped together in front of her, the goblet set down'),
 ('otherworld', 'insects', 'Woman in a wax pod'): dict(name='Sleeper in a wax pod', look='a tall translucent yellow wax pod standing on end, the dim shape of a sleeping woman curled inside it', opened='the same tall wax pod split open down its front, hollow and empty'),
 ('ruins', 'insects', 'Herder milking a giant aphid'): dict(name='Herder with a giant aphid', look='a broad man in a leather apron kneeling beside a giant pale-green aphid, holding a clay jar under a drop of sweet honeydew, his back half turned', opened='the same broad man kneeling beside the giant aphid with his wrists roped together in front of him, the clay jar set down'),
 ('waterside', 'demons', 'Bather chained in the scalding tub'): dict(name='Prisoner by the scalding tub', look='a muscular man in a wet shirt sitting on the rim of a big iron tub of steaming water, iron cuffs on his wrists, head bowed and face hidden', opened='the same big iron tub of steaming water with open iron cuffs on its rim, nobody there'),
 ('waterside', 'demons', 'Pact-broker at her ledger'): dict(look='a woman in a red velvet coat sitting at a small iron table, a thick ledger open before her, a quill in her hand and a red candle burning, small horns in her dark hair', opened='the same woman sitting at the iron table with her wrists roped together in front of her, the ledger shut'),
}
if __name__ == '__main__':
    for (t, e, n), ch in FIX.items():
        f = os.path.join(HERE, 'curios/out', t, e + '.json'); d = json.load(open(f))
        c = next((c for c in d['curios'] if c['name'] == n), None)
        if not c: continue  # already applied
        c.update(ch); json.dump(d, open(f, 'w'), indent=2, ensure_ascii=False)
        # drop the refused sheet's prompt (and its sheets.json entry by name) so bulk.mjs rebuilds both
        raw = os.path.join(HERE, 'bulk', t, e, 'raw'); sj = os.path.join(raw, 'sheets.json')
        if os.path.exists(sj):
            sh = json.load(open(sj))
            for s in sh:
                if n in (s['top'], s['bottom']):
                    p = os.path.join(raw, s['id'] + '-prompt.txt')
                    if os.path.exists(p) and not os.path.exists(os.path.join(raw, s['id'] + '.png')): os.remove(p)
        print('fixed', t, e, n, '->', c['name'])
