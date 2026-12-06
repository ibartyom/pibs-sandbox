/**
 * Камера phy6 — зафиксированная.
 *
 * В отличие от PPG, камеру двигать нельзя: нет ни панорамы, ни зума.
 * Камера всегда смотрит на весь экран целиком, поэтому она хранит только
 * текущий viewport (внутреннее разрешение кадра). Методов движения у неё
 * намеренно нет — если когда-нибудь понадобится движение, это будет
 * отдельное осознанное изменение движка, а не «случайный» метод здесь.
 */
export interface Viewport {
  /** Внутреннее разрешение кадра в пикселях. */
  width: number;
  height: number;
  /** Размер экрана в CSS-пикселях. */
  cssWidth: number;
  cssHeight: number;
  /** Сколько CSS-пикселей занимает один внутренний пиксель. */
  pixelScale: number;
}

export class Camera {
  private currentViewport: Viewport = {
    width: 1,
    height: 1,
    cssWidth: 1,
    cssHeight: 1,
    pixelScale: 1,
  };

  get viewport(): Viewport {
    return this.currentViewport;
  }

  /** Вызывается движком при ресайзе; сама камера при этом не двигается. */
  setViewport(viewport: Viewport): void {
    this.currentViewport = viewport;
  }
}
