import look as K, tidy as T, sys; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
Q='The same game picture before and after an edit. It should have lost: %s. Short: 1 Is each of these really gone? 2 Any spot in the second that looks patched, smeared, blurred, with a visible edge or a ghost? Where? 3 Anything else changed?'
def one(i): k=i[:-2]; return k,K.L.ask([Image.open(f'raw/pics/{p}.png').convert('RGB') for p in (f'f-{i}f',f't-{k}f')],Q%T.D[i])
with X(6) as x: [print('==',n,a,'\n') for n,a in x.map(one,T.D)]
