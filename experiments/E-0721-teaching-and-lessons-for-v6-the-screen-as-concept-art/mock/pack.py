"""The unified teaching menu's mock -> raw/play/. python3 mock/pack.py   People, faces and icons: E-0720's (the Roster's 48 and six captives); recruits get the Morale of a fed company, so they have room to learn (Claude's stand-in)."""
import base64, glob, json, os, shutil
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); S = glob.glob('../E-0720-*')[0] + '/raw/teach/'; O = 'raw/play/'
os.makedirs(O, exist_ok=True); open(O + 'art.js', 'w').write('window.A=' + json.dumps({os.path.basename(f)[:-5]: 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob(S + 'i/*.webp'))}, indent=0)); shutil.copy(S + 'mw.woff2', O)
s = open(S + 'data.js').read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
for u in D['U']:
    if u['t'] < 2 and u['lv'] <= 9: u['mo'] = max(u['mo'], 47 + u['i'] % 4)
open(O + 'data.js', 'w').write('window.D=' + json.dumps(D, ensure_ascii=False))
for f in glob.glob('mock/play/*'): shutil.copy(f, O)
