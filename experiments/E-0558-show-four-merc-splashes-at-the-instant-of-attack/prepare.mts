import {readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {specFor} from '../../v6/tools/merc-looks/prepare.ts';
import {INSET_LAYOUT, offlinePrompts, writePrompts} from '../../v6/tools/merc-looks/prompts.ts';
import {OPAQUE_SPLASH} from '../../v5/src/unitart/prompts.ts';
const looks = JSON.parse(readFileSync(new URL('../../v6/tools/merc-looks/looks.json', import.meta.url),'utf8'));
const studies = [
  ['hammer','wolfkin-man/two-handed-heavy-5',
    'Low three-quarter view. The massive bara wolf is completely airborne, both boots high above his shadow. At the start of a crushing overhead downswing he drives the hammer forward in both fists above his ears, elbows bent, fangs bared. One knee punches up, the other leg trails behind, tail streaming back',
    'A shattered basalt stair above a molten iron sluice. Chips of stone still fly from his last step. Orange furnace light catches the underside of his fur against cold blue smoke'],
  ['arrow','elf-woman/bow-6',
    'View from water level. She skids on one bent knee across flooded tiles, the other boot planted ahead. Twisting back over her hip, she releases an arrow diagonally toward us. Her drawing fingers spring open beside her cheek as the bow flexes forward. Her braid whips through the spray',
    'A moonlit palace cistern under broken jade arches. A fan of silver water curls behind the sliding knee, scattering the reflection of a red paper lantern'],
  ['fire','dragonkin-man/fire-magic-4',
    'Seen from above at an angle, he spins on the ball of one foot, the other leg swept back. One burning fan scythes low past his shin while the other sweeps high behind his horns. His eyes find the next target as his coat and tail spiral out',
    'A rain-blackened theatre stage with copper floor inlay, torn indigo curtains and rows of empty seats. Two curved ribbons of orange fire reflect in the wet boards'],
  ['shield','northerner-woman/weapon-and-shield-4',
    'Three-quarter side view. She smashes clean through a wooden door with her shield shoulder first. At impact her forward boot breaks the threshold, rear foot still pushing off, cheek just above the tilted shield. Her sword arm trails low behind her. Her braid flies straight back',
    'A snowbound watchtower at dawn. Splintered oak boards spring apart around the shield rim. A shaft of golden daylight cuts through the dusty blue darkness of the guardroom'],
];
// The second pair changes only the instant of action and the camera.
for (const [original,action] of [
  ['arrow','The shot has flown. From just above the water, a huge foreshortened arrowhead rushes past us at lower left, its red fletching well clear of the bow. Behind it she twists back in a knee slide, bow arm extended, empty string straight, drawing hand snapped open behind her ear'],
  ['shield','Low side view. She bursts left to right through the oak door like a sprinter, torso pitched far forward, shoulder driving her black shield through the boards. Her lead knee is up and rear boot kicks high behind her. The snapped iron latch flies ahead of the shield. Sword and braid stream back'],
]) {
  const [,id,,place]=studies.find(([name])=>name===original)!;
  studies.push([original+'-impact',id,action,place]);
}
const words=(s:string)=>s.trim().split(/\s+/).length;
for (const [name,id,action,vignette] of studies) {
  const dir=fileURLToPath(new URL('./raw/'+name+'/',import.meta.url));
  const look=looks[id];
  const make=(row:any)=>({...specFor(id,row),_offlinePoseDelivery:'webp-q95-v1' as const,_offlineArtLayout:INSET_LAYOUT,_offlineSplashDelivery:OPAQUE_SPLASH});
  const old=offlinePrompts(make(look));
  const revised={...look,action,vignette};
  const spec=make(revised);
  const prompts=offlinePrompts(spec);
  assert.equal(prompts.sheet,old.sheet);
  const splash=prompts.splash.replace(/^Splash: .*$/m,'Splash: '+action+'. Show the entire figure and weapon with painted space on every side inside the left panel. Keep the face clear.');
  assert(splash.includes(vignette) && splash.includes(action) && splash.includes('768 × 1024') && splash.trim().split('\n').at(-1)?.includes('#FF00FF'));
  if(!existsSync(dir)){
    mkdirSync(dir,{recursive:true});
    writePrompts(spec,dir);
    writeFileSync(resolve(dir,'concept.json'),JSON.stringify({id,...revised},null,2)+'\n',{flag:'wx'});
    writeFileSync(resolve(dir,'splash-prompt.txt'),splash.trimEnd()+'\n');
  }
  assert.equal(readFileSync(resolve(dir,'splash-prompt.txt'),'utf8').trimEnd(),splash.trimEnd());
  assert.equal(readFileSync(resolve(dir,'sheet-prompt.txt'),'utf8').trimEnd(),old.sheet.trimEnd());
  if(name.endsWith('-impact')){
    const first=resolve(dir,'..',name.slice(0,-7));
    const before=readFileSync(resolve(first,'splash-prompt.txt'),'utf8').trimEnd();
    const fixed=(text:string)=>text.replace(/^Splash: .*$/m,'');
    assert.equal(fixed(splash.trimEnd()),fixed(before));
    assert.equal(readFileSync(resolve(first,'sheet-prompt.txt'),'utf8'),readFileSync(resolve(dir,'sheet-prompt.txt'),'utf8'));
    console.log(name,id,words(before),words(splash));
  } else console.log(name,id,words(old.splash),words(splash));
}
