import type { Layer } from '../../layers/Layer';

/**
 * Передний слой стандартного макета: пока пустой.
 * Сюда позже лягут переднеплановые элементы поверх основного слоя.
 */
export class FrontLayer implements Layer {
  readonly id = 'front';

  render(): void {
    // Пустой слой: ничего не рисует.
  }
}
