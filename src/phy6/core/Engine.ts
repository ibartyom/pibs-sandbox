import { LightingPass } from '../lighting/LightingPass';
import { LayerStack } from '../layers/LayerStack';
import type { GameMap } from '../maps/GameMap';
import { Camera } from '../render/Camera';
import { Renderer } from '../render/Renderer';

/**
 * Движок phy6 — пока только визуальная часть:
 * цикл кадров, пикселизация, зафиксированная камера, стопка слоёв карты
 * и освещение. Сцена собирается в отдельный буфер и переводится
 * освещением в итоговый кадр.
 *
 * Будущие модули (физика, эффекты, частицы и прочее) будут подключаться
 * сюда отдельными системами по мере появления — сейчас их нет намеренно.
 */
export class Engine {
  private readonly renderer: Renderer;
  private readonly camera = new Camera();
  private readonly layerStack: LayerStack;
  private readonly lighting: LightingPass | null;
  private readonly scene = document.createElement('canvas');
  private readonly startedAt = performance.now();
  private resizeObserver: ResizeObserver | null = null;
  private resizeTimer = 0;
  private frameId = 0;
  private running = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    readonly map: GameMap,
  ) {
    this.renderer = new Renderer(canvas);
    this.layerStack = new LayerStack(map.createLayers());
    this.lighting = map.lighting ? new LightingPass(map.lighting) : null;
  }

  start(): void {
    if (this.running) return;
    this.running = true;

    this.resizeNow();
    this.resizeObserver = new ResizeObserver(this.scheduleResize);
    this.resizeObserver.observe(this.canvas);
    window.addEventListener('resize', this.scheduleResize);
    window.addEventListener('orientationchange', this.scheduleResize);
    window.visualViewport?.addEventListener('resize', this.scheduleResize);

    this.frameId = requestAnimationFrame(this.frame);
  }

  destroy(): void {
    this.running = false;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.resizeTimer);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    window.removeEventListener('resize', this.scheduleResize);
    window.removeEventListener('orientationchange', this.scheduleResize);
    window.visualViewport?.removeEventListener('resize', this.scheduleResize);
  }

  /** Стопка слоёв загруженной карты — сюда можно вставлять слои кодом. */
  get layers(): LayerStack {
    return this.layerStack;
  }

  /** Пересчёт размера не чаще, чем раз в 120 мс: при перетаскивании окна не тормозим. */
  private readonly scheduleResize = (): void => {
    window.clearTimeout(this.resizeTimer);
    this.resizeTimer = window.setTimeout(this.resizeNow, 120);
  };

  private readonly resizeNow = (): void => {
    if (!this.running) return;
    const bounds = this.canvas.getBoundingClientRect();
    const cssWidth = Math.max(1, bounds.width || window.innerWidth);
    const cssHeight = Math.max(1, bounds.height || window.innerHeight);
    const viewport = this.renderer.resize(cssWidth, cssHeight);
    this.camera.setViewport(viewport);
    this.scene.width = viewport.width;
    this.scene.height = viewport.height;
    this.layerStack.prepare(viewport);
    this.lighting?.prepare(viewport);
  };

  private readonly frame = (now: number): void => {
    if (!this.running) return;
    const viewport = this.camera.viewport;
    const time = (now - this.startedAt) / 1000;

    const sceneContext = this.scene.getContext('2d');
    if (sceneContext) {
      sceneContext.setTransform(1, 0, 0, 1, 0, 0);
      sceneContext.imageSmoothingEnabled = false;
      sceneContext.clearRect(0, 0, this.scene.width, this.scene.height);
      this.layerStack.render(sceneContext, viewport, { time });
    }

    const context = this.renderer.beginFrame();
    if (this.lighting) {
      this.lighting.apply(context, this.scene, viewport, time);
    } else {
      context.drawImage(this.scene, 0, 0, viewport.width, viewport.height);
    }

    this.frameId = requestAnimationFrame(this.frame);
  };
}
