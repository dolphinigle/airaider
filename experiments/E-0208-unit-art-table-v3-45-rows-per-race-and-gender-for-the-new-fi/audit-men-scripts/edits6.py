from edits5 import E, e
def upd(race,key,dup_add=None,why=None,**f):
    if (race,key) in E:
        E[(race,key)]['f'].update(f)
        if dup_add: E[(race,key)]['dup']+='; '+dup_add
        if why: E[(race,key)]['why']=why
    else:
        e(race,key,dup_add,why,**f)
upd('dragonkin','cooking',twist='pit-roast cook who trades recipes the way spies trade secrets, and has one from every enemy camp',
    personality='warm, loud, sly about sauce; always hungry')
upd('dragonkin','nature',twist='old mountain spirit who took a dragon\'s body to see what mortals fuss about, and has fallen in love with market days')
upd('elf','athletics',twist='tireless tree-trimmer who will climb anything on a dare, the enemy\'s walls included',
    personality='energetic, cheerful, restless; can\'t refuse a dare')
upd('human','mining',twist='foreman who runs the mine like a family kitchen: nobody digs before breakfast and nobody digs hungry',
    personality='warm, bossy, fatherly; a soft spot for cats')
upd('orc','holy',twist='high priest who blesses the company\'s weapons by holding each one in sacred flame with his bare hands',
    personality='devout, fervent, serene; unafraid of flame')
upd('elf','blood-magic',twist='blood-mage who reads lies in a drop of blood and trusts the reading over any man\'s word',
    personality='sardonic, cold, distrustful; secretly attached')
upd('orc','blood-magic',twist='blood-mage who bleeds to save the company every fight, sure none of them would do the same for him')
upd('dragonkin','athletics',twist='dock wrestler who leaves a fresh fish on your bunk when he is sorry, and denies everything',
    personality='prickly, competitive, secretly soft; apologises only in fish')
upd('catkin','mining',twist='huge miner who carries the pit ponies up to see the sun every rest day',
    personality='gentle, patient, tender with animals')
upd('dragonkin','crossbow',twist='arbalester who keeps every secret the company has and has turned down a fortune for each',
    personality='steady, discreet, deadpan, unshakeable')
upd('catkin','weapon-and-shield',twist='shieldman who followed the company home after it saved his village and never left; nobody remembers hiring him',
    personality='silent, devoted, steady; always just there')
upd('human','negotiation',twist='smiling matchmaker who settles every feud by marrying somebody off, and takes a cut of every dowry',
    personality='smooth, smiling, patient, calculating; always has a cousin in mind',
    gear='a gold-cornered ledger of eligible names and a stiletto hidden in his sleeve',
    name='Human matchmaker')
upd('dragonkin','throwing',twist='javelineer thrown out of the imperial games for spearing the judge\'s chair out from under him, and still proud of it')
upd('orc','leadership','human-man/leadership (jovial veteran who pays the wounded); orc-man/artistry (writes songs)',
    'jovial veteran caring for the fallen repeated',
    twist='war chief who hands out his own trophies to whoever fought best, and is running out of trophies',
    personality='jovial, warm, loud, generous to a fault')
