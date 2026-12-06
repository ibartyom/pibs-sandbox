import type { Viewport } from '../../render/Camera';
import type { Layer } from '../../layers/Layer';

/** Высота полосы пола в пикселях внутреннего разрешения. */
export const FLOOR_HEIGHT_PX = 50;

/**
 * Средний (основной) слой стандартного макета: пол — тёмно-серая полоса
 * от низа экрана на всю его ширину.
 */
export class MainLayer implements Layer {
  readonly id = 'main';

  render(context: CanvasRenderingContext2D, viewport: Viewport): void {
    context.fillStyle = '#2f2f33';
    context.fillRect(0, viewport.height - FLOOR_HEIGHT_PX, viewport.width, FLOOR_HEIGHT_PX);
  }
}
