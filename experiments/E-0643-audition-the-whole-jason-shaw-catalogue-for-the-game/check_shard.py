"""The guide's `prepare.py check`, split over K processes. usage: check_shard.py N K [only-id-substring]"""
import sys; from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'v6/tools/music')); import prepare as P
n,k=int(sys.argv[1]),int(sys.argv[2]); only=sys.argv[3] if len(sys.argv)>3 else ''
c=P.load_catalog(); assert (P.MUSIC/'CREDITS.txt').read_text()==P.release_credits(c)
B={p['battle']['id'] for p in c['quest']}; T=[t for t in P.all_tracks(c) if only in t['id']][n::k]; bad=0
for t in T:
    p=P.AUDIO/(t['id']+'.ogg')
    try:
        _,_,d=P.check_master(p,P.target_loudness(t,t['id'] in B),t.get('clip_seconds')); assert 0<=t.get('entry_seconds',0)<d-1
        if t['id'] in B: P.check_battle_entry(p,t.get('entry_seconds',0))
    except Exception as e: bad+=1; print('FAIL',t['id'],e,flush=True)
print('shard',n,'checked',len(T),'bad',bad)
