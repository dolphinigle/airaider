"""A room's one foreground without painting the room again: the tool lifts it out by name (WF), code lines it up with the room and then takes the ROOM's own pixels under its shape, so it can go back over the people exactly where it was.
  python3 lift.py ask <room picture> "<the foreground, named>"  -> prompts/rooms/<r>-WF.txt      python3 lift.py cut <room picture> -> raw/pics/rooms/<r>-front.png"""
import sys, shutil, rooms as N, room as R, numpy as np, scipy.ndimage as nd; from PIL import Image
what, r = sys.argv[1:3]; it = sys.argv[3] if len(sys.argv) > 3 else ''; sys.argv = sys.argv[:1]; D = R.H/'raw/pics/rooms'
if what == 'ask': (R.H/f'prompts/rooms/{r}-WF.txt').write_text(N.WF.format(it=it)+R.STYLE+'\nBackground: fully transparent.\n')
else:
    import stage; shutil.copy(D/f'{r}.png', D/f'{r}-W.png'); f = stage.front(r); a = np.asarray(f.getchannel('A')); l, n = nd.label(a > 60); s = nd.sum(a > 60, l, range(1, n+1)); keep = nd.binary_dilation(np.isin(l, [i+1 for i in range(n) if s[i] > .02*s.max()]), iterations=2); f.putalpha(Image.fromarray((a*keep).astype('uint8'))); w = Image.open(D/f'{r}.png').convert('RGBA').resize(f.size, Image.LANCZOS); w.putalpha(f.getchannel('A')); w.save(D/f'{r}-front.png'); print('front', w.getbbox(), 'covers', round(float((np.asarray(w)[..., 3] > 128).mean()), 3))
