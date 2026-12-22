"""More armour in a finished table (D-1103 pt 1928): the writer picks who changes and writes the outfits; code counts.
  python3 armour.py TABLE merc|thrall   (DRY=FILE writes the prompt and stops)
One Opus medium call. Keeps rows-pre-armour/ (the rows before) and writes armour-KIND.json (what changed, before and after)."""
import glob, json, os, re, shutil, sys
from collections import Counter
T, KIND = sys.argv[1:3]; sys.argv = ['unit_table.py', 'armour', T]
import unit_table as U
FACTOR = {('man', 'merc'): 1.54, ('woman', 'merc'): 1.41, ('man', 'thrall'): 1.55, ('woman', 'thrall'): 1.52}[(U.GEN, KIND)]  # pt 1928: each race keeps its lean
REWRITE = {('man', 'merc'): 4, ('woman', 'merc'): 2, ('man', 'thrall'): 1, ('woman', 'thrall'): 1}.get((U.GEN, KIND), 0)  # breastplates made full plate or mail
HEAVY, LIGHT = 'armored, heavy', 'armored, light'
def drawn():
    """looks the designer has seen drawn or named: never touched"""
    s = {k + '-1' for t, k in U.KEEP if t == T}
    for f in ('demo20', 'splash5', 'sample5', 'sample-marks', 'pics'):
        p = f'{U.D}/{f}/lean.json'
        if os.path.exists(p): d = json.load(open(p)); s |= set(d) if isinstance(d, dict) else {x['id'] for x in d}
    return s
def others():
    """the new armour of the other races of this gender, a line each, so no race repeats another"""
    out = []
    for f in sorted(glob.glob(f'{U.HERE}/tables/*-{U.GEN}/armour-*.json')):
        t = f.split('/')[-2]
        if t != T: out += [f'{t.split("-")[0]} | {x["job"].split(" (")[0]} | {x["after"]["clothingSubtype"]} | {x["after"]["clothes"][:170]}' for x in json.load(open(f)) if x['rewritten']]
    return out
