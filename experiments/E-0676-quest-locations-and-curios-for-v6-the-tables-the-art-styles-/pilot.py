#!/usr/bin/env python3
"""E-0676 round 10: the pilot's prompts (The spider caves). `python3 pilot.py` writes prompts/caves-r1..3 (rooms), caves-c1 (two curios, each before and after), caves-w1 (one wide curio, before and after).
The words about each thing are written here by hand from its row in concepts.py; the code adds only the shared lines; the shared lighting line stays whole, with the light of this place after it (the designer: "just remove that line", on "Bright enough to see every corner")."""
import json, os
V = '../../v5/src/unitart/'; I = json.load(open(V + 'illustration-style.json')); S = json.load(open(V + 'sprite-prompt.json'))['style']
ROOMS = {
 'caves-r1': ('The mouth of a spider cave, seen from just inside. A curtain of thick old grey webs hangs from the rock and closes half of the wide opening. Through the other half there is open sky, a low green hill, and bright daylight falling on the cave walls.', 'bare flat rock', True, 'a dim cave, lit by the plain daylight outside'),
 'caves-r2': ('A high cave where giant spiders keep what they catch. White silk cocoons of every size hang on long threads from the roof, some as small as a bucket, some as big as a horse, and thick webs stretch between the rock pillars. Pale light falls through a crack high above.', 'smooth grey stone', False, 'a dim cave, its far corners in deep shadow'),
 'caves-r3': ('A round cave where giant spiders lay their eggs. Pale egg sacs, as big as barrels and glowing softly from within, are packed into every hollow of the walls from the floor to the roof, held in place by thick white silk.', 'flat stone under a few thin webs', False, 'a dim cave, lit by the soft glow of the egg sacs, its far corners in deep shadow')}
ROOMS |= {
 'fest-r1': ('A round village green in the middle of a summer festival. A tall maypole stands on it, wrapped in flowers, with long coloured ribbons hanging from its top. Behind it is a ring of thatched cottages hung with garlands, and green hills beyond.', 'short green grass', True, 'a warm summer afternoon'),
 'fest-r2': ('A narrow village street on the day of the spirits\' festival. Its old houses have white plaster walls, dark timber beams, thatched roofs and flower garlands, like an old English village. Every doorstep is covered with gifts for the spirits: bowls of fruit, loaves of bread, candles, flowers and little carved wooden hares and owls.', 'worn cobblestones', True, 'late afternoon, the street half in shadow'),
 'fest-r3': ('The inside of a big old timber barn, made ready for the village feast. Long tables with white cloths, bread and jugs stand along the back wall, hay bales are stacked at the sides, and strings of paper lanterns and flowers hang under the high roof.', 'swept floorboards', False, 'lantern light and a little daylight from the open doors, the rafters in shadow')}
def room(look, ground, sky, light): return '\n\n'.join([
 'Draw a 16:9 landscape background painting for a 2D fantasy game. It stands empty, ready for the game to put its small characters on it.',
 f'The place: {look} Make it richly detailed: the things named are only a few of them.',
 f"The view: level and from the side, as in a side-scrolling game. The ground is {ground}, open, flat and level. It fills the whole bottom quarter of the picture, from the left edge to the right edge and down to the bottom edge. Everything that stands in this place is behind it, further back.\nSize: a grown person standing on that ground would be nearly half of the picture's height, and {'the cave is' if 'cave' in look else 'buildings and trees are' if sky else 'the barn is'} far taller than that.",
 'There are no people and no animals in the picture.',
 '\n'.join([I['rendering'], 'Setting: Textured materials and layered depth.', I['lighting'][:-1] + ': ' + light + '.']),
 'The sky is left fully transparent, with crisp clean edges and no haze or clouds; everything else is fully solid.' if sky else 'Background: opaque, painted edge to edge.',
 'No text, letters or numbers anywhere.'])
MAN = 'a broad, muscular adult man with a short brown beard and messy brown hair, in a torn open shirt'
SHEETS = {
 'caves-c1': (['Top row, a man in a cocoon.\nLeft: ' + MAN + ', sitting on the ground with his legs out in front of him, wrapped tightly in thick white spider silk from his feet up to his chest, his arms inside it. His face is free and worried.\nRight: the same man sitting in the same place, free and smiling, rubbing one wrist, with torn white silk lying around him.',
   'Bottom row, a webbed treasure chest, as high as a person\'s waist.\nLeft: an old wooden treasure chest with iron bands and a big iron lock, closed, wrapped in thick white spider webs.\nRight: the same chest with its lid open and nothing inside, its lock gone and the webs hanging in rags.'], True),
 'caves-w1': (['A wall of web, a little taller than a person and wider than it is tall.\nLeft: two tall grey rocks standing apart, with one thick white spider web stretched between them, so dense that nobody could pass.\nRight: the same two rocks in the same places with the way between them open, and only a few rags of web hanging from them.'], False)}
SHEETS |= {
 'fest-c1': (['Top row, a village wrestler.\nLeft: a big, broad, muscular adult man with a red-brown beard and tied-back hair, bare-chested, in green linen trousers with a wide leather belt and a crown of flowers on his head. He stands with his arms folded and his chin up, waiting for somebody worth fighting.\nRight: the same man standing in the same place with a wide grin, one hand holding the strap of a packed travel bag over his shoulder.',
   'Bottom row, a chanting shaman.\nLeft: an adult woman, curvy and fit, with long dark hair, in a cloak of green moss over a laced deerskin dress, with a headdress of small antlers and leaves. She stands with a carved wooden rattle raised high in one hand and her mouth open in a chant, her eyes angry.\nRight: the same woman standing in the same place, quiet and calm, the rattle hanging low in one hand and her other hand on her heart.'], True),
 'fest-w1': (['A great spirit stag, half again as tall as a person at the shoulder. Its body is made of green moss, leaves and twisted roots, with a pale golden light showing between them, and its wide antlers are living branches. It has the long, gentle face of a red deer, exactly the same face in both pictures.\nLeft: the stag threatens, its head low and its antlers pointed forward, its eyes burning orange.\nRight: the same stag in the same place stands calm, its head high and its eyes soft gold, with small white flowers open all along its antlers.'], False)}
def sheet(rows, person): return '\n\n'.join(x for x in [
 ('Draw four separate game props on one square sheet, in two rows of two. The two in a row are' if len(rows) == 2 else 'Draw two separate game props side by side on one wide sheet. They are') + ' the same thing at the same size, seen from the same side: on the left as it is found, on the right after a hero has dealt with it.',
 *rows,
 'Each is seen level and from the side, ' + ('people on their own two feet with nothing under them, no grass, stone or stand' if person and 'chest' not in rows[-1] else 'standing on its own base') + ', with its front turned towards the left. Each is one single joined piece with a clean outer edge and wide empty space all around it, and none touches another or the edge of the sheet.',
 f"Style: {S['rendering']}" + (f"\nPeople: {S['proportions']}" if person else ''),
 'No text, letters or numbers anywhere.', 'Background: fully transparent, with no ground and no shadow under the props.'] if x)
if __name__ == '__main__':
    os.makedirs('prompts', exist_ok=True)
    for k, v in ROOMS.items(): open(f'prompts/{k}.txt', 'w').write(room(*v))
    for k, v in SHEETS.items(): open(f'prompts/{k}.txt', 'w').write(sheet(*v))
