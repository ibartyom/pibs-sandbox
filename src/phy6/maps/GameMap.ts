import type { Layer } from '../layers/Layer';
import type { LightingOptions } from '../lighting/LightingPass';

/**
 * Карта phy6: имя, идентификатор и стопка слоёв.
 * Освещение — отдельный модуль; карта включает его опцией `lighting`.
 */
export interface GameMap {
  readonly id: string;
  readonly name: string;
  createLayers(): Layer[];
  /** Настройки освещения карты. Нет поля — освещение не применяется. */
  readonly lighting?: Partial<LightingOptions>;
}
