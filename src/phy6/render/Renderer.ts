import type { Viewport } from './Camera';
import { PIXEL_SIZE_CSS, resolveInternalSize } from './Pixelizer';

/**
 * Рендерер phy6: владелец canvas и его контекста.
 * Отвечает за поверхность кадра — размер под пикселизацию и подготовку
 * контекста. Сцену слои рисуют в отдельный буфер, а освещение — уже сюда.
 */
export class Renderer {
  private currentViewport: Viewport | null = null;

  constructor(private readonly canvas: HTMLCanvasElement) {}

  get viewport(): Viewport | null {
    return this.currentViewport;
  }

  /** Подгоняет внутреннее разрешение под CSS-размер экрана. */
  resize(cssWidth: number, cssHeight: number): Viewport {
    const { width, height } = resolveInternalSize(cssWidth, cssHeight);
    if (this.canvas.width !== width) this.canvas.width = width;
    if (this.canvas.height !== height) this.canvas.height = height;

    this.currentViewport = {
      width,
      height,
      cssWidth,
      cssHeight,
      pixelScale: PIXEL_SIZE_CSS,
    };
    return this.currentViewport;
  }

  /** Готовит контекст кадра: без сглаживания, в координатах внутреннего разрешения. */
  beginFrame(): CanvasRenderingContext2D {
    const context = this.canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Canvas 2D недоступен');
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.imageSmoothingEnabled = false;
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = 1;
    return context;
  }
}
