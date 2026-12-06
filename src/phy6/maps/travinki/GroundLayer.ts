import type { Viewport } from '../../render/Camera';
import type { Layer } from '../../layers/Layer';
import { PixelBuffer } from '../../procedural/PixelBuffer';
import {
  BAYER4,
  hash2,
  hexToRgb,
  vnoise,
  type RGB,
} from '../../procedural/noise';
import { GROUND_LINE } from './geometry';

/**
 * Основной слой «Травинок»: земля во всю ширину и до низа экрана,
 * сверху травяная полоса с отдельными травинками.
 */
export class TravinkiGroundLayer implements Layer {
  readonly id = 'ground';

  private canvas: HTMLCanvasElement | null = null;

  prepare(viewport: Viewport): void {
    this.canvas = buildGround(viewport.width, viewport.height).toCanvas();
  }

  render(context: CanvasRenderingContext2D, viewport: Viewport): void {
    if (!this.canvas) return;
    context.drawImage(this.canvas, 0, 0, viewport.width, viewport.height);
  }
}

function buildGround(w: number, R: number): PixelBuffer {
  const P = new PixelBuffer(w, R);
  const u = R / 150;
  const gy = Math.round(GROUND_LINE * R);
  const gh = Math.round(0.095 * R);
  const sh = Math.round(0.085 * R);
  const C = {
    gd: hexToRgb('#3a8a2b'),
    gb: hexToRgb('#68b92f'),
    gl: hexToRgb('#94d63f'),
    bx: hexToRgb('#2f7227'),
    fr: hexToRgb('#4b2f26'),
    sb: hexToRgb('#b9693b'),
    sl: hexToRgb('#d18948'),
    sd: hexToRgb('#9b5735'),
    db: hexToRgb('#a06f5a'),
    dd: hexToRgb('#94624f'),
  } satisfies Record<string, RGB>;

  for (let x = 0; x < w; x++) {
    const top = gy + Math.floor(vnoise(x / 3, 0.5, 2) * 2.4);
    const jag = Math.floor(vnoise(x / 2.5, 3.3, 4) * 4 + hash2(x, 1, 5) * 2.5);
    const gb = gy + gh + jag - 2;
    const fr = gb + 2 + (hash2(x, 2, 6) < 0.4 ? 1 : 0);
    const se = gy + gh + sh + Math.floor((vnoise(x / 9, 7.7, 8) - 0.5) * 4 + (hash2(x, 9, 3) - 0.5) * 2);

    for (let y = top; y < R; y++) {
      let color: RGB;
      if (y < gb) {
        const v = vnoise(x / 3.5, y / 2.5, 12) * 0.7 + (1 - (y - top) / gh) * 0.32 + (BAYER4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
        color = y >= gb - 1 || v < 0.4 ? C.gd : v > 0.72 ? C.gl : C.gb;
      } else if (y < fr) {
        color = C.fr;
      } else if (y < se) {
        const v = vnoise(x / 6, y / 2.5, 21) * 0.7 + vnoise(x / 2, y / 1.5, 22) * 0.3;
        color = y < fr + 2 || v < 0.34 ? C.sd : v > 0.66 ? C.sl : C.sb;
      } else {
        color = hash2(x, y, 41) < 0.014 ? C.dd : C.db;
      }
      P.set(x, y, color);
    }

    // Отдельные травинки над линией земли.
    const r = hash2(x, 0, 31);
    if (r < 0.5) {
      const height = 1 + Math.floor(hash2(x, 1, 32) * Math.max(3, 5 * u));
      const color = hash2(x, 2, 33) < 0.35 ? C.gl : hash2(x, 3, 33) < 0.5 ? C.gb : C.gd;
      const lean = hash2(x, 4, 34) < 0.3 ? (hash2(x, 5, 34) < 0.5 ? -1 : 1) : 0;
      for (let k = 1; k <= height; k++) P.set(x + (k === height ? lean : 0), top - k, color);
    }
    // Колючие кусты-пучки.
    if (r < 0.014) {
      for (let d = -1; d <= 1; d++) {
        const hh = Math.round((6 + hash2(x + d, 6, 35) * 5) * u + 2);
        for (let k = 1; k <= hh; k++) P.set(x + d + Math.round((d * k) / hh), top - k, C.bx);
      }
    }
  }
  return P;
}
