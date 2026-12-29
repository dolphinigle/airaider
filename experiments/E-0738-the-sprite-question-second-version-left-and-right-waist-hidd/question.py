"""The sprite question, second version (D-1103 point 3758). One Haiku call for each row of a sheet; question(k, ...) gives its words.
Asked with plain names (left and right in the picture, waist); old() turns the answer into the names tools/fx-read.py knows, new() turns the finished data back."""
WORKFX = {'sparks': 'metal on metal or stone', 'wood chips': 'an axe, saw or plane', 'stone chips': 'a pick or chisel', 'earth': 'digging, hoeing', 'splash': 'water or another liquid', 'flour': 'dough, powder, salt', 'steam': 'something hot or cooking', 'smoke': '', 'dust': 'sweeping, beating', 'embers': 'a stirred fire', 'feathers': '', 'leaves': 'plants, straw, hay', 'hair': 'fur, wool', 'snow': '', 'suds': 'soap, washing', 'sand': '', 'magic': 'a glow of magic', 'nothing': 'sewing, writing, reading, talking'}
HEAD = """This image shows {n} pictures of ONE character from a 2D side-view fantasy game, each in its own cell with its name above it ({names}). The character usually faces right; in some cells it is turned away, seated or upside down. The whole image is {W} x {H} pixels, with one ruler grid over all of it: a line every 50 pixels, numbered every 100 along the top (x) and the left edge (y). Give every point as [x, y] in whole PIXELS OF THE WHOLE IMAGE. LEFT and RIGHT always mean left and right IN THE PICTURE, never the character's own left and right.

{hint}For every cell give:
- "points", always all 13 of them: crown (the top of the skull with the hair on it, not of a hat, horns or ears), head (its centre), mouth, neck, chest (its centre), waist (the middle of the body where a belt would sit), shoulderL and shoulderR (the shoulder further left and the one further right), handL (the hand of the arm that starts at shoulderL, wherever it reaches), handR (the hand of the arm that starts at shoulderR), footL and footR (the middle of the sole of the foot further left and further right), ground (under the body, where it touches the ground; for one in the air, the ground straight below).
  Write "hidden" instead of [x, y] when you cannot see that place: another thing, an arm or the turned body is in front of it, or a hem covers the foot. Never guess a place you cannot see. Clothes worn on the spot itself do not hide it: a chest under a shirt is not hidden. ground is never hidden.
- "eyes": each eye you can see, open as [x, y], shut as [x, y, "shut"]; [] when none can be seen.
- "items": up to two things the character holds or strikes with, each {{"slot", "hand", "shape", and that shape's points}}. "slot": "main" or "off"; the same real thing keeps the same slot in every cell, also when the character has two alike. "hand": "L", "R" or "both", the hand (as handL, handR above) that holds it, "body" when it sits on the head, under an arm or in the teeth, "none" when it is in the air by itself. Shapes and their points:
  blade (sword, dagger, saw, scythe): grip, base (where the blade leaves the hilt), tip | haft (axe, hammer, mace, club, pick, a staff swung): grip, base (where the head starts on the handle), head (the far end of the head) | point (spear, rapier, needle, quill): grip, base (where the spearhead starts), tip | flexible (whip, chain, flail, vine, tentacle): grip, tip | launcher (bow, crossbow, gun, sling): grip, emit (where the shot leaves) | focus (staff, wand, orb, tome, holy symbol used for magic): grip, emit (where the magic leaves) | shield: face (its centre), rim (its front edge) | thrown (bomb, throwing knife, star): emit (the hand holding it, or the thing itself when it has just left the hand) | vessel (bottle, jug, pot, cup, ladle, lantern, horn, flute): grip, mouth (where it pours, smokes, shines or sounds) | flat (book, tray, basket, board, cloth, tongs and anything that fits no other shape): grip, end (its far end) | unarmed (the part of the body that hits, or an open casting hand): strike | natural (claw, jaws, horn, tail; a breath's mouth): strike | companion (an animal fighting beside the character): strike.
  unarmed and natural are only for the cells work, work-b, windup and attack; there somebody who fights with the body has it as "main". A tool used for work is an item too.
  When the lower end of a held thing (a staff, a sword, a shield) stands on the ground, it also gets "rests": [x, y], that end.
- A blade or flexible item also gets "glow": the part of it that would glow if it were enchanted, as circles [[x, y, r], ...], r the radius in pixels; together the circles cover that part and as little else as they can. 3 to 6 small circles in a line from the hilt to the tip, each about as wide as the blade. NEVER on the hilt or the hand.
- "behind": which of "handL", "handR", "main", "off" are drawn BEHIND the body, so that the body covers a part of them; [] if none.
- "loose": up to four hanging things that would swing (hair, a braid, a tail, a cape, a sash end, long ears, a wing, a chain, a lantern or keys hanging from the hand), each {{"name", "root": where it is attached, "end": its free end}}.
- "still": 3 to 8 points spread over whatever stands on the ground, leans, or holds the character up, and is NOT held (a boulder, a pot, a stool, a dummy, a statue, a beam it hangs from): its corners and centre; [] if there is none.
- "others": every OTHER being in the cell (a patient, a dog, a horse, a ghost or spirit, a flat dark silhouette), each {{"what", "box": [left, top, right, bottom]}}; [] if none. Never put the character's own points on one of them.
- "sources": only what the drawing itself shows burning, glowing, dripping or smoking (a flaming weapon, glowing eyes, a lantern, a glowing collar, a pipe's smoke), each {{"type", "x", "y", "w", "h", "color", "strength"}}: x/y its centre and w/h its size in pixels, color a hex code like "#ff8a30", strength 1 faint, 2 normal or 3 bright, and a type from: {types}. Most cells have none. Plain metal, cloth and skin are not sources.
"""
SWING = """- In the cell {b} every blade, haft, point, flexible, unarmed, natural or companion item also gets "swing": where its tip (or head or strike point) was HALFWAY through the motion that starts in {a} and ends in {b}.
"""
WORK = """- In the cells angry, work and work-b also "contact": the spot where the work itself happens in that cell, where the tool, the hand or the liquid touches what is worked on (the hot iron under the hammer, the notch in the log, the dough under the palms): {{"at": [x, y], "flies": what would fly up or drip from there, one of: {flies}; or "other: " and one word}}. In angry: where something is struck, crushed or snapped. null when nothing is touched in that cell, as with a raised hammer.
"""
SHOT = """- In the cell attack also "leaves": where something leaves the character through the air in this attack, up to two spots [[x, y], ...]: the front of the bow or gun, the open hand that has just thrown, the hand, staff tip or mouth that a spell or breath comes out of. Not the thing already flying, but the place it left. [] for an attack that hits with a weapon or the body.
"""
TOP = """
At the top level, beside "cells", also give:
- "wrong": something plainly drawn wrong, in a few words with its cell (a third arm, two heads, a limb cut off at a straight edge); "" when nothing is.
"""
PAIR = """- "stay": the game shows {a} and then {b} in the same place, and the person must not jump. Name the one part of the body that does not move in this act (a planted foot, else the seat, knees, hips or hands) and mark the middle of exactly that same part in both pictures: {{"part": "right foot", "{a}": [x, y], "{b}": [x, y], "travels": false}}; "travels" is true only when BOTH feet leave their place.
- "sameHand": true when the main item is held by the same hand of the same person in {a} and in {b}, false when it has changed hands, null when no hand holds it.
"""
CELL = '{{"cell": "%s", "points": {{"crown": [815, 420], "waist": [800, 600], "footL": "hidden", "ground": [790, 702]}}, "eyes": [[820, 455]], "items": [{{"slot": "main", "hand": "R", "shape": "haft", "grip": [850, 560], "base": [930, 580], "head": [960, 590], "glow": [[945, 585, 24]]%s}}], "behind": [], "loose": [], "still": [], "others": [], "sources": []%s}}'
THING = """- "thing": the thing worked at that stands still between work and work-b (an anvil, a pot, a table, a log): the middle of its foot, exactly the same spot in both pictures: {{"name": "anvil", "work": [x, y], "work-b": [x, y]}}; null when there is none.
"""
PAIRS = {1: ('work', 'work-b'), 2: ('windup', 'attack')}
def question(k, roles, size, types, hint=''):
    p = PAIRS.get(k); q = HEAD; ex = CELL % (roles[-1] if k != 1 else 'work-b', ', "swing": [930, 440]' if k == 2 else '', {0: '', 1: ', "contact": {{"at": [955, 600], "flies": "sparks"}}', 2: ', "leaves": []'}[k])
    if k == 2: q += SWING.replace('{a}', p[0]).replace('{b}', p[1])
    q += {0: '', 1: WORK, 2: SHOT}[k] + TOP + (PAIR.replace('{a}', p[0]).replace('{b}', p[1]) if p else '') + (THING if k == 1 else '')
    top = ', "wrong": ""' + (', "stay": {{"part": "right foot", "%s": [410, 700], "%s": [805, 700], "travels": false}}, "sameHand": true' % p if p else '') + (', "thing": {{"name": "anvil", "work": [500, 698], "work-b": [960, 698]}}' if k == 1 else '')
    q += '\nAnswer with only JSON: {{"cells": [' + ex + ']' + top + '}}, written compactly: no line breaks, no spaces, whole numbers.'
    return q.format(n=len(roles), names=', '.join(roles), W=size[0], H=size[1], types=', '.join(f'{a} ({b})' for a, b in types.items() if a != 'sleep'), flies=', '.join(f'{a} ({b})' if b else a for a, b in WORKFX.items()), hint=f'What this character is: {hint}\n\n' if hint else '')

