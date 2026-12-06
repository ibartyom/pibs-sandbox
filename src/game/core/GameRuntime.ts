import type { GameMap, GameViewport } from '../maps/GameMap';

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/**
 * Minimal game renderer. DOM/UI stays outside this class.
 * The map is rendered to a deliberately low-resolution canvas and scaled with
 * nearest-neighbour pixels, so it remains crisp on phones and 4K displays.
 */
export class GameRuntime {
  private resizeObserver: ResizeObserver | null = null;
  private resizeFrame = 0;
  private running = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly map: GameMap,
  ) {}

  start() {
    if (this.running) return;
    this.running = true;
    this.resizeObserver = new ResizeObserver(this.scheduleRender);
    this.resizeObserver.observe(this.canvas);
    window.addEventListener('resize', this.scheduleRender);
    window.addEventListener('orientationchange', this.scheduleRender);
    window.visualViewport?.addEventListener('resize', this.scheduleRender);
    this.scheduleRender();
  }

  destroy() {
    this.running = false;
    cancelAnimationFrame(this.resizeFrame);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    window.removeEventListener('resize', this.scheduleRender);
    window.removeEventListener('orientationchange', this.scheduleRender);
    window.visualViewport?.removeEventListener('resize', this.scheduleRender);
  }

  private readonly scheduleRender = () => {
    if (!this.running) return;
    cancelAnimationFrame(this.resizeFrame);
    this.resizeFrame = requestAnimationFrame(() => this.render());
  };

  private render() {
    const bounds = this.canvas.getBoundingClientRect();
    const cssWidth = Math.max(1, bounds.width || window.innerWidth);
    const cssHeight = Math.max(1, bounds.height || window.innerHeight);
    const aspect = cssWidth / cssHeight;

    // Roughly one logical pixel per two screen pixels, bounded for performance
    // and consistent pixel density across tiny phones and large monitors.
    const height = clamp(Math.round(cssHeight / 2), 180, 420);
    const width = Math.max(160, Math.round(height * aspect));
    if (this.canvas.width !== width) this.canvas.width = width;
    if (this.canvas.height !== height) this.canvas.height = height;

    const context = this.canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Canvas 2D недоступен');
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.imageSmoothingEnabled = false;

    const viewport: GameViewport = {
      width,
      height,
      cssWidth,
      cssHeight,
      pixelScale: cssHeight / height,
    };
    this.map.render(context, viewport);
  }
}
