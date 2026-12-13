# E-0514 round 4: adds tab 6 (fifteen sample events) to the live events page and swaps Kitchen Pride's picture for its men-only redraw.
# Usage: python3 build3.py <live index.html> <out index.html>
import sys
s=open(sys.argv[1]).read()
def rep(old,new):
    global s
    assert s.count(old)==1,old[:80]
    s=s.replace(old,new)
rep('<nav><a href="#mocks2" id="t-mocks2">','<nav><a href="#samples" id="t-samples">6 · Fifteen samples</a><a href="#mocks2" id="t-mocks2">')
rep("const show=()=>{const x=location.hash.slice(1),h=['mocks','rarity','value','draft'].includes(x)?x:'mocks2';for(const k of ['mocks2','mocks','rarity','value','draft'])",
    "const show=()=>{const x=location.hash.slice(1),h=['mocks2','mocks','rarity','value','draft'].includes(x)?x:'samples';for(const k of ['samples','mocks2','mocks','rarity','value','draft'])")
rep('<section id="s-mocks2" hidden>',open('mocks3.html').read()+'<section id="s-mocks2" hidden>')
rep('</style>',open('mocks3.css').read()+'</style>')
rep("pic:'ev-'+e.id","pic:e.id==='kitchen'?'r4-kitchen-m':'ev-'+e.id")
rep("kitchen:['Men only','Brakka, a man','Mock note, not on the real card: this picture was drawn before the rule, so its cook is Brakka but the queue behind him is mixed. The men-only redraw would pass the $0.50 cap.']",
    "kitchen:['Men only','Brakka, a man (redrawn men only with the raised budget)']")
rep('</body></html>',open('mocks3.js').read()+'</body></html>')
# round 5: tab 7, the hot takes, the page's new start
rep('<nav><a href="#samples" id="t-samples">','<nav><a href="#hot" id="t-hot">7 · Hot variety</a><a href="#samples" id="t-samples">')
rep("h=['mocks2','mocks','rarity','value','draft'].includes(x)?x:'samples';for(const k of ['samples',","h=['samples','mocks2','mocks','rarity','value','draft'].includes(x)?x:'hot';for(const k of ['hot','samples',")
rep('<section id="s-samples" hidden>',open('mocks4.html').read()+'<section id="s-samples" hidden>')
open(sys.argv[2],'w').write(s)
