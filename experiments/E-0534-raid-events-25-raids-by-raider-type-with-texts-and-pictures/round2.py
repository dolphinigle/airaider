# E-0534 round 2 (2026-12-16). The designer on round 1: "for raiders at the gate, the direction feels wrong. do NOT always show the fort, vary
# it. for example, say a bandit attacking. can just make an art of the bandits rampaging. things like that". So a raid event is now about the
# RAIDERS, out in the world, doing what they do before they reach the company; the fort is one place among many (none of the ten below).
# IDEAS: the 25 events, one line each. PILOT: ten of them written out and drawn first (two a raider type), for the designer's word.
# python3 round2.py -> prompts-r2/<ID>.txt (E-0516's prompt form). Draw: in E-0516 pics/, PROMPTS=<here>/prompts-r2 ./draw.sh <ID>.
import json, os, re
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(os.path.join(here, '..', '..'))

IDEAS = {
  'Bandits': ['They burn a farm at night', 'They rob a coach on a forest road', 'They wreck a roadside tavern', 'They board a river barge', 'They split the loot in a cave and pick the next target'],
  'Slavers': ['They net a fishing village at dawn', 'Their cage wagons cross a snowy pass', 'They hunt runaways through a marsh with hounds', 'A slaver brags at a desert market', 'They leave a village empty, doors swinging'],
  'Soldiers': ['They charge across a stone bridge', 'They sack a town granary', 'They haul a siege engine through the mud', 'They drink and plan in camp at night', 'They march straight through a ripe wheat field'],
  'Tribesmen': ['They storm down a hill with spears', 'They dance around a war fire', 'They come down a misty river in canoes', 'A shaman calls a storm on a sea cliff', 'They drive off a stolen herd at full gallop'],
  'Beasts': ['Wolves run through a snowy market street', 'A giant boar smashes through a vineyard', 'A bear tears open a windmill', 'A white wolf leads the pack over a moonlit ridge', 'Beasts overrun a hunters\' camp in the rain'],
}
# id, raiders, the idea's number, tone, who, title, news line, scene
PILOT = [
  ('R2-01', 'Bandits', 1, 'hot', 'm', 'The Burning Farm',
   'Bandits burned the Hollin farm to the ground last night and danced in the yard while the barn came down. They rode off in our direction.',
   "Night on a hill farm, the barn roaring with fire behind them: a broad, scarred bandit with a shaved head and an open leather vest strides toward us through the sparks, torch held high, mouth wide in a wild shout; beside him a lean wolf-headed anthro bandit kicks a gate off its hinges, teeth bared. Chickens scatter between their boots, burning straw drifts past, and a dark line of hills shows under a red sky."),
  ('R2-02', 'Bandits', 2, 'hot', 'mixed', 'The Forest Road',
   'A gang of bandits stopped the mail coach in the old forest and took everything but the wheels. The driver says they asked the way to our fort.',
   "Late sun slanting through tall pines onto a rutted forest road where a coach leans in the ditch, trunks burst open: a bandit woman with a wild red braid and a cropped leather jacket sits astride the coach roof, crossbow on her knee, smirking down; below her a big tusked green orc man holds a frightened merchant up by the collar, nose to nose, scowling. Letters and silk scarves blow across the ferns."),
  ('R2-03', 'Slavers', 1, 'middle', 'mixed', 'Nets at Dawn',
   'Slavers fell on the fishing village at Reed Bay before sunrise, nets in hand. Those who got away say the cages still had room.',
   "Pink dawn mist over a shallow bay with stilt houses: a tall slaver woman with small curved horns and a long dark coat stands in the bow of a flat boat, one arm thrown out, giving the order with cold eyes; a heavy bearded slaver man wades ahead through the knee-deep water, swinging a weighted net that opens in the air above a running fisherman. Gulls burst up, baskets float, lanterns still burn on the jetty."),
  ('R2-04', 'Slavers', 2, 'middle', 'f', 'The Cage Wagons',
   'Slavers brought six cage wagons over the high pass in the snow, all of them empty. Nobody drags empty cages over a mountain without a plan.',
   "Driving snow on a narrow mountain pass, blue shadow and a low white sun: a slaver woman in a fur-collared coat and tall boots hauls on the reins of a shaggy ox, shouting over the wind, snow in her black hair; behind her a second slaver, a pale elf woman with a whip coiled at her hip, braces her shoulder against a wagon of empty iron cages at the edge of the drop, teeth gritted. More wagons fade into the white."),
  ('R2-05', 'Soldiers', 1, 'hot', 'm', 'The Bridge',
   'A company of raiding soldiers broke the town militia on the stone bridge in one charge. They have no banner, and the road from there leads here.',
   "Grey morning over a wide river, an old stone bridge slick with rain: a charge at full tilt straight toward us, the front man a handsome, hard-faced soldier in a battered breastplate and bare muscled arms, sword back for the swing, roaring; at his shoulder a scaled dragon anthro in a dented helmet rams a tall shield into a splintering barricade. Broken carts fly apart, the water foams below, pikes rise behind them in the spray."),
  ('R2-06', 'Soldiers', 4, 'middle', 'f', 'Camp at Night',
   'Deserters turned raiders are camped two valleys over, drinking and sharpening swords. Their captain was seen pointing at our hills.',
   "A soldiers' camp under the stars, a low fire throwing warm light on canvas tents: a dark-skinned captain with close-cropped hair sits on a drum, leaning forward, one boot up, her finger pointing off into the night with a slow, hungry look; across the fire a blonde soldier in a loose shirt stops mid-drink and stares where she points, a whetstone forgotten in her lap. Helmets hang on a spear rack, sparks climb, hills stand black behind."),
  ('R2-07', 'Tribesmen', 1, 'hot', 'mixed', 'Down the Hill',
   'Hill tribes came down on the shepherds of the east slope, hundreds of spears all at once. The shepherds ran, and the spears kept coming.',
   "Golden evening on a steep grassy hillside, storm clouds piling up behind: a tribal warrior woman leaps off a boulder at the head of the charge, spear raised, white war paint across her eyes, screaming; a huge bare-chested warrior with feathers in his long hair pounds down beside her, axe over his head, eyes wide. Grass and stones fly under their feet, and a ragged wave of spears pours over the crest behind them."),
  ('R2-08', 'Tribesmen', 2, 'hot', 'mixed', 'The War Fire',
   'The tribes lit a war fire on Bald Hill and danced around it until morning. The old folk say it burns only when a raid has been chosen.',
   "Deep night on a bare hilltop, one enormous bonfire: a tribal woman with bone beads in her black braids spins at the front of the dance, arms flung wide, firelight sliding over painted skin, eyes shut, lost in it; a cat-headed anthro warrior with a spotted coat stamps opposite her, spear lifted, howling at the sky. Drummers are shadows behind the flames, sparks pour upward into the stars, masks hang from tall poles."),
  ('R2-09', 'Beasts', 1, 'slice', 'mixed', 'Wolves in the Market',
   'A wolf pack ran straight through the market at Oxley in the middle of the day. Whatever is driving them out of the hills, they are hungry and coming this way.',
   "Cold noon in a snowy village market, striped awnings sagging with snow: a huge grey wolf lands in the middle of a butcher's stall, sausages flying, jaws wide; more wolves stream between the stalls behind it. A round-faced butcher in an apron topples backward with his arms up, mouth open, and an old woman on a doorstep swings a broom at a wolf's nose, furious. Cabbages roll through the snow, a bell rope swings."),
  ('R2-10', 'Beasts', 2, 'slice', 'mixed', 'The Big Tusker',
   'A boar the size of a cart tore through the vineyards at harvest and chased the pickers up the trees. It left a trail pointing our way.',
   "Bright autumn afternoon in a hillside vineyard, rows of red and gold leaves: a monstrous bristling boar with chipped yellow tusks bursts through a trellis toward us, posts and grapes exploding around its shoulders, one small furious eye on us; a young grape picker dives out of its way, hat flying, basket in the air, and a woman already halfway up an olive tree looks down in horror. Purple juice splashes across the stones."),
]
GLINE = {'m': ' Only men.', 'f': ' Only women.', 'mixed': ' Men and women.'}
PEOPLE = {}


