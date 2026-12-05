"""E-0462: where a sheet's cyan lines run: rows / columns where cyan covers 40%+ of the width / height (or of one row band)."""
import sys, numpy as np
from PIL import Image
def lines(path):
  return lines_arr(np.asarray(Image.open(path).convert('RGBA')))
def lines_arr(a):
  a=a.astype(int); r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
  cy=(g>170)&(b>170)&(r<120)&(al>128); H,W=cy.shape
  rows=[y for y in range(H) if cy[y].mean()>0.4]
  def grp(v):
    out=[]
    for x in v:
      if out and x-out[-1][-1]<=3: out[-1].append(x)
      else: out.append([x])
    return [round(sum(g)/len(g)) for g in out]
  rows=grp(rows); edges=[0]+rows+[H]
  bands=[(edges[i],edges[i+1]) for i in range(len(edges)-1) if edges[i+1]-edges[i]>40]
  cols=[grp([x for x in range(W) if cy[y0:y1,x].mean()>0.4]) for y0,y1 in bands]
  return rows,bands,cols
if __name__=='__main__':
  for p in sys.argv[1:]: print(p.split('/')[-2] if 'raw' in p else p[-60:], lines(p))
