import type { PixelizationLevel } from '../render/Pixelizer';

/**
 * Конфигурация движка phy6.
 * Сюда будут добавляться настройки новых модулей (физика, эффекты и т.д.)
 * по мере того, как сами модули появятся.
 */
export interface Phy6Config {
  /** Уровень пикселизации внутреннего разрешения: 1 — крупно, 2 — средне, 3 — мелко. */
  pixelization: PixelizationLevel;
}

export const defaultPhy6Config: Phy6Config = {
  pixelization: 2,
};