def main():
    if not os.path.exists(U.D + '/rows-pre-armour'): shutil.copytree(U.D + '/rows', U.D + '/rows-pre-armour')
    out = f'{U.D}/armour-{KIND}.json'
    if os.path.exists(out): raise SystemExit(out + ' exists: already done')
    R = U.rows(); K = [x for x in R if x['kind'] == KIND and x['clothingFamily']]; by = {x['id']: x for x in K}; keep = drawn() & set(by)
    arm = [x for x in K if x['clothingFamily'].startswith('armored')]; end = round(len(arm) * FACTOR); add = end - len(arm); heavy = round(end * 2 / 3)
    take = U.counts(Counter(x['clothingFamily'] for x in K if x not in arm), add)
    line = lambda x: f'{x["id"]}{" [KEEP]" if x["id"] in keep else ""} | {x["name"]} | {x["twist"]} | {x["body"]}{", bulge " + x["bulge"] if x.get("bulge") else ""} | {x["clothingFamily"]}: {x["clothingSubtype"]}{", " + str(x["dress"]) + " dress" if x.get("dress") else ""} | {x["clothes"]} | carries {x["kit"]} | colours {", ".join(a + " " + b for a, b in x["palette"])}' + (f' | restraint: {x["restraint"]}' if x.get('restraint') else '')
    msg = (f'THE TABLE IS WRITTEN. The designer wants more armour in it, more like the classic armour of fantasy RPGs. These are {"the mercenaries" if KIND == "merc" else "the thralls in worn-out clothes (the ones in rags stay as they are)"}, one a line:\n' + '\n'.join(map(line, K))
        + f'\n\nARMOUR IS NOW TWO CLOTHING FAMILIES.\n"{HEAVY}": metal armour is the outfit: full plate, mail (a hauberk with a surcoat or tabard), scale, lamellar, brigandine, half-plate, breastplate.\n"{LIGHT}": leather or padded armour is the outfit: studded leather, a boiled-leather cuirass, hooded ranger leathers, a padded gambeson or arming jack.\nBarbarian hide, fur and bone is not armour.\n\nDO THIS:\n'
        f'1. Label each of the {len(arm)} looks now in "armored" as "{HEAVY}" or "{LIGHT}", its clothes unchanged. One that is only hide, fur and bone gets the other family it fits best.\n'
        f'2. Choose {add} people who are not in armour and give each a new outfit that is armour. Choose the ones whose person and trade suit it best; any job can have one. Take about this many from each family, so the others shrink evenly: {U.say(take)}. With these the table ends at about {heavy} heavy and {end - heavy} light. The new heavy ones are full plate and mail first, then scale, lamellar and brigandine, with no new breastplates; full plate covers arms and legs too.\n'
        + (f'3. Choose about {REWRITE} of the breastplate and half-plate looks and write them again as full plate or mail.\n' if KIND == 'merc' else '3. If there is a breastplate or half-plate look, write one again as battered full plate, a fallen knight\'s, arms and legs too, with a piece or two gone.\n')
        + 'Leave everyone marked [KEEP] as they are, apart from the label. A job has at most two looks in one family.\n\n'
        + ('NEW ARMOUR ALREADY WRITTEN FOR OTHER RACES. Give none of these again: another make, cut, main colour or idea each time.\n' + '\n'.join(others()) + '\n\n' if others() else '')
        + ('Armour follows the dress culture in the look\'s line (a samurai\'s laced armour for Japanese dress, segmented plate for Roman, and so on).\n\n' if U.HUM else '')
        + 'THE NEW OUTFITS: plain, recognisable armour, each a different make, cut and silhouette from every other in the table. The face stays bare: a helmet is carried or left out. Armour must read as armour at the first look: metal or leather covers the chest and the belly, buckled shut, never an open coat or jacket over a bare chest. It can still show him off: ' + ('moulded to the body, sleeveless, bare thick arms, bare thighs, a small opening at the collar' if U.GEN == 'man' else 'shaped to her bust and waist, bare shoulders, a small cleavage opening, bare thighs between a short armour skirt and tall boots, stockings; some wholly covered') + '. '
        + ('It is old armour from the life before: dented, torn, rusted, pieces gone, and the restraint still sits where its words say. ' if KIND == 'thrall' else '')
        + 'Keep the person, body, bulge, what he carries, and the colour scheme; one colour may become the metal or leather. Write clothes in the same plain manner and length as the rest. Nothing hangs over the lower garment of a large bulge.\n\n'
        f'Plan it side by side, then reply with one JSON object per person, each on ONE line. For step 1: {{"id", "clothingFamily"}}. For steps 2 and 3: {{"id", "clothingFamily", "clothingSubtype", "clothes", "palette": [["name", "#hex"], ...]}}, and "lowerGarment" for a large bulge (the lower garment\'s words exactly as in "clothes")' + (', and "restraint" only where its words name clothes that are gone' if KIND == 'thrall' else '') + '.')
    def go():
        txt, tok = U.ask(U.system(KIND), msg, effort='medium'); open(f'{U.D}/armour-{KIND}.txt', 'w').write(txt); r = []
        for m in re.finditer(r'^\s*\{.*\},?\s*$', txt, re.M):
            r.append(json.loads(m.group(0).strip().rstrip(',')))
        new = [x for x in r if x.get('clothes')]; lab = {x['id'] for x in r}
        assert lab <= set(by), lab - set(by); assert not {x['id'] for x in new} & keep, 'a kept look changed'; assert {x['id'] for x in arm} <= lab, 'an armoured look without a label'
        print('tokens out', tok); return r
    r = U.tries(go, f'armour {T} {KIND}'); log = []
    for x in r:
        o = by[x['id']]; b = {k: o.get(k) for k in ('clothingFamily', 'clothingSubtype', 'clothes', 'palette', 'lowerGarment', 'restraint')}
        o.update({k: x[k] for k in b if x.get(k) and (k in o)}); log.append({'id': x['id'], 'name': o['name'], 'twist': o['twist'], 'job': o['job'], 'rewritten': bool(x.get('clothes')), 'before': b, 'after': {k: o.get(k) for k in b}})
    U.save([x for x in R if x['kind'] == KIND]); json.dump(log, open(out, 'w'), indent=1, ensure_ascii=False)
    new = [x for x in log if x['rewritten']]; was = Counter(x['before']['clothingFamily'] for x in new)
    print('asked:', add, 'new, end', heavy, 'heavy', end - heavy, 'light, take', take); print('rewritten', len(new), 'taken from', dict(was)); print('now', dict(Counter(x['clothingFamily'] for x in K)))
    for x in new: print(x['id'], '|', x['before']['clothingFamily'], '->', x['after']['clothingFamily'], '|', x['after']['clothingSubtype'], '|', x['after']['clothes'])
    for g, n in Counter((x['group'], x['clothingFamily']) for x in K).items():
        if n > 2: print('  three alike', g)
    for x in new:
        y = by[x['id']]
        if y.get('bulge') == 'large' and (y.get('lowerGarment') or '#') not in y['clothes']: print('  lowerGarment not in clothes', y['id'])
    print('schemes under 35:', U.tooNear(U.rows('merc')))
if __name__ == '__main__': main()
