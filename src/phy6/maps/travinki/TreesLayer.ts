import type { Viewport } from '../../render/Camera';
import type { Layer } from '../../layers/Layer';
import { FLOOR_HEIGHT_PX } from '../standard/MainLayer';

/** Спрайт дерева с прозрачным фоном (151×56 внутренних пикселей). */
const TREE_TEXTURE_URL = '/assets/maps/travinki/tree.png';

/** Корни уходят на столько пикселей ниже линии земли и прячутся под полом. */
const SINK_BELOW_GROUND_PX = 5;

/** Положение дерева по ширине экрана (доля от левого края). */
const TREE_X_FRACTION = 0.72;

/**
 * Слой деревьев между небом и основным полом карты «Травинки».
 * Спрайт рисуется 1:1 во внутренних пикселях, без растягивания.
 * Пол закрывает нижние пиксели дерева, поэтому оно стоит «в земле».
 */
export class TravinkiTreesLayer implements Layer {
  readonly id = 'trees';

  private texture: HTMLImageElement | null = null;

  constructor() {
    const image = new Image();
    image.onload = () => {
      this.texture = image;
    };
    image.onerror = () => {
      console.error(`Не удалось загрузить спрайт дерева: ${TREE_TEXTURE_URL}`);
    };
    image.src = TREE_TEXTURE_URL;
  }

  render(context: CanvasRenderingContext2D, viewport: Viewport): void {
    if (!this.texture) return;

    const floorTop = viewport.height - Math.min(FLOOR_HEIGHT_PX, viewport.height);
    const width = this.texture.naturalWidth;
    const height = this.texture.naturalHeight;

    const x = Math.round(viewport.width * TREE_X_FRACTION - width / 2);
    const y = floorTop + SINK_BELOW_GROUND_PX - height;

    context.imageSmoothingEnabled = false;
    context.drawImage(this.texture, x, y, width, height);
  }
}
