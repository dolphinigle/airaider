"""the trial: the 30 of pilot.json read twice (the second under the tag -b), then built"""
import sys; from read import *
if __name__ == '__main__':
    q = queue.Queue(); [q.put((u, k, t)) for t in ('', '-b') for u in PILOT for k in range(3)]; n = [0]
    def go():
        while True:
            try: u, k, t = q.get_nowait()
            except queue.Empty: return
            try: ask(u, k, load(u)[0], t); n[0] += 1
            except Exception as e: print('ERR', u, k, t, repr(e)[:200], flush=True)
            n[0] % 20 or print(time.strftime('%H:%M'), n[0], q.qsize(), flush=True)
    X = [threading.Thread(target=go) for _ in range(9)]; [x.start() for x in X]; [x.join() for x in X]; print('END', n, flush=True)
