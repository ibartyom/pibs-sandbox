/**
 * Пикселизация phy6: один «пиксель» игры всегда равен PIXEL_SIZE_CSS
 * пикселям экрана, на любом экране. Поэтому на большом мониторе картинка
 * не становится крупнее, а на телефоне — мельче: вид одинаковый.
 *
 * Значение фиксированное и меняется только в коде.
 */
export const PIXEL_SIZE_CSS = 1.5;

export interface InternalSize {
  width: number;
  height: number;
}

/** Внутреннее разрешение по CSS-размеру экрана. */
export function resolveInternalSize(cssWidth: number, cssHeight: number): InternalSize {
  return {
    width: Math.max(1, Math.round(cssWidth / PIXEL_SIZE_CSS)),
    height: Math.max(1, Math.round(cssHeight / PIXEL_SIZE_CSS)),
  };
}
