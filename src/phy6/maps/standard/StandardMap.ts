import type { GameMap } from '../GameMap';
import { BackLayer } from './BackLayer';
import { FrontLayer } from './FrontLayer';
import { MainLayer } from './MainLayer';

/**
 * Стандартный макет карты phy6 — заготовка-ассет для будущих карт:
 * голубое небо, тёмно-серый пол на 50 пикселей от низа экрана
 * и пустой передний слой.
 *
 * Новые карты начинаем с него: берём эту структуру из трёх слоёв
 * и заменяем/дополняем слои под конкретную карту — как, например,
 * «Травинки» заменили основной слой на землю с травой.
 */
export const standardMap: GameMap = {
  id: 'standard',
  name: 'Стандартный макет',
  createLayers() {
    return [new BackLayer(), new MainLayer(), new FrontLayer()];
  },
};