def main():
    pa = open(os.path.join(root, 'experiments', 'E-0516-event-concepts-the-full-list-2-000-by-family-with-variations', 'pics', 'prompts_all.py')).read()
    ns = {n: json.loads(re.search(rf'^{n} = (".*")$', pa, re.M).group(1)) for n in ('FRAME', 'SLICE', 'MIDDLE', 'HOT', 'STYLE', 'STYLE_REF', 'BEAST_RULE')}
    people = {'slice': ns['SLICE'].replace(' A cosy, homely or funny everyday moment.', ''),  # a raid is no homely moment
              'middle': 'Every person is a hot, very attractive adult like the cast of a popular modern gacha game, in practical outfits that show a little skin.', 'hot': ns['HOT']}
    os.makedirs(os.path.join(here, 'prompts-r2'), exist_ok=True)
    for id_, raiders, n, tone, who, title, news, scene in PILOT:
        w, s = len(news.split()), len(scene.split())
        assert 15 <= w <= 35 and not re.search(r'\d', news), (id_, w)
        assert 50 <= s <= 95, (id_, s)
        open(os.path.join(here, 'prompts-r2', id_ + '.txt'), 'w').write('\n\n'.join([ns['FRAME'], scene + GLINE[who], ns['BEAST_RULE'], people[tone], ns['STYLE'], ns['STYLE_REF']]) + '\n')
    assert all(len(v) == 5 for v in IDEAS.values())
    print(len(PILOT), 'prompts')


if __name__ == '__main__':
    main()
