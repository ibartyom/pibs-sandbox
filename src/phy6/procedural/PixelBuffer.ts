import type { RGB } from './noise';

/**
 * Буфер RGBA во внутренних пикселях: процедурные слои рисуются в него
 * по пикселям, а потом превращаются в canvas.
 */
export class PixelBuffer {
  readonly data: Uint8ClampedArray;

  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.data = new Uint8ClampedArray(width * height * 4);
  }

  set(x: number, y: number, color: RGB, alpha = 255): void {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || iy < 0 || ix >= this.width || iy >= this.height) return;
    const i = (iy * this.width + ix) * 4;
    this.data[i] = color[0];
    this.data[i + 1] = color[1];
    this.data[i + 2] = color[2];
    this.data[i + 3] = alpha;
  }

  toCanvas(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = this.width;
    canvas.height = this.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D недоступен для процедурного слоя');
    context.putImageData(new ImageData(this.data.slice(), this.width, this.height), 0, 0);
    return canvas;
  }
}

/** Заливка многоугольника (построчный скан по чётно-нечётному правилу). */
export function fillPolygon(
  buffer: PixelBuffer,
  points: ReadonlyArray<readonly [number, number]>,
  color: RGB,
): void {
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    minY = Math.min(minY, p[1]);
    maxY = Math.max(maxY, p[1]);
  }
  for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
    const sampleY = y + 0.5;
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      if ((a[1] <= sampleY && b[1] > sampleY) || (b[1] <= sampleY && a[1] > sampleY)) {
        const x = a[0] + ((b[0] - a[0]) * (sampleY - a[1])) / (b[1] - a[1]);
        lo = Math.min(lo, x);
        hi = Math.max(hi, x);
      }
    }
    if (lo <= hi) {
      for (let x = Math.ceil(lo - 0.5); x <= Math.floor(hi - 0.5); x++) buffer.set(x, y, color);
    }
  }
}

/** Отрезок заданной толщины: набор дисков вдоль линии. */
export function drawSegment(
  buffer: PixelBuffer,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  radius: number,
  color: RGB,
): void {
  const length = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(1, Math.ceil(length / Math.max(0.6, radius * 0.5)));
  const r2 = radius * radius;
  for (let i = 0; i <= steps; i++) {
    const cx = x0 + ((x1 - x0) * i) / steps;
    const cy = y0 + ((y1 - y0) * i) / steps;
    const x0i = Math.floor(cx - radius);
    const x1i = Math.ceil(cx + radius);
    const y0i = Math.floor(cy - radius);
    const y1i = Math.ceil(cy + radius);
    for (let y = y0i; y <= y1i; y++) {
      for (let x = x0i; x <= x1i; x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        if (dx * dx + dy * dy <= r2) buffer.set(x, y, color);
      }
    }
  }
}
