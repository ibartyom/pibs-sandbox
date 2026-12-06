import type { GameMap } from '../GameMap';
import { BackLayer } from '../standard/BackLayer';
import { FrontLayer } from '../standard/FrontLayer';
import { TravinkiMainLayer } from './MainLayer';
import { TravinkiTreesLayer } from './TreesLayer';

/**
 * Карта «Травинки» — собрана из стандартного макета phy6:
 * небо и пустой передний слой берутся как есть, между небом и полом
 * стоит дерево (TravinkiTreesLayer), а основной слой — земля с травой
 * (см. TravinkiMainLayer).
 */
export const travinkiMap: GameMap = {
  id: 'travinki',
  name: 'Травинки',
  createLayers() {
    return [new BackLayer(), new TravinkiTreesLayer(), new TravinkiMainLayer(), new FrontLayer()];
  },
};
