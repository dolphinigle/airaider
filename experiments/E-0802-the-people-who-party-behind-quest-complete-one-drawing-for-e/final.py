"""final.py: every person's last cut-out (the second drawing where fix.json names one) into the assets repo, v6/quest-ui/party/<people>-<gender>/<style>.webp, magic/blood as magic-blood; and party.json there: who stands on which picture."""
import json, pathlib, shutil, draw as D
H = pathlib.Path(__file__).resolve().parent; OUT = pathlib.Path('/mnt/work/airaider/assets/v6/quest-ui/party'); best = {k: f'{s}-{n}' for s, v in D.SHEETS.items() if s[0] != 'F' for n, k in enumerate(v, 1)}
for s, v in D.FIX.items():
    for n, p in enumerate(v, 1): best[D.PLACE[p]] = f'{s}-{n}'
best['wolfkin-woman/ranged/bow'] = 'bow-final'  # point 4739: drawn again alone (prompts/arm-bow.txt)
best['wolfkin-man/melee/two-handed-heavy'] = 'gallant-heavy-final'  # point 4771: gallant, drawn again alone (prompts/gallant-heavy.txt, one.py)
rows = []; gone = []
for k in sorted(best):
    who, style = k.split('/', 1); f = OUT / who / (style.replace('/', '-') + '.webp'); src = H / f'raw/cut/{best[k]}.webp'
    if not src.exists(): gone.append((k, best[k])); continue
    f.parent.mkdir(parents=True, exist_ok=True); shutil.copy(src, f); r = D.ROW[k]; rows.append({'people': r['people'], 'gender': r['gender'], 'skill': style, 'archetype': r['archetype'], 'picture': f'{who}/{f.name}'})
(OUT / 'party.json').write_text('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n]\n'); print(len(rows), 'pictures', round(sum(p.stat().st_size for p in OUT.rglob('*.webp')) / 1e6), 'MB, missing', gone)
