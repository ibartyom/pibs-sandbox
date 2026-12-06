/** phy6 — собственный визуальный движок PIBS Sandbox. Публичный API. */

export { Engine } from './core/Engine';

export { Renderer } from './render/Renderer';
export { Camera, type Viewport } from './render/Camera';
export { PIXEL_SIZE_CSS, resolveInternalSize, type InternalSize } from './render/Pixelizer';

export { fillSolidLayer, type FrameInfo, type Layer } from './layers/Layer';
export { LayerStack } from './layers/LayerStack';

export { LightingPass, DEFAULT_LIGHTING, type LightingOptions } from './lighting/LightingPass';

export { type GameMap } from './maps/GameMap';
export { standardMap } from './maps/standard/StandardMap';
export { travinkiMap } from './maps/travinki/TravinkiMap';

export { mapThumbnailUrl, renderMapSnapshot } from './thumbnail';

export { FadeTransition, type FadeTransitionOptions } from './transitions/FadeTransition';
