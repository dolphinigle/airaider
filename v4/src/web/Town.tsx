// The base at night (DD's hamlet screen): a painted-looking backdrop and the buildings as clickable silhouettes with signs. Display only.
import type { ReactNode } from 'react';
import type { BKey } from './camp-look';

// a deterministic star field (cosmetic)
const STARS = (() => {
  let x = 7;
  const r = (): number => ((x = (x * 16807) % 2147483647) / 2147483647);
  const out: string[] = [];
  for (let i = 0; i < 170; i++) {
    const a = 0.25 + r() * 0.7, s = r() < 0.12 ? 2 : 1;
    out.push(`${(r() * 100).toFixed(2)}vw ${(r() * 46).toFixed(2)}vh 0 ${s - 1}px rgba(255, 246, 220, ${a.toFixed(2)})`);
  }
  return out.join(', ');
})();

export function TownBackdrop({ dim = false }: { dim?: boolean }) {
  return (
    <div className={`town-bg ${dim ? 'dim' : ''}`} aria-hidden>
      <div className="sky" />
      <div className="stars" style={{ boxShadow: STARS }} />
      <div className="moon" />
      <div className="cloud c1" /><div className="cloud c2" /><div className="cloud c3" />
      <svg className="far" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="mtn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2340" /><stop offset="1" stopColor="#15111f" /></linearGradient>
          <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1524" /><stop offset="1" stopColor="#0e0a12" /></linearGradient>
        </defs>
        <path d="M0 300 L90 220 L160 255 L260 150 L340 230 L420 190 L520 120 L600 200 L700 170 L790 240 L900 160 L980 210 L1080 130 L1180 220 L1260 180 L1360 240 L1450 170 L1600 250 L1600 420 L0 420 Z" fill="url(#mtn)" opacity="0.85" />
        {/* the old manor on the hill, one window still lit */}
        <path d="M1080 330 Q1180 250 1330 300 L1400 420 L1020 420 Z" fill="url(#hill)" />
        <g fill="#0f0b14">
          <rect x="1150" y="225" width="120" height="80" /><polygon points="1140,230 1210,185 1280,230" />
          <rect x="1165" y="160" width="22" height="80" /><polygon points="1160,165 1176,130 1192,165" />
          <rect x="1240" y="190" width="18" height="50" /><polygon points="1236,195 1249,170 1262,195" />
        </g>
        <rect x="1205" y="250" width="8" height="12" fill="#c8372d" opacity="0.85" className="manor-win" />
        <path d="M0 360 Q200 300 420 340 Q640 380 860 330 Q1060 290 1260 350 Q1440 395 1600 340 L1600 420 L0 420 Z" fill="url(#hill)" />
        {/* far rooftops with a few lit windows */}
        <g fill="#0d0a10">
          <path d="M0 420 L0 372 L40 350 L80 372 L80 360 L120 335 L160 360 L160 380 L230 380 L260 352 L300 380 L360 380 L360 360 L400 340 L440 360 L440 420 Z" />
          <path d="M520 420 L520 380 L560 356 L600 380 L660 380 L690 340 L720 380 L760 380 L760 365 L800 345 L840 365 L840 420 Z" />
          <path d="M1380 420 L1380 370 L1420 345 L1460 370 L1500 370 L1530 348 L1560 370 L1600 360 L1600 420 Z" />
        </g>
        <g fill="#ffb347" opacity="0.75">
          <rect x="30" y="382" width="6" height="7" /><rect x="128" y="368" width="6" height="7" /><rect x="410" y="372" width="6" height="7" />
          <rect x="575" y="390" width="6" height="7" /><rect x="800" y="380" width="6" height="7" /><rect x="1420" y="385" width="6" height="7" /><rect x="1535" y="380" width="6" height="7" />
        </g>
      </svg>
      <div className="plaza" />
      <div className="lamp l1"><i /></div><div className="lamp l2"><i /></div><div className="lamp l3"><i /></div><div className="lamp l4"><i /></div>
      <div className="town-fog" />
      <div className="town-vignette" />
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="bBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2030" /><stop offset="1" stopColor="#120d16" /></linearGradient>
          <linearGradient id="bRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e1724" /><stop offset="1" stopColor="#0b080e" /></linearGradient>
          <linearGradient id="bWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3e2c1e" /><stop offset="1" stopColor="#21170f" /></linearGradient>
          <radialGradient id="bWin" cx="0.5" cy="0.6" r="0.7"><stop offset="0" stopColor="#fff2bd" /><stop offset="0.45" stopColor="#ffbf55" /><stop offset="1" stopColor="#b8560f" /></radialGradient>
          <radialGradient id="bFire" cx="0.5" cy="0.9" r="0.9"><stop offset="0" stopColor="#fff0a0" /><stop offset="0.3" stopColor="#ff9a2a" /><stop offset="0.7" stopColor="#a82d08" /><stop offset="1" stopColor="#2a0a04" /></radialGradient>
          <linearGradient id="bCanvas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3038" /><stop offset="1" stopColor="#1a1418" /></linearGradient>
          <linearGradient id="bRock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#262030" /><stop offset="1" stopColor="#0e0b12" /></linearGradient>
        </defs>
      </svg>
    </div>
  );
}

