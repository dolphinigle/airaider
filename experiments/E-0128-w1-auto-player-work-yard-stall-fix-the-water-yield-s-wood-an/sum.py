import json,sys
rows=[json.loads(l) for l in open(sys.argv[1]) if l.startswith('{')]
late=[r['seed'] for r in rows if r['waterBy'] is None or r['waterBy']>6]
print('n',len(rows))
print('water yield after week 6:',len(late),late, {r['seed']:r['waterBy'] for r in rows if r['seed'] in late})
print('drink leave by 12:',[(r['seed'],r['thirst12']) for r in rows if r['thirst12']])
print('drink leave by 40:',[(r['seed'],r['thirst']) for r in rows if r['thirst']], 'total',sum(r['thirst'] for r in rows))
print('food leave by 40:',[(r['seed'],r['hunger']) for r in rows if r['hunger']], 'total',sum(r['hunger'] for r in rows))
print('wood <0.05 before w8:',[(r['seed'],r['woodZero']) for r in rows if r['woodZero']])
print('wood <1 before yield (w<=8):',[(r['seed'],r['woodLow']) for r in rows if r['woodLow']])
import statistics as st
print('median gold',st.median(r['gold'] for r in rows),'median mercs',st.median(r['mercs'] for r in rows))
print('seeds 1-6 waterBy',[r['waterBy'] for r in rows if r['seed']<=6],'thirst12 sum 1-6',sum(r['thirst12'] for r in rows if r['seed']<=6))
