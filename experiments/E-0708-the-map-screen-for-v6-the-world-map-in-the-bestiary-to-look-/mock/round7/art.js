// the painted pictures, and the switch between them and the mock (a hash of a chapter opens the mock)
{const A=[['merc-left-2','C · Bookmarks at the left'],['merc-side-2','A · Bookmarks at the right'],['merc-top-2','B · Bookmarks at the top']];
const $=s=>document.querySelector(s);$('#art').innerHTML=A.map(([f,t])=>`<figure><figcaption>${t}</figcaption><img src="art/${f}.webp" alt="${t}" width="1672" height="941"></figure>`).join('');
const show=v=>{$('#art').hidden=v!=='art';$('#mk').hidden=v==='art';document.querySelectorAll('#v0 button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));if(v!=='art')openBook()};
$('#v0').addEventListener('click',e=>{const v=e.target.dataset.v;if(v)show(v)});show(START.length<2||START==='#painted'?'art':'mock')}
