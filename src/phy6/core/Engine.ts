import { LayerStack } from '../layers/LayerStack';
import type { GameMap } from '../maps/GameMap';
import { Camera } from '../render/Camera';
import { Renderer } from '../render/Renderer';
import type { PixelizationLevel } from '../render/Pixelizer';
import { defaultPhy6Config, type Phy6Config } from './config';

/**
 * Движок phy6 — пока только визуальная часть:
 * цикл кадров, рендер с пикселизацией, зафиксированная камера
 * и стопка слоёв загруженной карты.
 *
 * Будущие модули (физика, эффекты, частицы и прочее) будут подключаться
 * сюда отдельными системами по мере появления — сейчас их нет намеренно.
 */
export class Engine {
  private readonly renderer: Renderer;
  private readonly camera = new Camera();
  private readonly layerStack: LayerStack;
  private readonly config: Phy6Config;
  private resizeObserver: ResizeObserver | null = null;
  private frameId = 0;
  private running = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    readonly map: GameMap,
    config: Partial<Phy6Config> = {},
  ) {
    this.config = { ...defaultPhy6Config, ...config };
    this.renderer = new Renderer(canvas);
    this.layerStack = new LayerStack(map.createLayers());
  }

  start(): void {
    if (this.running) return;
    this.running = true;

    this.resize();
    this.resizeObserver = new ResizeObserver(this.resize);
    this.resizeObserver.observe(this.canvas);
    window.addEventListener('resize', this.resize);
    window.addEventListener('orientationchange', this.resize);
    window.visualViewport?.addEventListener('resize', this.resize);

    this.frameId = requestAnimationFrame(this.frame);
  }

  destroy(): void {
    this.running = false;
    cancelAnimationFrame(this.frameId);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('orientationchange', this.resize);
    window.visualViewport?.removeEventListener('resize', this.resize);
  }

  /** Сменить уровень пикселизации на лету (пригодится для будущих настроек). */
  setPixelizationLevel(level: PixelizationLevel): void {
    this.config.pixelization = level;
    this.resize();
  }

  /** Стопка слоёв загруженной карты — сюда можно вставлять слои кодом. */
  get layers(): LayerStack {
    return this.layerStack;
  }

  private readonly resize = (): void => {
    if (!this.running) return;
    const bounds = this.canvas.getBoundingClientRect();
    const cssWidth = Math.max(1, bounds.width || window.innerWidth);
    const cssHeight = Math.max(1, bounds.height || window.innerHeight);
    const viewport = this.renderer.resize(cssWidth, cssHeight, this.config.pixelization);
    this.camera.setViewport(viewport);
  };

  private readonly frame = (): void => {
    if (!this.running) return;
    const context = this.renderer.beginFrame();
    this.layerStack.render(context, this.camera.viewport);
    this.frameId = requestAnimationFrame(this.frame);
  };
}
