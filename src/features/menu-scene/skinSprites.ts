import { SKIN_ART, type PixelRect, type SkinPartName } from './skinArt';

export type SkinName = 'jane' | 'homelander' | 'walt';
export type SkinSprites = Record<SkinPartName, HTMLCanvasElement>;

const partDimensions: Record<SkinPartName, readonly [number, number]> = {
  neck: [6, 7], chest: [13, 16], abdomen: [12, 13], pelvis: [12, 11],
  uArmF: [8, 15], uArmB: [8, 15], lArmF: [8, 18], lArmB: [8, 18],
  thighF: [9, 17], thighB: [9, 17], shinF: [8, 17], shinB: [8, 17],
  bootF: [13, 8], bootB: [13, 8],
};

function makePixelPart(rectangles: readonly PixelRect[], size: readonly [number, number]): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size[0];
  canvas.height = size[1];
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D недоступен');
  context.imageSmoothingEnabled = false;
  for (const [x, y, width, height, color] of rectangles) {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  }
  return canvas;
}

export function createSkinSprites(skin: SkinName): SkinSprites {
  const source = SKIN_ART[skin];
  return Object.fromEntries(
    Object.entries(source).map(([part, rectangles]) => [
      part,
      makePixelPart(rectangles, partDimensions[part as SkinPartName]),
    ]),
  ) as SkinSprites;
}

export interface NpcChoice {
  skin: SkinName;
  face: 'patrick' | 'patriot' | 'walt';
  label: string;
}

export const npcChoices: readonly NpcChoice[] = [
  { skin: 'jane', face: 'patrick', label: 'Патрик' },
  { skin: 'homelander', face: 'patriot', label: 'Патриот' },
  { skin: 'walt', face: 'walt', label: 'Уолт' },
];
