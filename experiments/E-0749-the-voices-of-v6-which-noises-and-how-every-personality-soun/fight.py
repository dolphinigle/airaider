"""The fight set with bare directions, two takes of each: python3 fight.py send | get"""
import json, sys, gbatch, record, pilot, noises
O = record.H/'raw/fight'; F = record.H/'raw/fight.json'
G = next(g for g in noises.N if g[0] == 'Fights')
J = {f"s-{r[0].lower().replace(' ', '-')}-{i+1}-{t}": x for r in G[2] for i, x in enumerate(r[5]) for t in (1, 2)}
if __name__ == '__main__':
    if sys.argv[1] == 'send': gbatch.send(json.load(open(pilot.O/'voices.json'))['tsundere--woman'], J, O, F)
    else: gbatch.get(F, O)
