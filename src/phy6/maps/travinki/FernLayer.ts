import type { Viewport } from '../../render/Camera';
import type { Layer } from '../../layers/Layer';
import { PixelBuffer, drawSegment, fillPolygon } from '../../procedural/PixelBuffer';
import { hexToRgb, type RGB } from '../../procedural/noise';

interface FernTone {
  shade: RGB;
  base: RGB;
  light: RGB;
  rib: RGB;
}

/**
 * Листовой фон — папоротники по углам переднего плана, как на референсе.
 * Нарисованы кодом: перистый лист с зубчатыми листочками в два тона.
 */
interface Frond {
  /** Основание: доля ширины экрана слева (для правой стороны зеркалится). */
  x: number;
  /** Основание: доля высоты экрана, снизу выходит за край. */
  y: number;
  /** Направление роста, градусы (0 — вправо, -90 — вверх). */
  heading: number;
  /** Длина жилки, доля высоты экрана. */
  length: number;
  /** Изгиб жилки к концу, градусы. */
  curl: number;
  /** Размер листочков, доля высоты экрана. */
  width: number;
}

const BACK_TONE: FernTone = {
  shade: hexToRgb('#143a24'),
  base: hexToRgb('#1f5233'),
  light: hexToRgb('#2b6a3e'),
  rib: hexToRgb('#2f6e40'),
};

const FRONT_TONE: FernTone = {
  shade: hexToRgb('#1a4a29'),
  base: hexToRgb('#2b7037'),
  light: hexToRgb('#4a9a44'),
  rib: hexToRgb('#6cbc57'),
};

const BACK_FRONDS: Frond[] = [
  { x: 0.0, y: 1.02, heading: -62, length: 0.5, curl: 38, width: 0.085 },
  { x: 0.04, y: 1.02, heading: -40, length: 0.44, curl: 30, width: 0.078 },
  { x: -0.02, y: 1.0, heading: -78, length: 0.38, curl: 20, width: 0.07 },
];

const FRONT_FRONDS: Frond[] = [
  { x: -0.02, y: 1.05, heading: -48, length: 0.6, curl: 44, width: 0.1 },
  { x: 0.03, y: 1.04, heading: -22, length: 0.44, curl: 28, width: 0.085 },
  { x: 0.08, y: 1.06, heading: -70, length: 0.34, curl: 18, width: 0.075 },
];

export class TravinkiFernLayer implements Layer {
  readonly id = 'ferns';

  private canvas: HTMLCanvasElement | null = null;

  prepare(viewport: Viewport): void {
    this.canvas = buildFerns(viewport.width, viewport.height).toCanvas();
  }

  render(context: CanvasRenderingContext2D, viewport: Viewport): void {
    if (!this.canvas) return;
    context.drawImage(this.canvas, 0, 0, viewport.width, viewport.height);
  }
}

function buildFerns(w: number, R: number): PixelBuffer {
  const P = new PixelBuffer(w, R);
  for (const frond of BACK_FRONDS) {
    drawFrond(P, frond, false, w, R, BACK_TONE);
    drawFrond(P, frond, true, w, R, BACK_TONE);
  }
  for (const frond of FRONT_FRONDS) {
    drawFrond(P, frond, false, w, R, FRONT_TONE);
    drawFrond(P, frond, true, w, R, FRONT_TONE);
  }
  return P;
}

/** Один лист: жилка с перьями по обе стороны; справа — зеркальная копия. */
function drawFrond(P: PixelBuffer, f: Frond, mirror: boolean, w: number, R: number, tone: FernTone): void {
  const x0 = (mirror ? 1 - f.x : f.x) * w;
  const y0 = f.y * R;
  const heading = ((mirror ? 180 - f.heading : f.heading) * Math.PI) / 180;
  const curl = ((mirror ? -f.curl : f.curl) * Math.PI) / 180;
  const length = f.length * R;
  const leafScale = f.width / 0.085;
  const steps = Math.max(8, Math.ceil(length / 1.4));

  // Точки жилки: позиция и направление в каждой точке.
  const spine: Array<[number, number, number]> = [];
  let px = x0;
  let py = y0;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const h = heading + curl * t;
    spine.push([px, py, h]);
    px += (Math.cos(h) * length) / steps;
    py += (Math.sin(h) * length) / steps;
  }

  // Перья: длиннее в середине жилки, короче к основанию и к концу.
  // Шаг в 4 точки — перья идут редко и не сливаются в сплошное пятно.
  for (let i = 2; i < steps; i += 4) {
    const t = i / steps;
    const [sx, sy, h] = spine[i];
    const env = Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.9)), 0.7) * (1 - 0.45 * t);
    const leafLength = Math.max(1.5, length * 0.2 * env * leafScale);
    drawLeaflet(P, sx, sy, h - 0.95 - 0.15 * t, leafLength, tone);
    drawLeaflet(P, sx, sy, h + 0.95 + 0.15 * t, leafLength, tone);
  }

  // Кончик листа.
  const [tx, ty, th] = spine[steps];
  drawLeaflet(P, tx, ty, th, Math.max(1.5, length * 0.1 * leafScale), tone);

  // Жилка листа.
  const rib = Math.max(0.5, 0.35 * (R / 150));
  for (let i = 0; i < steps; i++) {
    drawSegment(P, spine[i][0], spine[i][1], spine[i + 1][0], spine[i + 1][1], rib, tone.rib);
  }
}

/**
 * Листочек: ланцетная форма с зубчатым краем. Нижняя половина
 * темнее верхней — так лист выглядит объёмным.
 */
function drawLeaflet(P: PixelBuffer, sx: number, sy: number, angle: number, length: number, tone: FernTone): void {
  const ax = Math.cos(angle);
  const ay = Math.sin(angle);
  const nx = -ay;
  const ny = ax;
  const halfWidth = length * 0.3;
  const K = 9;

  const axis: Array<[number, number]> = [];
  const edgeA: Array<[number, number]> = [];
  const edgeB: Array<[number, number]> = [];
  for (let k = 0; k <= K; k++) {
    const u = k / K;
    const along = length * u;
    const wd = halfWidth * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.9)), 0.8);
    const serration = k > 0 && k < K && k % 2 === 0 ? 0.9 : 0;
    const cx = sx + ax * along;
    const cy = sy + ay * along;
    axis.push([cx, cy]);
    edgeA.push([cx + nx * (wd + serration), cy + ny * (wd + serration)]);
    edgeB.push([cx - nx * (wd + serration), cy - ny * (wd + serration)]);
  }

  fillPolygon(P, [...edgeA, ...edgeB.slice().reverse()], tone.base);

  // Нижняя половина листа — тень.
  const lower = ny > 0 ? edgeA : edgeB;
  fillPolygon(P, [...axis, ...lower.slice().reverse()], tone.shade);

  // Светлая жилка листочка.
  drawSegment(P, sx, sy, sx + ax * length * 0.92, sy + ay * length * 0.92, 0.5, tone.light);
}
