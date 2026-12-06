import type { Viewport } from './Camera';
import { resolveInternalSize, type PixelizationLevel } from './Pixelizer';

/**
 * Рендерер phy6: владелец canvas и его контекста.
 * Отвечает только за поверхность кадра — размер под пикселизацию,
 * очистку и подготовку контекста к отрисовке слоёв.
 */
export class Renderer {
  private currentViewport: Viewport | null = null;

  constructor(private readonly canvas: HTMLCanvasElement) {}

  get viewport(): Viewport | null {
    return this.currentViewport;
  }

  /** Подгоняет внутреннее разрешение под CSS-размер и уровень пикселизации. */
  resize(cssWidth: number, cssHeight: number, level: PixelizationLevel): Viewport {
    const { width, height } = resolveInternalSize(cssWidth, cssHeight, level);
    if (this.canvas.width !== width) this.canvas.width = width;
    if (this.canvas.height !== height) this.canvas.height = height;

    this.currentViewport = {
      width,
      height,
      cssWidth,
      cssHeight,
      pixelScale: cssHeight > 0 ? cssHeight / height : 1,
    };
    return this.currentViewport;
  }

  /** Готовит контекст к кадру: без сглаживания, в экранных координатах. */
  beginFrame(): CanvasRenderingContext2D {
    const context = this.canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Canvas 2D недоступен');
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.imageSmoothingEnabled = false;
    context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    return context;
  }
}
