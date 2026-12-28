// the painted pictures, and the switch between them and the mock (a hash of a chapter opens the mock)
{const A=[['relics-2','The finished look: Relics, the Spirit page'],['enemies-1','1 · The journal: Enemies'],['map-1','2 · The journal: Map'],['relics-1','3 · The journal: Relics'],['enemies-2','4 · Another idea, an illuminated book: Enemies']];
const $=s=>document.querySelector(s);$('#art').innerHTML=A.map(([f,t])=>`<figure><figcaption>${t}</figcaption><img src="art/${f}.webp" alt="${t}" width="1672" height="941"></figure>`).join('');
const show=v=>{$('#art').hidden=v!=='art';$('#mk').hidden=v==='art';document.querySelectorAll('#v0 button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));if(v!=='art')openBook()};
$('#v0').addEventListener('click',e=>{const v=e.target.dataset.v;if(v)show(v)});show(START==='#painted'?'art':'mock')}