// ------------------------------------------------------------ building silhouettes (viewBox units; windows use class "win")

const W = ({ x, y, w, h, arch = false }: { x: number; y: number; w: number; h: number; arch?: boolean }) => (
  <g>
    {arch ? <path className="win" d={`M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h} Z`} /> : <rect className="win" x={x} y={y} width={w} height={h} />}
    <path d={`M${x + w / 2} ${y + (arch ? 2 : 0)} V${y + h} M${x} ${y + h * 0.55} H${x + w}`} stroke="#1a1016" strokeWidth="2.5" />
  </g>
);

const ART: Record<Exclude<BKey, 'prestige'>, { vb: string; art: ReactNode }> = {
  tavern: {
    vb: '0 0 250 235', art: (
      <>
        <rect x="160" y="18" width="20" height="60" fill="url(#bRoof)" />
        <polygon points="18,98 125,22 232,98" fill="url(#bRoof)" stroke="#3b2d42" strokeWidth="2" />
        <rect x="34" y="92" width="182" height="143" fill="url(#bBody)" />
        <path d="M34 120 H216 M34 165 H216" stroke="#0c080e" strokeWidth="3" />
        <W x={52} y={104} w={30} h={30} /><W x={110} y={104} w={30} h={30} /><W x={168} y={104} w={30} h={30} />
        <W x={48} y={178} w={38} h={30} /><W x={164} y={178} w={38} h={30} />
        <path className="win" d="M104 235 V196 A16 16 0 0 1 136 196 V235 Z" />
        <path d="M216 128 H244 M238 128 V140" stroke="#2b2030" strokeWidth="4" />
        <rect x="226" y="140" width="22" height="26" rx="3" fill="url(#bWood)" stroke="#5a4326" />
        <circle className="win" cx="125" cy="70" r="9" />
      </>
    ),
  },
  infirmary: {
    vb: '0 0 220 235', art: (
      <>
        <rect x="104" y="6" width="12" height="34" fill="#2a2030" /><rect x="94" y="15" width="32" height="10" fill="#2a2030" />
        <polygon points="14,102 110,36 206,102" fill="url(#bRoof)" stroke="#3b2d42" strokeWidth="2" />
        <rect x="24" y="96" width="172" height="139" fill="url(#bBody)" />
        <circle className="win" cx="110" cy="76" r="12" />
        <W x={40} y={116} w={26} h={50} arch /><W x={154} y={116} w={26} h={50} arch />
        <path className="win" d="M94 235 V190 A16 16 0 0 1 126 190 V235 Z" />
        <rect x="104" y="128" width="12" height="36" fill="#7a1f1a" /><rect x="92" y="140" width="36" height="12" fill="#7a1f1a" />
      </>
    ),
  },
  forge: {
    vb: '0 0 240 205', art: (
      <>
        <rect x="26" y="8" width="28" height="90" fill="url(#bRoof)" />
        <ellipse cx="40" cy="8" rx="16" ry="5" className="ember" />
        <polygon points="8,88 205,56 232,64 232,84 8,108" fill="url(#bRoof)" stroke="#3b2d42" strokeWidth="2" />
        <rect x="18" y="92" width="206" height="113" fill="url(#bBody)" />
        <rect x="44" y="120" width="116" height="85" fill="url(#bFire)" className="fire" />
        <path d="M44 120 H160" stroke="#0c080e" strokeWidth="5" />
        <W x={184} y={112} w={26} h={24} />
        <path d="M168 205 V188 H160 V176 H214 V184 H196 V188 Q206 194 206 205 Z" fill="#09070b" />
      </>
    ),
  },
  barracks: {
    vb: '0 0 300 195', art: (
      <>
        <line x1="36" y1="4" x2="36" y2="40" stroke="#2a2030" strokeWidth="4" />
        <path d="M38 6 L72 13 L38 22 Z" fill="#6e1612" className="flag" />
        <polygon points="8,72 40,36 260,36 292,72" fill="url(#bRoof)" stroke="#3b2d42" strokeWidth="2" />
        <rect x="18" y="66" width="264" height="129" fill="url(#bBody)" />
        {[0, 1, 2, 3, 4, 5].map(i => <W key={i} x={34 + i * 41 + (i > 2 ? 18 : 0)} y={92} w={20} h={26} />)}
        <path className="win" d="M134 195 V150 A16 16 0 0 1 166 150 V195 Z" />
        <path d="M18 130 H282" stroke="#0c080e" strokeWidth="3" />
      </>
    ),
  },
  recruit: {
    vb: '0 0 340 235', art: (
      <>
        <rect x="170" y="24" width="40" height="80" fill="url(#bBody)" /><polygon points="164,28 190,0 216,28" fill="url(#bRoof)" stroke="#3b2d42" strokeWidth="2" />
        <W x={182} y={44} w={16} h={22} arch />
        <polygon points="8,104 110,42 214,104" fill="url(#bRoof)" stroke="#3b2d42" strokeWidth="2" />
        <rect x="18" y="98" width="186" height="137" fill="url(#bBody)" />
        <W x={34} y={122} w={30} h={30} /><W x={156} y={122} w={30} h={30} />
        <path className="win" d="M86 235 V184 A25 25 0 0 1 136 184 V235 Z" /><path d="M111 160 V235" stroke="#1a1016" strokeWidth="3" />
        {/* the stagecoach */}
        <rect x="228" y="150" width="88" height="12" rx="3" fill="#160f12" />
        <rect x="234" y="160" width="78" height="44" rx="6" fill="url(#bWood)" stroke="#4a3520" strokeWidth="2" />
        <rect className="win" x="246" y="168" width="22" height="18" /><rect className="win" x="278" y="168" width="22" height="18" />
        <g stroke="#3a2a1c" strokeWidth="3" fill="#0d0a0c"><circle cx="252" cy="214" r="17" /><circle cx="300" cy="214" r="17" /></g>
        <g stroke="#3a2a1c" strokeWidth="2"><path d="M252 197 V231 M235 214 H269 M300 197 V231 M283 214 H317" /></g>
        <line x1="316" y1="190" x2="338" y2="200" stroke="#2a2030" strokeWidth="4" />
      </>
    ),
  },
  merchant: {
    vb: '0 0 240 175', art: (
      <>
        <rect x="0" y="118" width="28" height="26" fill="url(#bWood)" stroke="#4a3520" /><rect x="6" y="96" width="22" height="22" fill="url(#bWood)" stroke="#4a3520" />
        <path d="M36 112 Q36 32 122 32 Q208 32 208 112 Z" fill="url(#bCanvas)" stroke="#4a3d48" strokeWidth="2" />
        <path d="M80 40 Q74 76 78 112 M122 32 V112 M164 40 Q170 76 166 112" stroke="#14101a" strokeWidth="3" fill="none" />
        <path className="win" d="M180 112 Q182 66 200 60 Q206 86 206 112 Z" opacity="0.9" />
        <rect x="28" y="108" width="190" height="34" fill="url(#bWood)" stroke="#4a3520" strokeWidth="2" />
        <g stroke="#3a2a1c" strokeWidth="3" fill="#0d0a0c"><circle cx="70" cy="150" r="20" /><circle cx="180" cy="150" r="20" /></g>
        <g stroke="#3a2a1c" strokeWidth="2"><path d="M70 130 V170 M50 150 H90 M180 130 V170 M160 150 H200" /></g>
        <line x1="218" y1="112" x2="240" y2="136" stroke="#2a2030" strokeWidth="4" />
        <line x1="214" y1="70" x2="214" y2="88" stroke="#2a2030" strokeWidth="2" /><rect className="win lantern" x="208" y="88" width="12" height="16" rx="3" />
      </>
    ),
  },
  training: {
    vb: '0 0 230 285', art: (
      <>
        <rect x="8" y="150" width="50" height="135" fill="url(#bBody)" /><polygon points="2,154 33,122 64,154" fill="url(#bRoof)" stroke="#3b2d42" strokeWidth="2" />
        <rect x="172" y="150" width="50" height="135" fill="url(#bBody)" /><polygon points="166,154 197,122 228,154" fill="url(#bRoof)" stroke="#3b2d42" strokeWidth="2" />
        <rect x="52" y="72" width="126" height="213" fill="url(#bBody)" />
        <polygon points="42,78 115,8 188,78" fill="url(#bRoof)" stroke="#3b2d42" strokeWidth="2" />
        <circle className="win" cx="115" cy="56" r="11" />
        <path d="M74 92 h20 v62 l-10 -9 l-10 9 Z" fill="#5a1914" /><path d="M136 92 h20 v62 l-10 -9 l-10 9 Z" fill="#5a1914" />
        <g fill="#8a6a3a"><rect x="111" y="96" width="8" height="54" transform="rotate(35 115 123)" /><rect x="111" y="96" width="8" height="54" transform="rotate(-35 115 123)" /></g>
        <W x={22} y={180} w={22} h={30} arch /><W x={186} y={180} w={22} h={30} arch />
        <W x={80} y={176} w={22} h={34} arch /><W x={128} y={176} w={22} h={34} arch />
        <path className="win" d="M97 285 V240 A18 18 0 0 1 133 240 V285 Z" />
      </>
    ),
  },
  mine: {
    vb: '0 0 270 205', art: (
      <>
        <path d="M0 205 Q30 70 130 52 Q230 40 270 205 Z" fill="url(#bRock)" stroke="#2e2638" strokeWidth="2" />
        <path d="M30 150 Q60 120 90 128 M180 100 Q210 96 230 130" stroke="#3a3048" strokeWidth="2" fill="none" />
        <path d="M104 205 V118 H166 V205 Z" fill="#050305" />
        <path d="M112 205 V150 Q135 136 158 150 V205 Z" className="win dimwin" opacity="0.45" />
        <rect x="96" y="112" width="10" height="93" fill="url(#bWood)" /><rect x="164" y="112" width="10" height="93" fill="url(#bWood)" /><rect x="88" y="102" width="94" height="14" fill="url(#bWood)" />
        <path d="M120 205 L96 260 M150 205 L176 260" stroke="#3a2a1c" strokeWidth="3" />
        <g fill="#0b080c"><path d="M196 172 H250 L244 196 H202 Z" /><circle cx="208" cy="200" r="6" /><circle cx="238" cy="200" r="6" /></g>
        <line x1="84" y1="128" x2="84" y2="205" stroke="#2a2030" strokeWidth="4" /><rect className="win lantern" x="78" y="128" width="12" height="15" rx="3" />
      </>
    ),
  },
  board: {
    vb: '0 0 210 205', art: (
      <>
        <rect x="30" y="40" width="13" height="165" fill="url(#bWood)" /><rect x="167" y="40" width="13" height="165" fill="url(#bWood)" />
        <polygon points="12,48 105,8 198,48 198,58 12,58" fill="url(#bRoof)" stroke="#3b2d42" strokeWidth="2" />
        <rect x="40" y="62" width="130" height="92" fill="url(#bWood)" stroke="#5a4326" strokeWidth="3" />
        <g className="papers">
          <rect x="52" y="72" width="30" height="38" fill="#d9c7a0" transform="rotate(-4 67 91)" />
          <rect x="92" y="70" width="28" height="34" fill="#cdb98e" transform="rotate(3 106 87)" />
          <rect x="130" y="74" width="28" height="40" fill="#e0cfa6" transform="rotate(-2 144 94)" />
          <rect x="66" y="116" width="34" height="30" fill="#c9b285" transform="rotate(5 83 131)" />
          <rect x="112" y="114" width="30" height="32" fill="#d6c299" transform="rotate(-6 127 130)" />
        </g>
        <g fill="#8a2a20"><circle cx="67" cy="75" r="2.5" /><circle cx="106" cy="73" r="2.5" /><circle cx="144" cy="77" r="2.5" /><circle cx="83" cy="119" r="2.5" /><circle cx="127" cy="117" r="2.5" /></g>
        <line x1="20" y1="70" x2="30" y2="70" stroke="#2a2030" strokeWidth="3" /><rect className="win lantern" x="12" y="70" width="12" height="16" rx="3" />
      </>
    ),
  },
};

