# E-0559 round 2 (D-1103 point 1695): restraints that show off the body; a smith chained to the forge mid-work.
import sys; sys.path.insert(0,'.'); from write2 import prompt
U={
'r5-smith-forge':dict(out='a scorched hide smith\'s apron over a bare chest, rolled wool trousers, wrapped shins, bare feet.',
 res='Restraints (heavy): a thick iron chain runs from a ring bolted into the brick forge to an iron fetter on his left ankle; wide iron cuffs grip both forearms, biting into the muscle as he swings; a loose iron collar rests low on the collarbones. Draw each worn piece clearly on the full figure.',
 kit='a heavy cross-peen smithing hammer and long tongs holding a glowing sword blade.',
 sub='an attractive Northern man, a thrall smith: Nordic features, fair skin flushed with heat, a short copper beard and shaved sides with a braid on top; a massively muscular adult man with a wide chest, thick shoulders and heavy arms, sweat shining on his chest and arms; personality: proud of hard work, stubborn; once a village smith, now the company\'s chained smith; a small iron horseshoe charm on a cord at his wrist; color scheme: soot black, ember orange and undyed hide.',
 pose='mid-swing at the anvil beside the forge, hammer raised high over his shoulder at the top of the blow, the glowing blade held flat on the anvil with the tongs, every muscle of his back, chest and arms tensed, the ankle chain pulled taut across the floor to the forge ring, sparks rising',
 f=['a focused, level stare','a proud grin through the sweat','a hard scowl of effort','eyes wide, brows shooting up'],
 set='a cramped company forge of soot-blackened red brick, the forge mouth glowing white-orange, an iron ring set in the brick with the chain running from it, racks of tongs and half-finished blades, coal dust and sparks in the air, firelight from below.'),
'r6-orc-harness':dict(out='a torn linen binding wrapped across the chest, a short split hide skirt over fitted shorts, wrapped forearms, bare feet.',
 res='Restraints (heavy): an iron chain harness crosses her back and chest in an X, pulled tight over her shoulders and framing her strong shoulders and arms; heavy iron bands lock round both upper arms over the flexed biceps; iron fetters join her ankles with a short chain. Draw each worn piece clearly on the full figure.',
 kit='a thick hauling rope over one shoulder.',
 sub='an attractive orc woman, a thrall hauler: green skin, small tusks, a long black braid; a tall, powerfully muscular adult woman with broad shoulders, strong arms and thighs; fierce green eyes, a scar through one eyebrow; personality: defiant and tireless; once a raider captain, now hauling barges; a bone ring braided into her hair; color scheme: undyed linen, faded rust and iron grey.',
 pose='she leans her whole weight forward into the hauling rope over her shoulder, dragging a barge up a river slipway, one foot braced on a stone, the chain harness pulled tight across her straining back and shoulders, arms and thighs flexed hard, jaw set',
 f=['a cold, steady glare','a fierce, mocking grin','a snarl of effort','eyes flying wide, rope slipping'],
 set='a river slipway of wet granite slabs at grey dawn, a heavy wooden barge half out of the brown water, ropes and rollers, mist over the far bank, gulls.'),
'r7-catkin-capstan':dict(out='torn canvas trousers rolled to the knee, a cloth belt, bare furry chest and feet; a plain opening at the back keeps the tail clear.',
 res='Restraints (middle): a chain loops round each shoulder and through each armpit to a ring between the shoulder blades, pulled tight across his broad furry chest; iron manacles on both wrists joined by a short chain that drapes between his forearms. Draw each worn piece clearly on the full figure.',
 kit='the spoke of a ship\'s capstan.',
 sub='an attractive catkin man, an anthro tiger man with a tiger\'s head, orange and black striped fur over the whole body, a white chest and muzzle, a long striped tail; a massively muscular adult man with a wide chest and thick arms; amber eyes; personality: cheerful survivor, steady; once a ferry captain, now turning the capstan on a war galley; a small brass compass charm tied in his ear fur; color scheme: sailcloth white, faded blue and tar black.',
 pose='he drives forward against the capstan spoke with his chest and both hands, legs braced wide on the deck, the shoulder chains drawn taut across his heaving chest, the wrist chain swinging, grinning through the effort',
 view=', so his muzzle shows clearly', f=['a calm, friendly look','a broad toothy grin','a hard, narrowed glare','ears straight up, eyes huge'],
 set='the deck of a war galley at sea under a bright noon sky, a heavy wooden capstan with its rope running out to a lowered anchor, spray over the rail, coiled lines and a tarred mast behind.'),
'r8-elf-stair':dict(out='a torn sleeveless tunic tied open at the chest, patched trousers, wrapped feet.',
 res='Restraints (heavy): a wooden neck-and-wrist yoke rests across the back of his shoulders, both wrists locked beside his head so his arms stay raised and flexed; a chain runs from the yoke down his back to iron fetters on his ankles. Draw each worn piece clearly on the full figure.',
 kit='a heavy cut stone block balanced on the yoke across his shoulders.',
 sub='an attractive elf man, a thrall mason: pointed ears, pale skin, long silver hair tied back; a lean but strongly muscled adult man with defined arms, shoulders and abs; grey eyes; personality: captured noble, cold and proud; once a temple architect; a silver leaf pin on his torn collar; color scheme: undyed linen, washed teal and bone.',
 pose='he climbs a steep stone stair step by step under the block on his yoke, one foot on the next step, arms raised and locked by the yoke, every muscle of his arms, shoulders and stomach standing out, chin up in cold pride',
 f=['a cold, distant look','a thin, superior smile','a hard, contemptuous glare','eyes widening, ears twitching up'],
 set='a half-built white limestone tower on a cliff in late afternoon sun, wooden scaffolding and a treadwheel crane, blocks stacked on the stair, a long drop to a green valley behind.'),
}
for k,u in U.items(): open(f'prompts/{k}.txt','w').write(prompt(u))
print(len(U))
