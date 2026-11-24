// The thin React wrapper over the stage (D-1115): a canvas at the room art's aspect (1824 x 1024) that owns one Stage for its life.
// The parent drives it through the Stage handed to onReady (play, setPlace, setHour, setWeather, setQuality, skip).
import { useEffect, useRef, type CSSProperties } from 'react';
import { Stage, type StageOptions } from './stage';
import type { Quality } from './quality';

export interface StageViewProps extends Omit<StageOptions, 'quality'> { quality?: Quality; onReady?: (stage: Stage) => void; className?: string; style?: CSSProperties }

export function StageView({ quality = 'medium', onReady, onSound, onCue, assetBase, hud, className, style }: StageViewProps): JSX.Element {
  const ref = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null);
  const hooks = useRef({ onSound, onCue }); hooks.current = { onSound, onCue };
  useEffect(() => {
    const st = new Stage(ref.current!, { quality, assetBase, hud, onSound: (c) => hooks.current.onSound?.(c), onCue: (n, d) => hooks.current.onCue?.(n, d) });
    stage.current = st; onReady?.(st);
    return () => { st.destroy(); stage.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { stage.current?.setQuality(quality); }, [quality]);
  return <canvas ref={ref} className={className} style={{ display: 'block', width: '100%', aspectRatio: '1824 / 1024', background: '#000', ...style }} />;
}
