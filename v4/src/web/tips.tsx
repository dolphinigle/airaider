// One tooltip layer for the whole GUI: any element with a `title` (or `data-tip`) shows a readable, styled tip at once on hover,
// instead of the browser's slow, small native one. The title moves to data-tip on first hover so the native tip never doubles it.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

interface Tip { text: string; x: number; y: number; below: boolean }

export function TipLayer() {
  const [tip, setTip] = useState<Tip | null>(null);
  const cur = useRef<Element | null>(null);
  const timer = useRef<number | null>(null);
  useEffect(() => {
    const clear = (): void => { if (timer.current) window.clearTimeout(timer.current); timer.current = null; cur.current = null; setTip(null); };
    const over = (e: MouseEvent): void => {
      const el = (e.target as Element | null)?.closest?.('[title],[data-tip]');
      if (!el) { if (cur.current) clear(); return; }
      const t = el.getAttribute('title');
      if (t != null) { if (t) el.setAttribute('data-tip', t); el.removeAttribute('title'); }
      if (el === cur.current) return;
      clear();
      const text = el.getAttribute('data-tip') ?? '';
      if (!text.trim() || (el.textContent ?? '').includes(text.trim())) return; // a tip that only repeats the label adds nothing
      cur.current = el;
      timer.current = window.setTimeout(() => {
        if (cur.current !== el || !el.isConnected) return;
        const r = el.getBoundingClientRect();
        const below = r.bottom + 120 < window.innerHeight || r.top < 140;
        setTip({ text, x: Math.round(r.left + r.width / 2), y: Math.round(below ? r.bottom + 8 : r.top - 8), below });
      }, 160);
    };
    const out = (e: MouseEvent): void => { if (cur.current && !(e.relatedTarget instanceof Node && cur.current.contains(e.relatedTarget))) clear(); };
    document.addEventListener('mouseover', over, true);
    document.addEventListener('mouseout', out, true);
    document.addEventListener('mousedown', clear, true);
    window.addEventListener('scroll', clear, true);
    return () => {
      document.removeEventListener('mouseover', over, true); document.removeEventListener('mouseout', out, true);
      document.removeEventListener('mousedown', clear, true); window.removeEventListener('scroll', clear, true);
    };
  }, []);
  const box = useRef<HTMLDivElement | null>(null);
  const [dx, setDx] = useState(0);
  const dxRef = useRef(0);
  useLayoutEffect(() => { // keep the tip inside the window
    const el = box.current; if (!el || !tip) { dxRef.current = 0; setDx(0); return; }
    const r = el.getBoundingClientRect(), left = r.left - dxRef.current, right = r.right - dxRef.current;
    const d = left < 8 ? 8 - left : right > window.innerWidth - 8 ? window.innerWidth - 8 - right : 0;
    dxRef.current = d; setDx(d);
  }, [tip]);
  if (!tip) return null;
  return (
    <div ref={box} className={`gtip ${tip.below ? 'below' : 'above'}`} style={{ left: tip.x + dx, top: tip.y }} role="tooltip">
      {tip.text.includes('\n') ? <><b>{tip.text.slice(0, tip.text.indexOf('\n'))}</b>{'\n' + tip.text.slice(tip.text.indexOf('\n') + 1)}</> : tip.text}
    </div>
  );
}
