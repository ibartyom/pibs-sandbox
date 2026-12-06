import type { Viewport } from '../../render/Camera';
import { fillSolidLayer, type Layer } from '../../layers/Layer';

/** Цвет неба стандартного макета. */
export const SKY_COLOR = '#87ceeb';

/** Задний слой стандартного макета: однотонное голубое небо на весь экран. */
export class BackLayer implements Layer {
  readonly id = 'back';

  render(context: CanvasRenderingContext2D, viewport: Viewport): void {
    fillSolidLayer(context, viewport, SKY_COLOR);
  }
}
