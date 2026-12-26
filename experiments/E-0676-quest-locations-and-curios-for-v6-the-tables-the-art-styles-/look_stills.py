"""E-0676: Haiku looks at each curio in its room, before and after. look_stills.py [id ..]"""
import sys, os; from PIL import Image; from concurrent.futures import ThreadPoolExecutor; from look import ask; import stills as S
def go(k):
    q = S.CUR[k][0]; room, skill, _ = S.CAST[k]; a, b = [Image.open(f'raw/play/final/{k}-{z}.jpg') for z in 'ab']; m = Image.new('RGB', (1600, 1810)); m.paste(a, (0, 0)); m.paste(b, (0, 910)); f = f'raw/play/final/both-{k}.jpg'; m.resize((1200, 1357)).save(f, quality=90); how = next(h for s, h, _ in q['skills'] if s == skill)
    t = f"""Two moments of a fantasy game, top then bottom. Three heroes stand at the left and in the middle; the front one ({skill}: {how}) deals with the thing at the right: {q['concept']} Bottom: {q['after']}
Answer, one short line each. 1) SIZE beside the heroes: believable, too big or too small? By how much? 2) FACING: does the front, face or lock of the thing at the right point towards the heroes (left)? 3) Does the front hero cover it or stand far from it? 4) Does everything stand on the ground? 5) Would a player understand the top picture without words? 6) Anything clearly broken? Last line: OK, or FIX: what."""
    o = ask(t, f); open(f'raw/play/final/{k}.txt', 'w').write(o); L = [l for l in o.splitlines() if l.strip()]; return f"{k} {q['name']} | {' | '.join(L[:3])[:420]} | {L[-1][:260]}"
if __name__ == '__main__':
    with ThreadPoolExecutor(7) as ex: print(*ex.map(go, sys.argv[1:] or [k for k in S.CAST if os.path.exists(f'raw/play/final/{k}-a.jpg')]), sep='\n')
