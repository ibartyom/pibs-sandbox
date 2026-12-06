/** phy6 — собственный визуальный движок PIBS Sandbox. Публичный API. */

export { Engine } from './core/Engine';
export { defaultPhy6Config, type Phy6Config } from './core/config';

export { Renderer } from './render/Renderer';
export { Camera, type Viewport } from './render/Camera';
export {
  resolveInternalSize,
  type InternalSize,
  type PixelizationLevel,
} from './render/Pixelizer';

export { fillSolidLayer, type Layer } from './layers/Layer';
export { LayerStack } from './layers/LayerStack';

export { type GameMap } from './maps/GameMap';
export { standardMap } from './maps/standard/StandardMap';
export { travinkiMap } from './maps/travinki/TravinkiMap';

export { FadeTransition, type FadeTransitionOptions } from './transitions/FadeTransition';
