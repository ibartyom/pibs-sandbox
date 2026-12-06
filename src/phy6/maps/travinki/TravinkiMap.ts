import type { GameMap } from '../GameMap';
import { TravinkiFernLayer } from './FernLayer';
import { TravinkiGroundLayer } from './GroundLayer';
import { TravinkiHillsLayer } from './HillsLayer';
import { TravinkiSkyLayer } from './SkyLayer';

/**
 * Карта «Травинки» — основа из HTML «Луг».
 * Слои идут от заднего к переднему. Солнца и лучей нет, освещение — отдельный модуль.
 */
export const travinkiMap: GameMap = {
  id: 'travinki',
  name: 'Травинки',
  createLayers() {
    return [
      new TravinkiSkyLayer(),
      new TravinkiHillsLayer(),
      new TravinkiGroundLayer(),
      new TravinkiFernLayer(),
    ];
  },
  lighting: {
    bloom: 0.14,
    cloudShade: true,
    grade: true,
    vignette: 0.3,
    fireflies: 26,
    grain: 0.05,
  },
};
