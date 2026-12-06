import type { Viewport } from '../render/Camera';
import { fbm, mulberry32, smoothstep } from '../procedural/noise';

/** Настройки освещения. Солнца и лучей здесь нет — освещение без источника. */
export interface LightingOptions {
  /** Сила свечения ярких участков, 0 — выключено. */
  bloom: number;
  /** Дрейфующие светлые и тёмные пятна от облаков на всём кадре. */
  cloudShade: boolean;
  /** Тёплые света и прохладные тени. */
  grade: boolean;
  /** Сила виньетки по краям, 0 — выключено. */
  vignette: number;
  /** Количество светлячков, 0 — выключено. */
  fireflies: number;
  /** Сила зерна, 0 — выключено. */
  grain: number;
}

export const DEFAULT_LIGHTING: LightingOptions = {
  bloom: 0.14,
  cloudShade: true,
  grade: true,
  vignette: 0.3,
  fireflies: 26,
  grain: 0.05,
};

/**
 * Модуль освещения phy6: накладывает свет и постобработку на готовую сцену.
 * Работает отдельно от слоёв карты: слои рисуют сцену, освещение
 * переводит её в итоговый кадр.
 */
export class LightingPass {
  private readonly options: LightingOptions;
  private glow: HTMLCanvasElement | null = null;
  private lightShade: HTMLCanvasElement | null = null;
  private darkShade: HTMLCanvasElement | null = null;
  private grainTile: HTMLCanvasElement | null = null;

  constructor(options: Partial<LightingOptions> = {}) {
    this.options = { ...DEFAULT_LIGHTING, ...options };
  }

  /** Готовит служебные картинки под внутреннее разрешение экрана. */
  prepare(viewport: Viewport): void {
    const { width, height } = viewport;
    this.glow = makeCanvas(Math.max(1, Math.round(width / 4)), Math.max(1, Math.round(height / 4)));
    if (this.options.cloudShade) this.buildCloudShade(width, height);
    if (this.options.grain > 0) this.grainTile = buildGrainTile();
  }

  /** Переводит готовую сцену в итоговый кадр на context. */
  apply(context: CanvasRenderingContext2D, scene: HTMLCanvasElement, viewport: Viewport, time: number): void {
    const { width, height } = viewport;
    context.save();
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = 1;
    context.imageSmoothingEnabled = false;
    context.drawImage(scene, 0, 0, width, height);

    if (this.options.bloom > 0) this.drawBloom(context, scene, width, height);
    if (this.options.cloudShade) this.drawCloudShade(context, width, height, time);
    if (this.options.grade) this.drawGrade(context, width, height);
    if (this.options.vignette > 0) this.drawVignette(context, width, height);
    if (this.options.fireflies > 0) this.drawFireflies(context, width, height, time);
    if (this.options.grain > 0) this.drawGrain(context, width, height);
    context.restore();
  }

  /** Свечение: уменьшенная копия сцены добавляется поверх, даёт мягкий ореол. */
  private drawBloom(context: CanvasRenderingContext2D, scene: HTMLCanvasElement, width: number, height: number): void {
    const glow = this.glow;
    const glowContext = glow?.getContext('2d');
    if (!glow || !glowContext) return;
    glowContext.imageSmoothingEnabled = true;
    glowContext.drawImage(scene, 0, 0, glow.width, glow.height);
    context.globalCompositeOperation = 'lighter';
    context.globalAlpha = this.options.bloom;
    context.imageSmoothingEnabled = true;
    context.drawImage(glow, 0, 0, width, height);
    context.imageSmoothingEnabled = false;
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = 1;
  }

  /** Тени и блики от облаков: пятна дрейфуют медленно и по кругу. */
  private drawCloudShade(context: CanvasRenderingContext2D, width: number, height: number, time: number): void {
    if (!this.darkShade || !this.lightShade) return;
    const offset = -((time * 0.014) % 1) * width;
    context.imageSmoothingEnabled = true;
    for (const shade of [this.darkShade, this.lightShade]) {
      context.drawImage(shade, offset, 0, width, height);
      context.drawImage(shade, offset + width, 0, width, height);
    }
    context.imageSmoothingEnabled = false;
  }

  /** Цветокоррекция: лёгкая прохладная тень на всём кадре. */
  private drawGrade(context: CanvasRenderingContext2D, width: number, height: number): void {
    context.globalCompositeOperation = 'multiply';
    context.globalAlpha = 0.55;
    context.fillStyle = 'rgb(246, 252, 255)';
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = 1;
  }

