import type { Viewport } from '../../render/Camera';
import type { FrameInfo, Layer } from '../../layers/Layer';
import { fbm, hexToRgb, smoothstep } from '../../procedural/noise';

const SKY_TOP = hexToRgb('#2b80e6');
const SKY_BOTTOM = hexToRgb('#70bff5');

/**
 * Небо «Травинок»: плавный градиент и облака, которые медленно плывут.
 * Солнца здесь нет намеренно.
 */
export class TravinkiSkyLayer implements Layer {
  readonly id = 'sky';

  private clouds: HTMLCanvasElement | null = null;

  prepare(viewport: Viewport): void {
    this.clouds = buildClouds(viewport.width, viewport.height);
  }

  render(context: CanvasRenderingContext2D, viewport: Viewport, frame: FrameInfo): void {
    const { width, height } = viewport;
    const gradient = context.createLinearGradient(0, 0, 0, height * 0.62);
    gradient.addColorStop(0, rgbCss(SKY_TOP));
    gradient.addColorStop(1, rgbCss(SKY_BOTTOM));
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    if (!this.clouds) return;
    const offset = -((frame.time * 0.006) % 1) * width;
    context.imageSmoothingEnabled = true;
    context.drawImage(this.clouds, offset, 0, width, height);
    context.drawImage(this.clouds, offset + width, 0, width, height);
    context.imageSmoothingEnabled = false;
  }
}

/** Облака: белые мягкие пятна с прозрачностью, считаются один раз на размер экрана. */
function buildClouds(width: number, height: number): HTMLCanvasElement {
  const cw = Math.max(8, Math.round(width / 4));
  const ch = Math.max(8, Math.round(height / 4));
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const context = canvas.getContext('2d');
  if (!context) return canvas;
  const image = context.createImageData(cw, ch);
  const aspect = width / height;

  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const u = x / cw;
      const v = y / ch;
      const density = fbm(u * aspect * 1.2 + 3, v * 2.6 + 1, 77, 4);
      const cover = smoothstep(0.52, 0.8, density) * smoothstep(0.62, 0.12, v);
      const i = (y * cw + x) * 4;
      image.data[i] = 255;
      image.data[i + 1] = 255;
      image.data[i + 2] = 255;
      image.data[i + 3] = Math.round(cover * 0.42 * 255);
    }
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

function rgbCss(c: readonly [number, number, number]): string {
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}
