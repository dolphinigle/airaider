import fs from 'node:fs'
const json=name=>JSON.parse(fs.readFileSync('../../v5/src/unitart/'+name+'.json'))
const {rendering,characters,setting,lighting}=json('illustration-style')
const mini=json('sprite-prompt').style
const party='Three adult mercs in a single horizontal file facing RIGHT. From left to right: a blonde elf sorceress in green leaves and violet silk carrying a gold acorn charm, a burly smith with a braided copper beard, grey shirt, leather apron and hammer, then Blidger, a broad grey anthro wolf man with black hair, dark cape, brown harness and iron greatsword. Distinct faces, gaps between silhouettes.'
const place='The Sky Isles. Floating basalt islands with gold seams, huge bronze suspension chains, wind-torn scarlet kite cloth and a sea of clouds below. Sparse falling ash.'
const fight='One horizontal battle line. A slim green health bar and narrow amber timer above each merc, red health bars above foes. A clear gap between the two sides.'
const ground='Side-on 2D RPG gameplay view, level with the figures. A wide stage with a level path across the lower third, foreground corners, layered midground and distant scenery. Full bodies and visible feet. Each merc stands about a quarter of the screen height.'
const ui='Interface over the picture: slim midnight-blue enamel with gold trim and parchment accents. Top left “Sky Isles”, top centre a thin horizontal route of small encounter icons and one glowing stop, top right “2×” “Auto” and pause. Low along the bottom are three compact matching portrait medallions with green HP and small damage meters in party order, a leather loot bag at bottom right.'
const scenes={
 A:['Chain bridge in early sun. Tiny waterfalls spill off distant islands. Far ahead on the right, a red dragon circles a needle of rock. The squad marches across the left half of a timber suspension bridge, cloaks streaming back, Blidger looking up at it.',
 'A crosswind lifts gold-edged ash, loose red threads and a spray of fine sunlit mist against blue air. Little puffs of dust under the leading boots.'],
 B:['Scorched rock field. The smith has stepped past both friends to centre stage and drives his hammer down on a crooked copper storm rod bolted into black rock. The rod bends until its tip touches earth. His two companions watch from the left.',
 'A fork of blue-white electricity travels down the rod and breaks into a tight ground-level fan of sparks, glowing cracks and bouncing stone chips. Keep his face and hammer visible.',
 'Above the rod a small parchment skill check with the smith portrait, “Smithing”, “Risk of injury”, a needle just inside a green zone, “Success”.'],
 C:['Kobold huts with hide awnings and clay kilns on an island ledge in afternoon sun. '+fight+' Blidger lunges right, sweeping his greatsword into a bronze-armoured kobold spearman. Behind the recoiling spearman stands a kobold gunner with a brass hand cannon. Both are adult rust-scaled reptilian men facing left.',
 'A short fine ivory crescent follows the sword edge. One concentrated white contact flash, a few copper sparks off the spear guard, grit kicked back from the wolf’s boots. A single small damage number “84” over the spearman.'],
 D:['Full-screen boss introduction. A massive quadrupedal crimson war drake with curled basalt ram horns, a broken left horn tip and plates like black iron. The Red Colossus slams one foreclaw over a gold hoard and roars left. Dramatic low-angle view from the edge of its floating roost at sunset. Head and shoulders dominate the right two thirds. A sweep of dark cloud fills the left.',
 'A shock ring rolls through ash at the planted claw. Hot flecks stream out between its teeth. Bronze coins and rock splinters lift off the ledge.',
 'Only the boss and its lair. On the left a restrained midnight enamel title plate with gold lettering “The Red Colossus”, below it a hammer icon, “Heavy Attack” and “Slow, powerful hits”. Keep the art continuous and the face clear.'],
 E:['Dragon’s roost above the clouds at sunset, huge nest of broken chains and a half-buried tax barrel behind a mound of coins. '+fight+' The only enemy, a huge crimson quadrupedal war drake with curled basalt ram horns, a broken left horn tip and black iron plates, reels left-facing on the right. The elf swings her charm forward from the rear. A narrow angled cut-in across the upper left shows her fierce adult eyes at full illustration proportions with “Rimefall” beside them.',
 'Freeze the instant her frost attack lands. A thin glacial ribbon traces from her charm high over her friends to a brilliant blue-white burst on the drake’s breast. Translucent spear-shaped ice shards radiate from that single impact, fine snow whips downwind, icy light catches the dragon’s jaw. Leave its eyes and the three mercs clear. One large “428” below two compact stamps “WEAK” and “CRIT” at impact.'],
 F:['After the fight on the empty dragon’s roost at sunset. Huge nest of broken chains behind the party. The three mercs cheer on the left as a squat iron-bound kobold tax barrel bursts open at centre-right. A tiny snapped brass padlock hangs off the lid. Keep a clean view of the barrel and the bag.',
 'A curving stream of separate bright gold coins rises from the open barrel and swoops into the loot bag at the bottom right. Pinprick glints and a small expanding gold ring at the mouth of the bag.'],
 G:['The squad returns to their mercenary Hold at golden hour. Straight-on view of its open round stone gateway with two long red pennants. Through the arch a winding road to a castle on a lake. Lime plaster, oak galleries, terracotta tiles, warm lanterns and window boxes. Having just come through the arch from the distant road, the three mercs cheer on the broad paved street inside the fort. The elf raises her charm in triumph.',
 'A golden level-up ring lifts around the elf’s boots and sheds fine rising sparks. A few red petals drift across the lantern light.',
 'Midnight blue enamel interface with gold trim. A small top ribbon “Homecoming”. Three parchment reward cards in the bottom quarter, each with the matching portrait and XP bar. From left to right “MVP” and “Level up”, “Smithing” and “Success”, “The anchor”. A red “Continue” button at bottom right.']
}
for(const [key,[scene,fx,extra]] of Object.entries(scenes)){
 const boss=key==='D', home=key==='G'
 const prompt=[
  'Draw one 1920 × 1080 landscape concept painting of a finished fantasy strategy game screen. Capture a single instant with the particle effects visible.',
  !boss&&ground,!home&&place,!boss&&(key==='G'?party.replace('facing RIGHT','facing the viewer'):key==='B'?party.replace('in a single horizontal file ','').replace('From left to right:','The team:'):party),
  scene,'Effects: '+fx,rendering,!boss&&characters,setting,lighting,
  !boss&&'Humanoid sprites on the stage: '+mini.proportions+' '+mini.rendering,
  key==='E'&&'The drake keeps its four-legged animal anatomy, with the same bold cel rendering.',
  !boss&&!home&&ui,extra,'Lettering only in the interface and combat feedback. Keep all text horizontal.',
  'Background: opaque, painted edge to edge.'
 ].filter(Boolean).join('\n')
 fs.writeFileSync('prompts/'+key+'.txt',prompt+'\n')
}