export interface TownSpot { key: BKey; left: number; bottom: number; h: number; z: number }
/** where each building stands (percent of the town area); back row higher and smaller */
export const SPOTS: TownSpot[] = [
  { key: 'mine', left: 0.5, bottom: 30, h: 27, z: 1 },
  { key: 'training', left: 15, bottom: 30, h: 44, z: 1 },
  { key: 'forge', left: 29, bottom: 30, h: 29, z: 1 },
  { key: 'tavern', left: 55, bottom: 30, h: 38, z: 1 },
  { key: 'infirmary', left: 69, bottom: 30, h: 36, z: 1 },
  { key: 'barracks', left: 80, bottom: 30, h: 26, z: 1 },
  { key: 'recruit', left: 4, bottom: 4, h: 34, z: 2 },
  { key: 'board', left: 41, bottom: 3, h: 33, z: 3 },
  { key: 'merchant', left: 73, bottom: 4, h: 26, z: 2 },
];

export function BuildingArt({ k, lit }: { k: Exclude<BKey, 'prestige'>; lit: boolean }) {
  const a = ART[k];
  return <svg className={`bld-art ${lit ? 'lit' : 'dark'}`} viewBox={a.vb} preserveAspectRatio="xMidYMax meet">{a.art}</svg>;
}
export const artRatio = (k: Exclude<BKey, 'prestige'>): number => { const [, , w, h] = ART[k].vb.split(' ').map(Number); return w! / h!; };
