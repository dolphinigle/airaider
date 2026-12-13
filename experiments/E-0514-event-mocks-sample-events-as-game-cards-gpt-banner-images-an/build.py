s=open('index-r3.html').read()
css=open('mocks.css').read()+open('mocks2.css').read(); sec=open('mocks.html').read(); sec2=open('mocks2.html').read(); js=open('mocks.js').read()
s=s.replace('family=Inter:wght@400;600;700&family=Space+Grotesk','family=Inter:wght@400;600;700&family=Spectral+SC:wght@700&family=Space+Grotesk',1)
s=s.replace('</style>',css+'</style>',1)
s=s.replace('<nav><a href="#rarity"','<nav><a href="#mocks2" id="t-mocks2">5 · Picture with the cast</a><a href="#mocks" id="t-mocks">4 · Event mocks</a><a href="#rarity"',1)
s=s.replace('<section id="s-rarity">',sec2+sec.replace('<section id="s-mocks">','<section id="s-mocks" hidden>')+'<section id="s-rarity" hidden>',1)
old="const show=()=>{const x=location.hash.slice(1),h=['value','draft'].includes(x)?x:'rarity';for(const k of ['rarity','value','draft'])"
assert old in s
s=s.replace(old,"const show=()=>{const x=location.hash.slice(1),h=['mocks','rarity','value','draft'].includes(x)?x:'mocks2';for(const k of ['mocks2','mocks','rarity','value','draft'])",1)
s=s.replace('</body></html>',js+'</body></html>',1)
old2='content="A design draft for a fantasy mercenary-company game\'s weekly events in two rounds: how to value an event against the economy, every reward and trigger, and the earlier audit, games survey and core questions. Dark page with tabs and tables."'
assert old2 in s
s=s.replace(old2,'content="A design draft for a fantasy mercenary-company game\'s weekly events: sample events drawn as game cards, with painted scenes that have animated character sprites standing in them and three gender versions of each picture, then how to value an event against the economy, every reward and trigger, and the earlier audit and core questions. Dark page with tabs, cards and tables."',1)
open('index.html','w').write(s)
