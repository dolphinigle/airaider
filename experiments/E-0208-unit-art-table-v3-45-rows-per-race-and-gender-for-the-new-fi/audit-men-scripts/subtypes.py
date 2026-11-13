import json
D='/home/irvan/airaider/experiments/E-0208-unit-art-table-v3-45-rows-per-race-and-gender-for-the-new-fi/'
R={('human','polearm'):'landsknecht breastplate and slashed doublet',('human','weapon-and-shield'):'polished full plate with lion tabard',
('human','dual-wield'):'single pauldron and bracers',('human','alchemy'):'vial harness',('elf','unorthodox-melee'):'black harness and ragged hip-cloak',
('elf','mining'):'miner\'s tool harness',('catkin','blood-magic'):'crimson harness and loincloth',('human','unarmed'):'fighting pants and hip sash',
('human','unorthodox-ranged'):'steppe hide cape and felt trousers',('catkin','athletics'):'bare chest, sash and work trousers',
('human','beast-form'):'fur-trimmed loincloth and war paint',('catkin','unorthodox-ranged'):'leaf loincloth and dart pouch',
('orc','spirit-nature'):'hide loincloth and antler mantle',('dragonkin','natural-weapons'):'fur loincloth and broken manacles',
('human','lore'):'ink-stained scholar\'s waistcoat',('elf','tailoring'):'tailor\'s waistcoat and gartered sleeves',
('catkin','unorthodox-magic'):'brocade waistcoat and fringed shawl',('elf','dark-magic'):'high-buttoned black greatcoat',
('wolfkin','survival'):'hooded waxed travel greatcoat'}
for race in {k[0] for k in R}:
  p=D+f'table/{race}-man.json'; rows=json.load(open(p))
  for r in rows:
    if (race,r['key']) in R:
      r['clothing_subtype']=R[(race,r['key'])]
      if r['action']=='keep': r['action']='edit'
      n='audit: clothing_subtype renamed from a generic label to name the variant'
      r['change']=(r['change']+'; '+n) if r['change'] else n
  json.dump(rows,open(p,'w'),indent=1,ensure_ascii=False)
