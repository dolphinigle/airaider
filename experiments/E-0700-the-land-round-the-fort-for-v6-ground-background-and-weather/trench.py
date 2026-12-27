import numpy as np, sys; from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((2332,1010 if 'tg-' in sys.argv[1] else 972),Image.LANCZOS),float)
for y0,y1 in ((764,772),(772,784),(784,800),(800,830),(830,870),(870,920),(920,965)): b=a[y0:y1]; print(y0,y1,'under the path',b[:,1146:1178].mean((0,1)).round().astype(int),'left',b[:,1040:1110].mean((0,1)).round().astype(int),'right',b[:,1215:1290].mean((0,1)).round().astype(int))
