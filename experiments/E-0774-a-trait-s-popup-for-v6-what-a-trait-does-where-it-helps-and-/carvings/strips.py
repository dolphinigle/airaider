"""Eleven carvings for the popups (docs/design/popups.md; D-1103 point 4124; method: docs/design/wood-carvings.md) -> prompts/sheet-1, -2.txt, art-table.json. Then ./draw.sh sheet-1 1536x1024 REF; cut.py 1; looks.py 1."""
SHEETS = [[('trait', 'a broad ribbon winding round large round human faces, one laughing with open mouth, the next angry with knitted brows, in turn'),
 ('attribute', "a broad ribbon winding round the large heads of a horned ox and of a sly fox, in turn"),
 ('skill', 'a broad buckled tool belt winding round big hammers and large feather quills, in turn'),
 ('injury', 'a broad loose bandage winding round big wooden crutches, a large healing leaf in every bend'),
 ('mood', 'thick curling clouds winding up, with one big whole heart and one big cracked heart in turn'),
 ('fighting', 'thick curling flames winding round big crossed battle axes and spiked maces, in turn')],
 [('enemy', 'a long thick spiked tail winding round big horned monster skulls and great open claws, in turn'),
 ('item', 'a broad ribbon winding round big round potion bottles and large five-pointed stars, in turn'),
 ('decoration', 'a thick leafy garland winding round big vases full of flowers and big lanterns, in turn'),
 ('faction', "a thick tasselled cord winding round big hanging banners, one with a lion's head, the next with an eagle's head"),
 ('omen', 'thick curling fog winding round a great full moon with a face and big comets with long tails, in turn')]]
COL = dict(trait=(49, 90, 127), attribute=(110, 84, 58), skill=(71, 92, 44), injury=(140, 30, 38), mood=(117, 64, 104), fighting=(104, 34, 28), enemy=(58, 50, 48), item=(160, 100, 6), decoration=(150, 72, 92), faction=(28, 92, 94), omen=(49, 90, 127))
if __name__ == '__main__':
    import glob, json, re; s = open(glob.glob('../../E-0678-*/prompts/sheet-1.txt')[0]).read(); a, b = s.index('From left to right: ') + 20, s.index(' Every strip has the same')
    for n, S in enumerate(SHEETS, 1):
        k = {5: 'five', 6: 'six'}[len(S)]; t = s[:a] + '; '.join(m for _, m in S) + '.' + s[b:]; open(f'prompts/sheet-{n}.txt', 'w').write(t.replace('of six upright', f'of {k} upright').replace('The six strips', f'The {k} strips'))
    json.dump([dict(id=f'sheet-{n}', concept=', '.join(b for b, _ in S), artConcept='; '.join(f'{b}: {m}' for b, m in S)) for n, S in enumerate(SHEETS, 1)], open('table.json', 'w'), indent=1)
    json.dump(dict(table='table.json', reader='Claude, 2026-12-31, against wood-carvings.md: at most two kinds of thing, none of another building', approved=dict(point=4124, words='the rest are good')), open('art-table.json', 'w'), indent=1)
