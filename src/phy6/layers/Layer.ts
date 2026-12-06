import type { Viewport } from '../render/Camera';

/** Служебные данные кадра, которые получает каждый слой. */
export interface FrameInfo {
  /** Время от старта карты, в секундах. */
  readonly time: number;
}

/**
 * Один слой карты phy6.
 *
 * Слой — это только отрисовка на своём месте в общем порядке.
 * Карта собирает слои в стопку (LayerStack): первый слой — самый задний,
 * последний — самый передний. Между любыми двумя можно в коде вставить
 * новый слой, не трогая остальные.
 */
export interface Layer {
  readonly id: string;
  /**
   * Вызывается при старте и при смене размера экрана: слой заранее
   * готовит свои картинки под внутреннее разрешение.
   */
  prepare?(viewport: Viewport): void;
  render(context: CanvasRenderingContext2D, viewport: Viewport, frame: FrameInfo): void;
}

/** Заливка всего кадра одним цветом — заготовка для однотонных слоёв. */
export function fillSolidLayer(
  context: CanvasRenderingContext2D,
  viewport: Viewport,
  color: string,
): void {
  context.fillStyle = color;
  context.fillRect(0, 0, viewport.width, viewport.height);
}
