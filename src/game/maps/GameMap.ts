export interface GameViewport {
  /** Internal low-resolution canvas size in logical pixels. */
  width: number;
  height: number;
  /** CSS viewport size before pixel-art downscaling. */
  cssWidth: number;
  cssHeight: number;
  /** How many CSS pixels one logical map pixel occupies. */
  pixelScale: number;
}

/** A map owns world art only. It knows nothing about DOM, menus or UI. */
export interface GameMap {
  readonly id: string;
  readonly name: string;
  render(context: CanvasRenderingContext2D, viewport: GameViewport): void;
}
