// The typed door to the central particle system, particles.js beside this file (D-1103 points 228-259; D-1115: its one source).
// particles.js is a plain script (window.Particles in a page, require() in Node, so the docs page and the read tools share it); importing
// it for its side effect sets globalThis.Particles, which this file hands out with types.
import './particles.js';

export interface ParticleSource { type: string; x: number; y: number; w: number; h: number; color?: string; strength?: number; noHalo?: boolean; acc?: number }
export interface ParticleType { glow: boolean; area: boolean; color: string; label: string; sources: string; effect: string; unlit?: boolean }
export interface WeatherKind { label: string; outdoor: string; sheltered: string; indoor: string; where: string[] }
export interface Emitters {
  sources: (ParticleSource & { i: number; acc: number; color: string })[];
  step(dt: number): void;
  draw(ctx: CanvasRenderingContext2D, box: { x: number; y: number; w: number; h: number }, env?: { dark?: number }): void;
}
export interface ParticlesApi {
  TYPES: Record<string, ParticleType>;
  WEATHER: Record<string, WeatherKind>;
  COVERS: string[];
  weatherFor(locationType: string): string[];
  dealWeather(locationType: string, rand: number, modWeather?: string | null): string;
  emitters(sources: ParticleSource[] | undefined, o?: { rate?: number; max?: number }): Emitters;
  itemGlow(ctx: CanvasRenderingContext2D, img: CanvasImageSource, W: number, H: number, circles: number[][], color: string,
    o?: { look?: 'aura' | 'lit' | 'both'; t?: number; a?: number; strength?: number; from?: number[]; to?: number[] }): void;
  pointInCircles(circles: number[][], r1?: number, r2?: number, r3?: number): [number, number];
}

export const Particles: ParticlesApi = (globalThis as unknown as { Particles: ParticlesApi }).Particles;
