# Round 9: tiles as little workable places, v5's recipe (E-0597, E-0205) drawn larger for v6. Writes prompts/r9-tiles-*.txt and raw/refs/v5-tiles-*.jpg
import json, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../..'); SP = json.load(open(f'{R}/v5/src/unitart/sprite-prompt.json'))['style']
T = {
 'farm': ('a farm', 'rich brown tilled soil, running to every edge', {
  'vegetables': 'a vegetable field: neat rows of fat round green cabbages and leafy carrot tops with bright orange shoulders showing',
  'grain': 'a wheat field: thick rows of ripe golden wheat, one tied sheaf lying on them',
  'flax': 'a flax field: dense rows of small bright blue flowers on thin green stems',
  'fruit': 'a tiny orchard: four round leafy apple trees seen from above, full of big red apples, on short green grass, a basket of apples between them',
  'flowers': 'a flower field: stripes of red, pink and yellow tulips',
  'smokeleaf': 'a tobacco field: rows of big plants with broad flat olive-green leaves spread like stars',
  'mandrake': 'a mandrake field: rows of dark purple-leaved plants, some pale roots with sleepy little faces peeking out of the soil',
  'empty': 'an empty field: only freshly raked brown furrows, a small wooden rake lying across one corner'}),
 'smithy': ('a smithy', 'dark sooty stone flags, running to every edge', {
  'iron': 'a small round brick smelting furnace full of glowing orange molten iron, pouring into a row of ingot moulds, dark iron ingots stacked beside it',
  'iron-tools': 'a stout brown wooden workbench with a big iron hammer, an axe and a saw laid out on it, a small anvil beside it',
  'chains': 'an iron anvil with a glowing orange chain link on it, a long chain of very big iron links coiled around it on the floor, a purple cloth under the coil',
  'cages': 'a half-built square iron cage with thick bars standing on a green cloth, a bundle of iron bars and a hammer beside it',
  'armaments': 'a round grindstone throwing sparks, with a broad iron sword on it, a red round shield and a red sword rack beside it',
  'steel': 'a stone crucible furnace glowing blue-white, a neat stack of bright silver steel bars filling the front',
  'steel-tools': 'a teal-painted workbench with a bright steel pickaxe, a wrench and a pair of tongs laid out on it',
  'armour': 'a wooden armour stand holding a big polished golden-trimmed breastplate, a helmet and gauntlets on the bench beside it',
  'machinery': 'a workbench covered by three big interlocking brass gears, a copper spring and a wrench beside them',
  'fine-armaments': 'a royal blue velvet table with one ornate golden-hilted sword on it, a blue gem and a small gold hammer beside it',
  'empty': 'a cold empty work space: bare stone flags, only an unlit little brick hearth with grey ash in one corner'})}
S = {'farm-1': ['vegetables', 'grain', 'flax', 'fruit'], 'farm-2': ['flowers', 'smokeleaf', 'mandrake', 'empty'], 'smithy-1': ['iron', 'iron-tools', 'chains', 'cages'], 'smithy-2': ['armaments', 'steel', 'steel-tools', 'armour'], 'smithy-3': ['machinery', 'fine-armaments', 'empty', 'iron']}
W = ('top left', 'top right', 'bottom left', 'bottom right')
for b, (_, _, L) in T.items():
    g = [k for k in L if os.path.exists(f'{R}/v5/public/img/tiles/{b}-{k}.jpg')]; im = Image.new('RGB', (4 * 335, 335 * -(-len(g) // 4)), (30, 22, 16))
    for i, k in enumerate(g): im.paste(Image.open(f'{R}/v5/public/img/tiles/{b}-{k}.jpg').resize((325, 325)), (i % 4 * 335 + 5, i // 4 * 335 + 5))
    im.save(f'{H}/raw/refs/v5-tiles-{b}.jpg', quality=93); print(b, g)
for s, gs in S.items():
    b = s.split('-')[0]; place, ground, L = T[b]
    open(f'{H}/prompts/r9-tiles-{s}.txt', 'w').write(f"""Four separate square work-plot tiles for a fantasy management game, one for each good {place} makes, in one square picture.

The attached picture shows the game's earlier tiles: take from it the view from above and the cute, toy-like way each tile is a little place of work. Draw new ones, richer and crisper.

Layout: exactly four equal square panels in a clean 2 x 2 grid, with a straight thin flat black gutter between them and around them.
View: every panel is seen from above, a small patch of {ground} of its panel, holding one {'field' if b == 'farm' else 'work station'} that fills the panel, ready for someone to step in and work. No walls, no frame inside a panel.

{chr(10).join(f'{W[i].capitalize()}: {L[g]}.' for i, g in enumerate(gs))}

The shapes are few, big, round and chunky, so each panel is told apart by its shape and main colour even at 70 pixels wide. All four share the same angle, scale and light. No people.

{SP['rendering']} Bright warm light, cheerful.

No text, letters or numbers anywhere.

Background: opaque, painted to every edge.
""")
