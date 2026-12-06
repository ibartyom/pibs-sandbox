import type { Viewport } from '../../render/Camera';
import type { Layer } from '../../layers/Layer';
import { PixelBuffer } from '../../procedural/PixelBuffer';
import {
  BAYER4,
  clamp,
  hexToRgb,
  mixRgb,
  mulberry32,
  vnoise,
  type RGB,
} from '../../procedural/noise';
import { GROUND_LINE } from './geometry';

const SKY: RGB = [150, 205, 242];

interface HillBand {
  seed: number;
  /** Базовая линия гребня, доля высоты. */
  base: number;
  amplitude: [number, number];
  width: [number, number];
  spacing: number;
  haze: number;
  /** Тень, основа, свет. */
  colors: [string, string, string];
}

/** Три дальних полосы холмов: чем дальше, тем бледнее и ниже. */
const BANDS: HillBand[] = [
  { seed: 3, base: 0.665, amplitude: [0.08, 0.17], width: [0.28, 0.6], spacing: 0.62, haze: 0.5, colors: ['#3d90a6', '#5aadb4', '#79c6c0'] },
  { seed: 7, base: 0.705, amplitude: [0.05, 0.12], width: [0.24, 0.5], spacing: 0.5, haze: 0.3, colors: ['#2e8387', '#45a08f', '#60b99b'] },
  { seed: 11, base: 0.745, amplitude: [0.025, 0.075], width: [0.2, 0.42], spacing: 0.42, haze: 0.1, colors: ['#26707a', '#3a9578', '#52ad85'] },
];

interface Bump {
  c: number;
  a: number;
  w: number;
}

/**
 * Холмы на заднем плане: три полосы травяных холмов в профиль.
 * Холмы без фона, поэтому картинка собирается из пикселей полностью.
 */
export class TravinkiHillsLayer implements Layer {
  readonly id = 'hills';

  private canvas: HTMLCanvasElement | null = null;

  prepare(viewport: Viewport): void {
    this.canvas = buildHills(viewport.width, viewport.height).toCanvas();
  }

  render(context: CanvasRenderingContext2D, viewport: Viewport): void {
    if (!this.canvas) return;
    context.drawImage(this.canvas, 0, 0, viewport.width, viewport.height);
  }
}

function buildHills(w: number, R: number): PixelBuffer {
  const P = new PixelBuffer(w, R);
  const gy = Math.round(GROUND_LINE * R);
  const u = R / 150;

  for (const band of BANDS) {
    const rnd = mulberry32(band.seed * 101);
    const palette = band.colors.map((hex) => mixRgb(hexToRgb(hex), SKY, band.haze));
    const bumps: Bump[] = [];
    for (let c = -0.3 * R; c < w + 0.3 * R; c += R * band.spacing * (0.75 + rnd() * 0.5)) {
      bumps.push({
        c,
        a: R * (band.amplitude[0] + rnd() * (band.amplitude[1] - band.amplitude[0])),
        w: R * (band.width[0] + rnd() * (band.width[1] - band.width[0])),
      });
    }
    const knolls: Bump[] = [];
    for (let i = 0; i < 3; i++) {
      knolls.push({ c: rnd() * w, a: R * (0.02 + rnd() * 0.02), w: R * (0.05 + rnd() * 0.04) });
    }

    for (let x = 0; x < w; x++) {
      let s = 0;
      for (const b of bumps) {
        const t = (x - b.c) / b.w;
        if (Math.abs(t) < 1) {
          const q = 1 - t * t;
          const v = b.a * q * q;
          if (v > s) s = v;
        }
      }
      for (const k of knolls) {
        const t = (x - k.c) / k.w;
        if (Math.abs(t) < 1) {
          const q = 1 - t * t;
          s += k.a * q * q;
        }
      }
      const top = Math.round(R * band.base - s + (vnoise(x / 7, band.seed, band.seed) - 0.5) * R * 0.012);
      for (let y = top; y < gy + 3; y++) {
        const n = vnoise(x / (5 * u + 1), y / (4 * u + 1), band.seed) * 0.65 + vnoise(x / 2.2, y / 2.2, band.seed + 9) * 0.35;
        const depth = clamp((y - top) / (0.2 * R), 0, 1);
        const v = n * 0.8 + (1 - depth) * 0.28 + (BAYER4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
        P.set(x, y, v > 0.74 ? palette[2] : v < 0.4 ? palette[0] : palette[1]);
      }
    }
  }

  // Линия деревьев у самого горизонта.
  const tree = mixRgb(hexToRgb('#1f5f66'), SKY, 0.1);
  const rnd = mulberry32(77);
  for (let x = 0; x < w; x += 2 + Math.floor(rnd() * 4)) {
    const th = Math.round((2 + rnd() * 5) * u + 1);
    for (let dx = -1; dx <= 1; dx++) {
      const hh = dx === 0 ? th : Math.max(1, Math.round(th * 0.55));
      for (let y = gy - hh; y < gy + 3; y++) P.set(x + dx, y, tree);
    }
  }
  return P;
}
