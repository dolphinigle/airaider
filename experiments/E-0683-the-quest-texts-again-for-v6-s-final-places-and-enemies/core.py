"""The core samples of the quest texts: five a faction beside the line from its story, six for nobody's faction (D-1103; written by Claude by hand, ACCEPTED, point 2594). The place is v5's, in words; two changed for v6: no children (pt 2690), the Fae for Unknown. Each shows another side: another enemy, place, mood, opening. (place, enemy, text)"""
CORE = {
'jarldom': [
 ('the frozen fjord', 'Mermen', 'Mermen cut our nets in the frozen fjord. No nets, no fish. Break them. Silver after.'),
 ('the frozen battlefield', 'Skeletons', 'Our grandfathers fell on that snow field. Now their bones walk. Lay them down again. With respect.'),
 ('the watchtower', 'Dragons', 'Dragon in the mountain watchtower. The Jarl wants to fight it himself. He is old. Get there first.'),
 ('the thrall prison', 'Slavers', 'Slavers hold our sailors in the marsh prison. Break the door. We will row our people home.'),
 ('the snowy pass', 'Southern Isles', 'War with the Southern Isles. Their crews drag ships over our snowy pass. Bring axes. Silver waits.')],
'kingdom': [
 ('the robbed crypt', 'Bandits', 'By royal decree: robbers have broken into the crypt of the kings, and are selling the crown jewels of His Majesty’s forefathers. The company is hereby called upon to drive them out. A fitting reward shall be paid upon completion.'),
 ('the farmstead', 'Beasts', 'From a Baroness of the river country, greetings. Wolves have taken my best farm and eaten every goose on it, and I have promised a Duke roast goose for dinner. Kindly slay them, before they start on the sheep.'),
 ('the red-moon ballroom', 'Vampires', 'I, a Count of this realm, write in great distress. My daughter was invited to a ball beneath a red moon, and our hosts, I now learn, are vampires. Bring her home, I beg you, and name your price.'),
 ('the hijacked cathedral', 'Cultists', 'The Bishop sends the company his blessing. Cultists have seized my cathedral, hung it all in red, and pray there to their own dark god, while I must hold mass in a stable. Drive them out, and you shall have my lasting thanks.'),
 ('the bridge fort', 'Eastern Empire', 'Whereas this kingdom is at war with the Eastern Empire, and whereas the Empress’s guard holds the great bridge fort and lets no knight of ours across the river, the company is hereby commanded, in the King’s name, to take it.')],
'empire': [
 ('the white hospital', 'Zombies', 'To the honoured captain, warmest greetings. Our physicians once healed the sick in a white hospital on the plains. Some patients, we regret to say, died and are still walking. Might the company let them rest?'),
 ('the forbidden library', 'Eldritch', 'A thousand apologies for disturbing the captain. The palace must return a book to the library in the marsh, but something there has far too many eyes. Would the captain, perhaps, go in first?'),
 ('the black court', 'Devils', 'A small embarrassment, honoured captain. A young official signed a contract with the devils of the black court. If the devils were gone, Her Radiance gently suggests, so would the contract be.'),
 ("the mesmerist's temple", 'Ensorcelled thralls', 'Her Radiance writes this letter in her own hand, which is never done. Her musicians are held in the mesmerist’s temple, their minds not their own. Please be gentle with them, and not with their mistress.'),
 ('the fair in the white desert', 'Catfolk Bazaar', 'It pains us to write that the Empire is at war with the Catfolk Bazaar. Their fair in the white desert, so charming in better days, now sells maps of our palace. Might the company close it?')],
'isles': [
 ('the ghost ship', 'Ghosts', 'Ahoy! A ghost ship be tied up at our dock, and her dead crew wail all night long. Not one guest at the harbour inn has slept! Chase ’em off, will ye?'),
 ('the strangling jungle', 'Plants', 'Ye like pineapples, friend? So did our pickers, till the jungle started bitin’ back. Great hungry flowers, they be! Chop ’em down, and ye’ll never pay for fruit again.'),
 ('the lighthouse cliffs', 'Gargoyles', 'We lost a ship at the lighthouse, captain. The light be burnin’ bright, but the stone gargoyles beneath it tore her open. Good lads, all of ’em. Smash those things to gravel.'),
 ('the stolen market', 'Greenskins', 'Goblins stole the Prince’s birthday cake! They be sellin’ it by the slice, over in the stolen market. Save what ye can, friend, and bring me a goblin to say sorry!'),
 ('the ice cave', 'Northern Jarldom', 'War it be, friend, with the Northern Jarldom. They’ve a longboat hid in an ice cave, and axes meant for our harbour. Stop ’em before she floats, and supper be on us!')],
'tribes': [
 ('the webbed forest', 'Insects', 'Spiders ate the deer. We tried eating spider. Never again. Help.'),
 ('the netting woods', 'Slavers', 'Slavers. In the woods. Our hunters in cages. Run with us.'),
 ("the ancestors' hunting grounds", 'Tribesmen', 'Strange tribe. Hunts our ancestors’ herd. Not theirs. Chase them off.'),
 ('the fog woods', 'Vampires', 'Vampires. House in the fog. Bit our best scout. Bring fire.'),
 ('the plain of tall stones', 'Orc Horde', 'War with the Orc Horde. They broke our scent stones. Break them.')],
'bazaar': [
 ('the dragon idol', 'Dragons', 'That golden dragon idol? Not for sale, say the dragons who live on it. So you remove the dragons, and I ask again. Deal?'),
 ('the sewers', 'Slimes', 'Between friends: I keep some boxes in the city sewers. Now a slime is eating them. Kill it. Do not read the labels.'),
 ('the blood cellars', 'Vampires', 'A gentleman in the old wine cellars buys only red. My porters deliver, and never come back. Yes, a vampire. Close his account for me.'),
 ('the hungry oasis', 'Plants', 'No jokes this time. My cousin’s caravan stopped at the green oasis, and the plants ate them all. Cut everything down. I pay full price.'),
 ('the brass tooth redoubt', 'Dragon Throne', 'We are at war with the Dragon Throne. Very sad. So many guards at their brass fort, so much gold behind them. You understand me?')],
'woods': [
 ('the war camp in the woods', 'Greenskins', 'The orcs feed their fires with boughs that still grow. / The oldest oak asks that you help them to go.'),
 ('the impossible peak', 'Eldritch', 'An eye has awoken on top of the peak. / Go close it, before it has learned how to speak.'),
 ('the grey shore', 'Skeletons', 'Our archers still guard the grey shore, turned to bone. / Go, tell them it’s over, and lay them in stone.'),
 ('the lily lake', 'Slimes', 'Slime fills the lily lake, eating the frogs. / Please come. The herons sit sad on their logs.'),
 ('the lantern orchard', 'Catfolk Bazaar', 'We war with the Bazaar. Its cats, knives in hand, / have taken our orchard. Go, win back our land.')],
'throne': [
 ('the spill town', 'Constructs', 'Contract 5,007. Goods: clockwork machines. Quality: excellent. Buyer: killed by them. Task: go to the spill town and break every machine. Refund: refused.'),
 ('the razed city', 'Dragons', 'Value of one city: 90,000. Value after the dragons burned it: 12. The Hoardlord has read this twice. Remove the dragons. Save the 12.'),
 ('the black iron keep', 'Demons', 'The demons in the black iron keep make swords. We tested one. It is better than ours. Nobody may learn this. Destroy them. Fee: name it.'),
 ('the empty mine', 'Skeletons', 'One mine, closed after a collapse. Wages still paid to the families: 31 years. Now the miners’ bones walk. Task: lay them to rest. Fee: gold.'),
 ("the smoke drovers' end", 'Orc Horde', 'War with the Orc Horde, cost each month: 88,400. Their cattle town feeds the whole warband. Cost of hiring you to take it: less. Sign here.')],
'horde': [
 ('the horizon of wings', 'Celestials', 'Oi! Angels on the mountain keep singin’ at us ’bout bein’ good. All day! Warchief got a headache. Go shut ’em up.'),
 ('the hollowed fort', 'Insects', 'We took that mud fort fair and square! Then big bugs ate the walls. Now it’s a mud heap. Go squash ’em, we build again.'),
 ('the salting stone warren', 'Slavers', 'Slavers in the salt caves nicked my whole stock! Cages and all! Stealin’ people is MY job! Smash ’em, I sell you one cheap.'),
 ('the glass desert', 'Dragons', 'Warchief’s brother fought the dragon on the glass sand. Good fight. He lost. You lot look strong. You go win.'),
 ('the silver weir mills', 'Western Kingdom', 'We at war with the Western Kingdom! Them knights eat bread, yeah? Bread comes from that river mill. Go take it. No bread, no knights!')],
'none': [
 ('the farmstead', 'Bandits', 'Dear company, the bandits on my farm have eaten the pig, drunk the cider, and asked me to do their washing. The washing was too much.'),
 ('the ducking river', 'Inquisitors', 'The witch hunters have my mother in a cage over the river. She’s not a witch. She sells cough syrup. Please, please hurry.'),
 ('the sewers', 'Slimes', 'I’m the rat catcher, the best in town. But that green slime in the sewers ate every rat. Now I’ve got nothing to catch. Kill it!'),
 ('the quiet village', 'Ghosts', 'Everyone in our village died of fever while I was at sea. Their ghosts still walk there, crying. I knew them all. Please, let them rest.'),
 ('the fairy woods', 'Fae', 'My husband danced with the fairies in that old wood, and now he can’t stop. He’s in our kitchen, still dancing, and crying. Please make them let him go.'),
 ('the sunken engines', 'Constructs', 'My grandfather built that foundry in the bog, and told everyone it was safe. Now his machines climb out at night and burn our boats. I’m so sorry.')]}
