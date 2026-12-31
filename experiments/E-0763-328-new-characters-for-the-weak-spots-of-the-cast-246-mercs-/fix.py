"""Pictures of the full run with a real fault (Haiku twice, 31 December): what changes in their prompt, then they are drawn again.  python3 -B fix.py -> prompts/ID.txt, raw/draw-fix.txt; the first pictures go to raw/pics/out/.  Run it again after draw_all.py."""
import os; H = os.path.dirname(os.path.abspath(__file__)); BELLY = ('sculpted abs, strong shoulders', 'strong shoulders'); SCALE = lambda c: ('the skin never shows', f'from throat to waist the chest and belly are broad, overlapping {c} belly plates, ridged like a snake\'s')
ASIA = 'a clearly East Asian Chinese face with almond-shaped eyes, a low soft nose bridge and smooth high cheekbones; '
F = {
 # a cross came of itself: what stands there instead
 'catkin-man~throwing-5': [('on a temple roof among stone gargoyles', 'on the flat stone roof of a sun temple, carved sun discs on its towers, among stone gargoyles')],
 'westerner-man~elemental-5': [('before a mud-brick trading post on a dry, dusty plain', 'before a flat-roofed mud-brick trading post hung with coloured awnings, on a dry, dusty plain')],
 'westerner-man~spirit-unorthodox-5': [('lined with marble tombs', 'lined with ancient Roman marble tombs, square blocks with carved laurel wreaths and urns on top')],
 'westerner-man~two-handed-graceful-5': [('levelled at the pursuers', 'levelled at pursuers in plain brown padded coats')],
 'westerner-woman~draconic-5': [('at a lonely crossroads', 'at a lonely crossroads, only bare heath and one crooked tree beyond')],
 'westerner-woman~thrall-holy-3': [("in the thralls' walled burial yard, a huge chained gladiator backing away from an open grave", "in the thralls' walled burial yard of low grassy mounds with small round river stones on them, a huge chained gladiator backing away from an open grave")],
 'wolfkin-man~holy-5': [('ragged ivory choir vestment', 'ragged plain ivory choir vestment with a coral wave pattern along the hem')],
 'wolfkin-woman~spirit-unorthodox-5': [('behind a small stone burial hall', 'behind a small stone burial hall with a round domed roof and an ivy-grown urn on top')],
 'northerner-woman~holy-5': [("a huge knight's crashing axe", "a huge knight's crashing axe with a smooth, plain steel head")],
 'orc-man~blood-5': [('of an old infirmary', 'of an old infirmary, plain grey walls, bunches of dried herbs hanging from the rail')],
 'dragonkin-man~thrall-draconic-3': [('in a candlelit stone burial vault', 'in a candlelit stone burial vault, shelves of clay urns along its walls')],
 # age, dress
 'northerner-man~doctor-6': [('crowded with coughing patients', 'crowded with coughing patients, all of them old soldiers and grey-haired men and women, garlands of pine and dried oranges along its bare white walls')],
 'wolfkin-man~draconic-5': [('flushed round cheeks, a shaggy brown mop of hair', 'a long broad muzzle, a heavy jaw with a short brown beard, a shaggy brown mop of hair'), ('full round cheeks, soft thick arms', 'soft thick arms'), ('He is a grown adult with a mature adult face', 'He is a big, tall man in his forties with a mature adult face')],
 'wolfkin-woman~thrall-fae-3': [('collared thralls scrubbing steps', 'collared thralls in long brown wool smocks and headscarves scrubbing steps')],
 'southerner-woman~thrall-dark-3': [('dress covering chest and hips, one broad shoulder strap', 'dress, its thick cloth closed up to the collarbones and covering the whole chest and hips, one broad shoulder strap'), ('jagged high-thigh hem', 'jagged hem at mid-thigh')],
 # race
 'easterner-woman~animal-handling-6': [('tanned skin, short', ASIA + 'tanned skin, short'), ('short tousled sandy-brown hair', 'short tousled straight black hair'), ('tired grey-green eyes', 'tired narrow dark brown eyes')],
 'easterner-woman~smithing-6': [('fair skin deeply', ASIA + 'fair skin deeply'), ('auburn hair in big tousled curls slipping from a loose bun', 'straight glossy black hair slipping in long strands from a loose, high bun held by a wooden hairpin'), ('glassy warm brown eyes', 'glassy narrow dark brown eyes')],
 'orc-woman~throwing-5': [('an orc woman, with tusks; deep blue-green skin', 'an orc woman, with tusks; deep blue-green skin, two long polished ivory tusks rising from her lower jaw over the upper lip'), ('two slender polished tusks, long pointed ears', 'a strong wide jaw, short pointed ears')],
 'dragonkin-man~thrall-holy-3': [BELLY, SCALE('pale apricot'), ('plunging open over his bare chest to', 'open in a narrow slit over the apricot belly plates down to')],
 'dragonkin-man~thrall-magic-unorthodox-3': [BELLY, SCALE('pale lemon'), ('an open keyhole chest', 'an open keyhole over the lemon scales')],
 # the thing itself
 'easterner-man~thrall-two-handed-heavy-3': [('a huge iron-bound threshing flail, its beater stuck', 'a huge threshing flail: a long pole, a short iron chain at its end, and a thick iron-bound wooden beater swinging from the chain'), ('He tugs his huge flail out of the hole he smashed in the floorboards', 'He tugs at the long pole of his huge flail, the chain pulled taut, its beater stuck in the hole he smashed in the floorboards')],
 'orc-woman~lightning-5': [('into an open glass jar', 'into a wide open glass jar in her hand, its iron lid in her other hand')],
}
# the same in the rows (field, was, is), for join.py; the two Eastern women's are changed in rows/ already
ROWS = {
 'wolfkin-man/draconic-5': [('face', 'full round cheeks warm with a flush', 'a long broad muzzle, a heavy jaw with a short brown beard, cheeks warm with a flush'), ('bodyText', 'full round cheeks, ', '')],
 'southerner-woman/thrall-dark-3': [('clothes', 'one ripped charcoal sackcloth dress hanging from a single broad shoulder strap', 'one ripped charcoal sackcloth dress of thick cloth, closed up to the collarbones over chest and hips, with a single broad shoulder strap'), ('clothes', 'jagged high-thigh hem', 'jagged hem at mid-thigh')],
 'orc-woman/throwing-5': [('face', 'two slender, polished tusks', 'two long polished ivory tusks rising over the upper lip'), ('face', 'long pointed ears', 'a strong wide jaw, short pointed ears')],
 'dragonkin-man/thrall-holy-3': [('bodyText', 'a pale apricot chest and belly', 'broad ridged pale apricot belly plates from throat to waist')],
 'dragonkin-man/thrall-magic-unorthodox-3': [('bodyText', 'a pale lemon chest and belly', 'broad ridged pale lemon belly plates from throat to waist')],
 'easterner-man/thrall-two-handed-heavy-3': [('kit', 'its long wooden pole and heavy beater bound with iron', 'a long pole, a short iron chain and a thick iron-bound wooden beater swinging from it')],
 'wolfkin-man/holy-5': [('clothes', 'wide sleeves and hem', 'wide sleeves and hem, a coral wave pattern along the hem')],
}
if __name__ == '__main__':
    for i, L in F.items():
        f = f'{H}/prompts/{i}.txt'; t = open(f).read()
        for a, b in L:
            if b in t: continue
            assert t.count(a) == 1, (i, a, t.count(a)); t = t.replace(a, b)
        open(f, 'w').write(t); p, o = f'{H}/raw/pics/{i}.png', f'{H}/raw/pics/out/{i}.png'
        if os.path.exists(p) and not os.path.exists(o): os.rename(p, o)
    open(H + '/raw/draw-fix.txt', 'w').write('\n'.join(F) + '\n'); print(len(F))
