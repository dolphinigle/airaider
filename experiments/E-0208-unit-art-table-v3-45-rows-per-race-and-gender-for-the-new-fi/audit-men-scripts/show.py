import json,sys
race=sys.argv[1]; keys=sys.argv[2].split(',')
for x in json.load(open(f'table/{race}-man.json')):
  if x['key'] in keys:
    print(f"## {x['key']} | {x['name']} | {x['body']} | {x['furry']} | {x['archetype_family']} | {x['clothing_family']}")
    print('  pers:',x['personality'],'| expr:',x['expression'])
    print('  gear:',x['gear'])
    print('  colors:',' '.join(f'{a}{b}' for a,b in x['colors']))
