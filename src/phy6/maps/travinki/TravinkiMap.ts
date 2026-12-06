import type { GameMap } from '../GameMap';
import { TravinkiFernLayer } from './FernLayer';
import { TravinkiMainLayer } from './MainLayer';
import { TravinkiTreesLayer } from './TreesLayer';
import { BackLayer } from '../standard/BackLayer';
import { FrontLayer } from '../standard/FrontLayer';

/**
 * Карта «Травинки». Слои идут от заднего к переднему.
 * Небо/холмы/процедурная земля вынесены в /tmp-черновики до ответа пользователя
 * на вопросы о холмах и текстуре пола.
 */
export const travinkiMap: GameMap = {
  id: 'travinki',
  name: 'Травинки',
  createLayers() {
    return [new BackLayer(), new TravinkiTreesLayer(), new TravinkiMainLayer(), new TravinkiFernLayer(), new FrontLayer()];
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
