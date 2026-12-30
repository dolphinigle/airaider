"""Which name a recording fits, by a small sound-and-text model (CLAP, laion/clap-htsat-unfused as ONNX, runs here, offline): Claude cannot hear.  raw/ears/venv/bin/python ears.py index | find 'text' ... | test"""
import json, pathlib, subprocess, sys, numpy as np, onnxruntime as ort
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
H = pathlib.Path(__file__).resolve().parent; R = H / 'raw/ears'; SR = 48000; N = 10 * SR
def mels():                                                    # slaney scale and norm, 64 bands, 50 to 14,000 Hz, as the model was trained
    hz = lambda m: np.where(m < 15, 200 / 3 * m, 1000 * np.exp(np.log(6.4) / 27 * (m - 15))); mel = lambda f: f / (200 / 3) if f < 1000 else 15 + np.log(f / 1000) / np.log(6.4) * 27
    p = hz(np.linspace(mel(50), mel(14000), 66)); f = np.linspace(0, SR / 2, 513)[:, None]; w = np.maximum(0, np.minimum((f - p[:-2]) / np.diff(p)[:-1], (p[2:] - f) / np.diff(p)[1:])); return w * 2 / (p[2:] - p[:-2])
B = mels(); W = np.hanning(1025)[:-1]
def spec(x):                                                   # 10 s: longer is cut, shorter is repeated then padded
    x = x[:N]; x = np.tile(x, N // max(1, len(x))) if len(x) < N else x; x = np.pad(x, (0, N - len(x))); x = np.pad(x, 512, 'reflect')
    f = np.lib.stride_tricks.sliding_window_view(x, 1024)[::480] * W; return (10 * np.log10(np.maximum(1e-10, np.abs(np.fft.rfft(f, axis=1))**2 @ B))).astype('f4')
def opt(): o = ort.SessionOptions(); o.intra_op_num_threads = 2; o.inter_op_num_threads = 1; return o
@lru_cache(None)
def sess(k): return ort.InferenceSession(str(R / f'model/onnx/{k}_model.onnx'), opt())
def out(k, **i): y = sess(k).run(None, i)[0]; return y / np.linalg.norm(y, axis=1, keepdims=True)
def ear(xs): return np.concatenate([out('audio', input_features=np.stack([spec(x) for x in xs[i:i + 8]])[:, None]) for i in range(0, len(xs), 8)])     # many 48 kHz mono pieces at once
@lru_cache(None)
def tok(): from tokenizers import Tokenizer; return Tokenizer.from_file(str(R / 'model/tokenizer.json'))
def text(ts): return np.concatenate([out('text', **{k: np.array([v]) for k, v in (('input_ids', e.ids), ('attention_mask', [1] * len(e.ids))) if k in [i.name for i in sess('text').get_inputs()]}) for e in (tok().encode(t) for t in ts)])
def load(p, a=0, d=10): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', str(a), '-t', str(d), '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, 'f4')
def files():
    D = [H / 'raw/lib', H / 'raw/bsb'] + [H.parent / 'E-0729-the-sounds-of-the-covers-flying-off-and-of-the-fort/raw' / x for x in ('lib', 'bsb')]; o = {}
    for p in sorted((H.parents[1] / 'v6/apps/game/sound/audio').rglob('*.ogg')) + [p for d in D for p in sorted(d.rglob('*'))]:
        if p.suffix.lower() in ('.wav', '.ogg', '.flac') and p.name.lower() not in o: o[p.name.lower()] = p
    return list(o.values())
SKIP = __import__('re').compile(r'NarratorVoice|v6-voice|Interface|UI,|UI_|\bUI\b|Braam|Bram_|Riser|Stinger|STNGR|Downer|Controller|SuperCart|Traffic|Mini Cooper|Jeep|Seat Ibiza|Train|Tram|AEROJ|AEROInt|AERORad|Spaceship|Starship|Droid|DSGN(Bass|Boom|Rise|Synth)|susvib|KSHarp|LDFlute|MOHorn|VlnEns|pizzT|SHTrumpet|tenortbn|Marimba|Howitzer|FOOTSTEP|voice_|Kieuk|Little Fighter|EMOTE|MUSC|Telephone|Typewriter|Hair ?Dryer|MaskFoley|Match|basketball', __import__('re').I)       # nothing the list wants, not worth the time
def index():
    f = R / 'index.npz'; old = dict(zip(*(lambda z: (z['k'].tolist(), z['v']))(np.load(f)))) if f.exists() else {}; T = [p for p in files() if str(p) not in old and not SKIP.search(p.name)]; print(len(old), 'known,', len(T), 'new', flush=True)
    for i in range(0, len(T), 64):
        with ThreadPoolExecutor(3) as X: A = [(str(p), x) for p, x in zip(T[i:i + 64], X.map(load, T[i:i + 64])) if len(x) > 2000]
        if A: old.update(zip([a for a, _ in A], ear([x for _, x in A])))
        np.savez(R / 'index.tmp.npz', k=np.array(list(old)), v=np.array(list(old.values()))); (R / 'index.tmp.npz').replace(f)
    print(len(old))
def find(q, n=8): z = np.load(R / 'index.npz'); s = text(q) @ z['v'].T; return [[(round(float(r[i]), 2), z['k'][i]) for i in np.argsort(-r)[:n]] for r in s]
if __name__ == '__main__':
    if sys.argv[1] == 'index': index()
    if sys.argv[1] == 'find':
        for q, r in zip(sys.argv[2:], find(sys.argv[2:])): print('##', q); [print('  ', s, k.split('/')[-1][:90]) for s, k in r]
