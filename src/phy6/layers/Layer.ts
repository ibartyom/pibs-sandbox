import type { Viewport } from '../render/Camera';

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
  render(context: CanvasRenderingContext2D, viewport: Viewport): void;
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
