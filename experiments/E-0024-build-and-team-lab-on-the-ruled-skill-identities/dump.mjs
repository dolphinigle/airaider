import fs from 'fs';
const s=fs.readFileSync('skill-identities.html','utf8');const i=s.lastIndexOf('<script>');const j=s.indexOf('const BUILDS',i);
const code=s.slice(i+8,j)+';return {S,A,FAM};';
const {S,A,FAM}=new Function(code)();
const r=a=>a&&a.length?a.join(','):'-';
let out='# Battle skills (identity pass, page v107)\n\nAttributes: '+Object.entries(A).map(([k,v])=>`${k}=${v[1]}`).join('; ')+'\n\nRanks: own ranks 1 (front) to 4 (back); "from" = ranks the user can use it from, "hits" = foe ranks it can target; area = hits every foe in those ranks.\n';
for(const k of Object.keys(FAM)){out+=`\n## Family: ${FAM[k][0]}\n`;for(const x of S.filter(x=>x.f===k)){
out+=`\n### ${x.n} (${x.r}) — ${Object.entries(x.a).map(([a,v])=>a+' '+v).join(', ')}; home ranks from ${r(x.rk.f)} hits ${r(x.rk.h)}${x.rk.t?' ('+x.rk.t+')':''}\n`;
if(x.id)out+=`Identity: ${x.id}\n`; if(x.lacks)out+=`Lacks: ${x.lacks}\n`;
for(const c of x.ab)out+=`- ${c[0]} [from ${r(c[1])} → hits ${r(c[2])}${c[3]?', area':''}]: ${c[4]}\n`;
if(x.squad&&x.squad.length)out+=`Squad fit: ${x.squad.join(' | ')}\n`; if(x.note)out+=`Note: ${x.note}\n`;}}
fs.writeFileSync('skills-digest.md',out.replace(/<[^>]+>/g,''));console.log(out.length);