  private drawVignette(context: CanvasRenderingContext2D, width: number, height: number): void {
    const gradient = context.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.55,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.8,
    );
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(1, `rgba(0, 0, 0, ${this.options.vignette})`);
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
  }

  /** Светлячки: медленно плывут и мерцают. Позиции считаются от времени, без состояния. */
  private drawFireflies(context: CanvasRenderingContext2D, width: number, height: number, time: number): void {
    const random = mulberry32(4242);
    const radius = Math.max(1.2, height / 150);
    context.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.options.fireflies; i++) {
      const baseX = random();
      const baseY = 0.2 + random() * 0.45;
      const phase = random() * Math.PI * 2;
      const x = (baseX + Math.sin(time * 0.35 + phase) * 0.025) * width;
      const y = (baseY + Math.cos(time * 0.5 + phase * 1.3) * 0.02) * height;
      const pulse = 0.5 + 0.5 * Math.sin(time * 1.6 + phase * 5);
      const glowRadius = radius * 3;
      const gradient = context.createRadialGradient(x, y, 0, x, y, glowRadius);
      gradient.addColorStop(0, `rgba(255, 240, 170, ${0.55 * pulse})`);
      gradient.addColorStop(1, 'rgba(255, 240, 170, 0)');
      context.fillStyle = gradient;
      context.fillRect(x - glowRadius, y - glowRadius, glowRadius * 2, glowRadius * 2);
    }
    context.globalCompositeOperation = 'source-over';
  }

  /** Зерно: тонкий шум, чуть сдвигается каждый кадр. */
  private drawGrain(context: CanvasRenderingContext2D, width: number, height: number): void {
    if (!this.grainTile) return;
    const pattern = context.createPattern(this.grainTile, 'repeat');
    if (!pattern) return;
    const shiftX = Math.floor(Math.random() * 128);
    const shiftY = Math.floor(Math.random() * 128);
    pattern.setTransform(new DOMMatrix().translate(shiftX, shiftY));
    context.globalCompositeOperation = 'overlay';
    context.globalAlpha = this.options.grain;
    context.fillStyle = pattern;
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = 1;
  }

  /**
   * Пятна света и тени от облаков: два служебных слоя низкого разрешения,
   * светлый и тёмный, которые дрейфуют по кадру.
   */
  private buildCloudShade(width: number, height: number): void {
    const sw = Math.max(4, Math.round(width / 6));
    const sh = Math.max(4, Math.round(height / 6));
    const light = makeCanvas(sw, sh);
    const dark = makeCanvas(sw, sh);
    const lightContext = light.getContext('2d');
    const darkContext = dark.getContext('2d');
    if (!lightContext || !darkContext) return;
    const lightData = lightContext.createImageData(sw, sh);
    const darkData = darkContext.createImageData(sw, sh);
    const aspect = width / height;

    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const qx = (x / sw) * aspect;
        const qy = y / sh;
        const cloud = fbm(qx * 1.1 + 4, qy * 2.2 + 4, 91, 4);
        const lit = 0.9 + 0.18 * smoothstep(0.3, 0.7, cloud);
        const i = (y * sw + x) * 4;
        if (lit < 1) {
          darkData.data[i] = 10;
          darkData.data[i + 1] = 30;
          darkData.data[i + 2] = 25;
          darkData.data[i + 3] = Math.round(clampUnit((1 - lit) * 2.5) * 255);
        } else {
          lightData.data[i] = 255;
          lightData.data[i + 1] = 248;
          lightData.data[i + 2] = 220;
          lightData.data[i + 3] = Math.round(clampUnit((lit - 1) * 4) * 255);
        }
      }
    }
    lightContext.putImageData(lightData, 0, 0);
    darkContext.putImageData(darkData, 0, 0);
    this.lightShade = light;
    this.darkShade = dark;
  }
}

function clampUnit(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function buildGrainTile(): HTMLCanvasElement {
  const size = 128;
  const canvas = makeCanvas(size, size);
  const context = canvas.getContext('2d');
  if (!context) return canvas;
  const image = context.createImageData(size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const v = Math.floor(Math.random() * 256);
    image.data[i] = v;
    image.data[i + 1] = v;
    image.data[i + 2] = v;
    image.data[i + 3] = 255;
  }
  context.putImageData(image, 0, 0);
  return canvas;
}
