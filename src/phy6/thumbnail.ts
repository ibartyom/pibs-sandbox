import type { Viewport } from './render/Camera';
import { LayerStack } from './layers/LayerStack';
import { LightingPass } from './lighting/LightingPass';
import type { GameMap } from './maps/GameMap';
import { PIXEL_SIZE_CSS, resolveInternalSize } from './render/Pixelizer';

/**
 * Статичный снимок карты: один кадр, нарисованный тем же конвейером,
 * что и в игре (слои + освещение). Нужен для миниатюр в меню.
 */
export function renderMapSnapshot(map: GameMap, cssWidth = 960, cssHeight = 540, time = 0): HTMLCanvasElement {
  const { width, height } = resolveInternalSize(cssWidth, cssHeight);
  const viewport: Viewport = { width, height, cssWidth, cssHeight, pixelScale: PIXEL_SIZE_CSS };

  const stack = new LayerStack(map.createLayers());
  stack.prepare(viewport);

  const scene = document.createElement('canvas');
  scene.width = width;
  scene.height = height;
  const sceneContext = scene.getContext('2d');
  if (!sceneContext) throw new Error('Canvas 2D недоступен для миниатюры');
  sceneContext.imageSmoothingEnabled = false;
  stack.render(sceneContext, viewport, { time });

  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const outContext = out.getContext('2d');
  if (!outContext) throw new Error('Canvas 2D недоступен для миниатюры');
  if (map.lighting) {
    const lighting = new LightingPass(map.lighting);
    lighting.prepare(viewport);
    lighting.apply(outContext, scene, viewport, time);
  } else {
    outContext.drawImage(scene, 0, 0);
  }
  return out;
}

const thumbnails = new Map<string, Promise<string>>();

/**
 * URL миниатюры карты (PNG). Считается один раз и кэшируется.
 * Промис отклоняется, если картинку не удалось построить, — тогда меню
 * оставляет заглушку загрузки.
 */
export function mapThumbnailUrl(map: GameMap): Promise<string> {
  const cached = thumbnails.get(map.id);
  if (cached) return cached;
  const pending = new Promise<string>((resolve, reject) => {
    // Небольшая пауза, чтобы меню успело отрисоваться до тяжёлой работы.
    window.setTimeout(() => {
      try {
        resolve(renderMapSnapshot(map).toDataURL('image/png'));
      } catch (error) {
        reject(error);
      }
    }, 0);
  });
  thumbnails.set(map.id, pending);
  return pending;
}
