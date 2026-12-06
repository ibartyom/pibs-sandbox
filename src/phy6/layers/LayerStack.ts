import type { Viewport } from '../render/Camera';
import type { FrameInfo, Layer } from './Layer';

/**
 * Стопка слоёв карты: порядок в массиве = порядок отрисовки.
 * Первый слой рисуется первым (задний план), последний — поверх всех
 * (передний план). Новые слои можно вставлять между существующими по id.
 */
export class LayerStack {
  private layers: Layer[] = [];

  constructor(layers: Iterable<Layer> = []) {
    this.layers = [...layers];
  }

  /** Добавить слой поверх всех существующих (в самый конец стопки). */
  add(layer: Layer): void {
    this.layers.push(layer);
  }

  /** Вставить слой сразу после слоя с указанным id (ближе к переднему плану). */
  insertAfter(afterLayerId: string, layer: Layer): void {
    const index = this.indexOfOrThrow(afterLayerId);
    this.layers.splice(index + 1, 0, layer);
  }

  /** Вставить слой сразу перед слоем с указанным id (ближе к заднему плану). */
  insertBefore(beforeLayerId: string, layer: Layer): void {
    const index = this.indexOfOrThrow(beforeLayerId);
    this.layers.splice(index, 0, layer);
  }

  get(layerId: string): Layer | undefined {
    return this.layers.find((layer) => layer.id === layerId);
  }

  /** Все слои в порядке отрисовки: от заднего к переднему. */
  toArray(): readonly Layer[] {
    return this.layers;
  }

  clear(): void {
    this.layers = [];
  }

  /** Подготовить слои под новый размер экрана. */
  prepare(viewport: Viewport): void {
    for (const layer of this.layers) layer.prepare?.(viewport);
  }

  render(context: CanvasRenderingContext2D, viewport: Viewport, frame: FrameInfo): void {
    for (const layer of this.layers) {
      layer.render(context, viewport, frame);
    }
  }

  private indexOfOrThrow(layerId: string): number {
    const index = this.layers.findIndex((layer) => layer.id === layerId);
    if (index === -1) throw new Error(`Слой phy6 не найден: ${layerId}`);
    return index;
  }
}
