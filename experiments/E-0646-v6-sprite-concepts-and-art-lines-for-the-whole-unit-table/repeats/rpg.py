from audit import *
S='/tmp/claude-1000/s/949761096634/scratchpad'
GAMES=['Dungeons & Dragons (all editions, classes, subclasses, prestige classes, backgrounds)','Pathfinder 1 and 2 (classes, archetypes); Warhammer Fantasy Roleplay (careers); Warhammer Fantasy army units','Final Fantasy I, III, V, XI, XIV, Tactics, Tactics Advance (all jobs); Bravely Default 1 and 2; Octopath Traveler 1 and 2','Ragnarok Online; MapleStory; Lineage 2; Lost Ark; Black Desert; Granblue Fantasy; Dragon Nest','World of Warcraft (classes, specs, hero talents, well-known NPC trades); Guild Wars 1 and 2; EverQuest; RuneScape; Elder Scrolls Online','Fire Emblem (all games); Tactics Ogre; Disgaea; Triangle Strategy; Unicorn Overlord','Darkest Dungeon 1 and 2; Battle Brothers (backgrounds); Wartales; Iratus; Mount & Blade; Kingdom Come Deliverance','Baldur\'s Gate; Divinity Original Sin; Pillars of Eternity; Dragon Age; Elder Scrolls Morrowind, Oblivion, Skyrim (classes, guilds, NPC trades); Gothic; The Witcher','Dark Souls 1 to 3, Elden Ring, Bloodborne, Demon\'s Souls (starting classes, famous NPC kinds); Diablo 1 to 4; Path of Exile; Grim Dawn; Torchlight; Titan Quest','Dragon Quest (all vocations); Etrian Odyssey; Wizardry; Ultima; Persona and Shin Megami archetypes; Suikoden','Dwarf Fortress; RimWorld medieval; Majesty; Heroes of Might and Magic; Age of Wonders; Dungeon Keeper; Songs of Syx; Recettear; Fable','Classic fantasy stories, anime and light novels about adventurers\' guilds (the jobs every reader knows), fairy tales, sword and sorcery, wuxia, samurai and ninja tales, pirate tales, Arabian nights']
def games(z):
    i,g=z
    def go():
        r=[json.loads(l) for l in P.ask('You know role-playing games very well and never invent a class that a game does not have.',f'THE GAMES: {g}\n\nList every job, class or kind of person there that a player would recognise as a classic fantasy job, fighters, casters, spirit people, rogues, workers and townsfolk alike. Leave out animals, races and gods. Use the plain common name. One JSON object on ONE line each: {{"job": "lower-case name", "is": "what a player sees, 3 to 9 words"}}. As many as really exist, 60 to 140.',effort='low',writes=False)[0].split('\n') if l.strip().startswith('{')]; assert len(r)>=45,len(r); return r
    return P.tries(go,f'games {i}')
def scan(z):
    j,L,JL=z; f=f'{S}/rpg/scan-{j}.json'
    if os.path.exists(f): return json.load(open(f))
    msg='THE JOBS:\n'+'\n'.join(f'{i+1}. {q["job"]}: {q["is"]}' for i,q in enumerate(JL))+'\n\nTHE CAST:\n'+'\n'.join(f"{i+1}. {R[k]['name']} | {R[k]['twist'][:130]}" for i,k in enumerate(L))+f'\n\nFor each of the {len(JL)} jobs, who in this cast would a player, on meeting them, plainly call that job? The name need not say the word, but the person must really be it: a clockmaker is no time mage, an actor who plays a vampire is no vampire. A person may fit two or three jobs. One JSON object on ONE line for every job, in order, empty lists too: {{"j": job number, "n": [cast numbers]}}.'
    def go():
        r=[json.loads(l) for l in P.ask('You read a game\'s cast closely and answer exactly.',msg,effort='low',writes=False)[0].split('\n') if l.strip().startswith('{')]; assert len({q['j'] for q in r})>=.97*len(JL),(j,len(r)); return r
    r={str(q['j']):[list(L[i-1]) for i in q['n'] if 1<=i<=len(L)] for q in P.tries(go,f'scan {j}')}; json.dump(r,open(f,'w')); return r
if __name__=='__main__':
    if not os.path.exists(S+'/rpg/jobs.json'):
        with cf.ThreadPoolExecutor(8) as ex: G=list(ex.map(games,enumerate(GAMES)))
        C=collections.defaultdict(set); I={}
        for i,g in enumerate(G):
            for q in g: C[q['job'].lower()].add(i); I.setdefault(q['job'].lower(),q['is'])
        U=sorted(C,key=lambda j:-len(C[j])); print(len(U),'job names in all'); json.dump([[j,len(C[j]),I[j]] for j in U],open(S+'/rpg/raw.json','w'))
        def go():
            r=[json.loads(l) for l in P.ask('You know role-playing games very well.','\n'.join(f'{j} ({len(C[j])} of 12 lists): {I[j]}' for j in U)+'\n\nThese are the jobs of about 60 role-playing games. Merge the ones that a player would see as the same person, and drop what no player remembers, what is only a rank, and what belongs to modern or space settings. Keep every job that a player would know at a glance, common or special, fighters, casters, spirit people, rogues and townsfolk: 200 to 260 jobs. One JSON object on ONE line each: {"job": "plain name", "kind": "fighter|shooter|magic|spirit|rogue|worker|noble or villain", "is": "what a player sees at a glance, 4 to 10 words", "classic": 1 to 3 (3 = everybody expects it in an RPG)}.',effort='medium',writes=False)[0].split('\n') if l.strip().startswith('{')]; assert 170<=len(r)<=300,len(r); return r
        json.dump(P.tries(go,'merge'),open(S+'/rpg/jobs.json','w'),ensure_ascii=False,indent=0)
    JL=json.load(open(S+'/rpg/jobs.json')); print(len(JL),'jobs',flush=True)
    al=sorted(R); random.Random(3).shuffle(al); B=[(i//520,al[i:i+520],JL) for i in range(0,len(al),520)]; T2=collections.defaultdict(list)
    with cf.ThreadPoolExecutor(6) as ex:
        for r in ex.map(scan,B):
            for j,k in r.items(): T2[int(j)]+=k
    o=[dict(q,n=len(T2[i+1]),ids=T2[i+1]) for i,q in enumerate(JL)]; json.dump(o,open(S+'/rpg/found.json','w'),ensure_ascii=False)
    for c in (3,2,1): print(f'\nclassic {c}:',' · '.join(f"{q['job']} {q['n']}" for q in sorted(o,key=lambda q:q['n']) if q['classic']==c))
