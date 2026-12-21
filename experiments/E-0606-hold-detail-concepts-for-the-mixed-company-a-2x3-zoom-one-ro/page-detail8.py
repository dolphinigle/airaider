# E-0606: write the page's "Detail 8: each layer full size + worker placement" tab (samples/F*.jpg, A*.jpg). Usage: python3 page-detail8.py (edits E-0602's page/index.html in place)
import os, re
here = os.path.dirname(os.path.abspath(__file__))
page = os.path.join(here, '..', 'E-0602-base-screen-concept-art-redone-by-claude-on-the-codex-subscr', 'page', 'index.html')
PICS = [
  ('F1', '3. Room foreground', "The room foreground alone, full size, drawn in the room image's own 16:9 frame so it lays straight over it (checker = transparent, cut by the game's sprite key). Hung from the beams, each on a chain off the top edge: a lantern, a pulley block with a hoist hook, a rod of finished horseshoes and rings. Low along the floor's front: split firewood, a charcoal basket, a coal scuttle, a quench bucket, a pile of iron bars, a box of nails. The middle is left empty: the workers stand there. Haiku: 8/10, nothing of the room, people, arch or walkway, no text, crosses or fringe. Misses: the lantern's candle came lit (asked unlit)."),
  ('F1-over', '3. Room foreground over the room image', "The same layer laid over the room image (L3, accepted) with no moving or scaling. Haiku: the chains run up into the beams, the low pieces stand on the floor's front band, nothing floats, one scale. The pulley block hangs in front of the window, the room's focal point, and the horseshoe rod over the right shelf: in the game the foreground's pieces would be placed clear of the window."),
  ('F2', '4. Facade', "The facade alone, full size: the tier's dressed grey stone front shared by every room at T3 (pt 1846): a shallow segmental arch with a smooth keystone, solid stone corners, narrow piers (about 6% of the width each) with moulded capitals and chamfered bases; ivy on the left pier, an iron wall lantern on the right (pier variations, scene-art.md). The opening is transparent. Haiku: 8/10, a flattened arch not a half circle, no carving, text, crosses or fringe."),
  ('F2-over', '4. Facade over the room image', "The facade laid straight over the room image. Haiku: the room shows through cleanly, forge, window, bench and trough all in view; the facade covers only the beams' band at the top and a thin strip at each side. Its weak point: the flat arch is low, so from a distance its top band reads more as a lintel than an arch."),
  ('F3', '5. Stairs', "The T3 stair alone, full size: grey stone steps on one slim stringer whose underside curves up in a shallow arch, open underneath so the room behind shows (pt 1865), no landing or railing. Haiku: about 13 steps (asked 12), climbing left to right, no landing, wall or handrail; 7/10, the stringer's blocks a little repetitive."),
  ('F4', '6. Walkway with walkers', "The walkway alone, full size, with two walkers on it: grey flagstones with fallen leaves on top, a dressed stone front face, scroll-shaped corbels under it; cut flat at both edges to tile along a storey. The mixed company's walkers: the auburn-haired merc woman (as in the demo) and an orc thrall with iron wrist cuffs, barefoot, passing each other. No rail: that is the front layer. Haiku: 8/10; both clearly adult, the woman's chest covered; no text, crosses or fringe."),
  ('F5', '7. Decorations', "Six decorations a player places on the walkways, full size, on one base line: a potted palm, a spear rack held only by its base, an unlit iron brazier, a half-barrel of marigolds, a stone lion on a plain plinth, a blue pennant laced down a pole that ends in a knob (no crossbar, so no cross). Haiku: exactly six, none touching, no text or emblem, no glow; 8/10."),
  ('F6', '8. Rail', "The T3 rail alone, full size: a boot-high stone balustrade, vase-shaped balusters on a moulded plinth under a darker top rail, magenta-keyed gaps between the balusters, no posts, cut flat at both ends to tile. Haiku: 8/10, no breaks in the row, no text, crosses or fringe."),
  ('A1', 'Placement by the AI: two workers at the forge', "The designer (pt 1900): a room should show that the workers' places are decided by the AI, not fixed. The accepted Smithy with only two workers, both placed together at the forge end: the bellows thrall beside the forge and the dragonkin merc at his anvil right next to him; the middle and right of the floor are left empty, the workbench and the trough unused. The walker passes on the walkway. Haiku: three people as asked, all clearly adult, the rail covers no worker, no text or crosses; 6/10. Misses: the thrall's iron collar does not show."),
  ('A2', 'Placement by the AI: five workers, the most a room holds', "The same Smithy full, five workers (pt 1900: five is a room's maximum), each at a spot that suits their work, at two depths. At the back, by the furniture: the bellows thrall at the forge, an elf merc woman seated on a stool filing a blade at the window bench (she uses the room's own bench), a Nordic thrall woman quenching a blade at the trough. At the front, in the gaps between them: the dragonkin at his anvil and the orc thrall at his grindstone. The walker at the far left. Haiku: six people as asked, no one hides another's face or work, two depths read, all clearly adult, women's chests covered, no text or crosses; 6/10. Miss: the walker, nearest of all, came out smaller than the workers behind her."),
]
esc = lambda t: t.replace("\\", "\\\\").replace("'", "\\'")
s = open(page).read()
pics = '\n'.join(f"      {{ f: '{i}', t: '{esc(t)}', q: '{esc(q)}' }}," for i, t, q in PICS)
tab = f"""  {{
    id: 'detail-8', name: 'Detail 8: each layer full size + placement (mixed, T3)',
    pics: [
{pics}
    ],
    brief: ['Each remaining layer of the Smithy full size (pts 1878, 1900): room foreground, facade, stairs, walkway with walkers, decorations, rail; the room image (L3) and the workers (W6s) already have theirs', 'Each drawn alone on flat magenta and cut by the game\\'s sprite key; the room foreground and the facade in the room image\\'s own frame, so they lay straight over it', 'Worker placement decided by the AI, not fixed slots; up to five workers a room (pt 1900)', 'Claude\\'s: the two placement pictures are the same Smithy with two workers clustered and with five at two depths'],
    ask: ['Do the six layers read right, one by one?', 'Placement: do A1 and A2 show that the AI decides where workers stand? Two depths for a full room: right?'],
  }},
"""
anchor = "];\nconst $ = id"
s = re.sub(r"  \{\n    id: 'detail-8'.*?\n  \},\n", '', s, flags=re.S)
assert anchor in s
s = s.replace(anchor, tab + anchor, 1)
open(page, 'w').write(s)
print('detail-8 tab with', len(PICS))