# ---------- the names: asked and handed over as NEW, worked on as OLD
OLD = {'waist': 'belt', 'handR': 'handF', 'handL': 'handB', 'shoulderR': 'shoulderF', 'shoulderL': 'shoulderB'}; NEW = {v: k for k, v in OLD.items()}
def old(c):
    """a cell's answer with the old names; "hidden" ones apart, and left/right put right when Haiku mixed the shoulders up"""
    p = {k: v for k, v in (c.get('points') or {}).items()}; xy = lambda v: isinstance(v, list) and len(v) == 2
    if xy(p.get('shoulderL')) and xy(p.get('shoulderR')) and p['shoulderL'][0] > p['shoulderR'][0]:
        for a, b in (('shoulderL', 'shoulderR'), ('handL', 'handR')): p[a], p[b] = p.get(b), p.get(a)
        t = {'handL': 'handR', 'handR': 'handL'}; c = {**c, 'behind': [t.get(z, z) for z in c.get('behind') or []], 'items': [{**i, 'hand': {'L': 'R', 'R': 'L'}.get(i.get('hand'), i.get('hand'))} for i in c.get('items') or [] if isinstance(i, dict)]}
    c = {**c, 'items': [{**i, 'emit': i.get('mouth')} if i.get('shape') == 'vessel' else {**i, 'tip': i.get('end')} if i.get('shape') == 'flat' else i for i in c.get('items') or [] if isinstance(i, dict)]}
    return {**c, 'points': {OLD.get(k, k): v for k, v in p.items() if xy(v)}, 'hid': [OLD.get(k, k) for k, v in p.items() if v == 'hidden' and k != 'ground']}
def new(f):
    f['points'] = {NEW.get(k, k): v for k, v in f['points'].items()}; f['how'] = {NEW.get(k, k): v for k, v in f['how'].items()}; f['hidden'] = [NEW.get(k, k) for k in f['hidden']]; f['guess'] = {NEW.get(k, k): v for k, v in f.get('guess', {}).items()}; return f
