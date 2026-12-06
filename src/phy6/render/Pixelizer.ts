/**
 * Пикселизация phy6: игра рисуется во внутреннее разрешение ниже экранного,
 * а canvas растягивается CSS-ом с nearest-neighbour — отсюда «пиксельный» вид.
 *
 * Уровня всего три, переключается только в коде движка:
 * 1 — крупные пиксели, 2 — средние (по умолчанию), 3 — мелкие, почти нативные.
 */
export type PixelizationLevel = 1 | 2 | 3;

export interface InternalSize {
  width: number;
  height: number;
}

/** Во сколько раз внутреннее разрешение мельче CSS-размера экрана. */
const PIXELIZATION_DIVISORS: Record<PixelizationLevel, number> = {
  1: 3,
  2: 2,
  3: 1,
};

const MIN_HEIGHT = 120;

/** Считает внутреннее разрешение по CSS-размеру и уровню пикселизации. */
export function resolveInternalSize(
  cssWidth: number,
  cssHeight: number,
  level: PixelizationLevel,
): InternalSize {
  const divisor = PIXELIZATION_DIVISORS[level];
  const height = Math.max(MIN_HEIGHT, Math.round(cssHeight / divisor));
  const aspect = cssHeight > 0 ? cssWidth / cssHeight : 1;
  const width = Math.max(1, Math.round(height * aspect));
  return { width, height };
}
