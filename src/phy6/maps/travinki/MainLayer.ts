import type { Viewport } from '../../render/Camera';
import type { Layer } from '../../layers/Layer';
import { FLOOR_HEIGHT_PX } from '../standard/MainLayer';

/**
 * Текстура пола: бесшовная полоса 301×50 внутренних пикселей
 * (трава сверху, земля с комьями и трещинами ниже). Нарисована вручную
 * по референсу и приведена к пиксельной сетке 1:1.
 */
const FLOOR_TEXTURE_URL = '/assets/maps/travinki/floor-strip.png';

/** Цвет, пока текстура грузится: тёмная земля, без вспышки неба. */
const LOADING_FILL = '#4a2c17';

/**
 * Средний (основной) слой карты «Травинки»: пол во всю ширину экрана.
 *
 * Текстура не растягивается: она повторяется по горизонтали в исходном
 * размере, а лишнее по краям срезается экраном. Высота совпадает
 * с высотой пола, поэтому ширина экрана на картинку не влияет.
 */
export class TravinkiMainLayer implements Layer {
  readonly id = 'main';

  private texture: HTMLImageElement | null = null;

  constructor() {
    const image = new Image();
    image.onload = () => {
      this.texture = image;
    };
    image.onerror = () => {
      console.error(`Не удалось загрузить текстуру пола: ${FLOOR_TEXTURE_URL}`);
    };
    image.src = FLOOR_TEXTURE_URL;
  }

  render(context: CanvasRenderingContext2D, viewport: Viewport): void {
    const floorHeight = Math.min(FLOOR_HEIGHT_PX, viewport.height);
    const floorTop = viewport.height - floorHeight;

    context.imageSmoothingEnabled = false;

    if (!this.texture) {
      context.fillStyle = LOADING_FILL;
      context.fillRect(0, floorTop, viewport.width, floorHeight);
      return;
    }

    const tileWidth = this.texture.naturalWidth;
    for (let x = 0; x < viewport.width; x += tileWidth) {
      context.drawImage(this.texture, x, floorTop, tileWidth, floorHeight);
    }
  }
}
