import { hash2d } from './noise';
import { depthsPalette as color } from './palette';

function mixChannel(from: number, to: number, amount: number) {
  return Math.round(from + (to - from) * amount);
}

/** Rear wall and ceiling darkness. No gameplay objects are drawn here. */
export function renderWall(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizon: number,
) {
  context.fillStyle = color.void;
  context.fillRect(0, 0, width, height);

  // Pixel-stepped vertical light: the ceiling disappears into black while the
  // bottom of the wall remains readable against the checker floor.
  for (let y = 0; y < horizon; y += 1) {
    const position = y / Math.max(1, horizon);
    const eased = position * position * (3 - 2 * position);
    const red = mixChannel(4, 25, eased);
    const green = mixChannel(6, 31, eased);
    const blue = mixChannel(9, 39, eased);
    context.fillStyle = `rgb(${red} ${green} ${blue})`;
    context.fillRect(0, y, width, 1);
  }

  const brickHeight = Math.max(9, Math.round(height / 24));
  const brickWidth = brickHeight * 3;
  const brickStart = Math.round(height * .18);
  context.fillStyle = 'rgba(3, 6, 9, .48)';
  for (let y = brickStart, row = 0; y < horizon; y += brickHeight, row += 1) {
    context.fillRect(0, y, width, 1);
    const offset = row % 2 === 0 ? 0 : Math.round(brickWidth / 2);
    for (let x = offset; x < width; x += brickWidth) {
      context.fillRect(x, y, 1, brickHeight);
    }
  }

  // Damp vertical stains stay close to the sides, leaving the playable centre quiet.
  const stainCount = Math.max(10, Math.round(width / 55));
  for (let index = 0; index < stainCount; index += 1) {
    const side = index % 2 === 0 ? 0 : 1;
    const sideRange = width * .34;
    const x = Math.round(side === 0
      ? hash2d(index, 3, 41) * sideRange
      : width - hash2d(index, 3, 41) * sideRange);
    const start = Math.round(height * (.24 + hash2d(index, 7, 13) * .2));
    const length = Math.round(height * (.08 + hash2d(index, 11, 29) * .25));
    const stainWidth = 1 + Math.floor(hash2d(index, 17, 71) * 3);
    context.fillStyle = `rgba(3, 9, 13, ${(.08 + hash2d(index, 5, 19) * .12).toFixed(3)})`;
    context.fillRect(x, start, stainWidth, Math.min(length, horizon - start));
  }

  // Cold, broad central lift. It is baked lighting, not an animated effect.
  const glow = context.createRadialGradient(
    width * .5, horizon * .72, 0,
    width * .5, horizon * .72, Math.max(width * .42, height * .6),
  );
  glow.addColorStop(0, 'rgba(108, 128, 140, .10)');
  glow.addColorStop(.5, 'rgba(77, 94, 106, .045)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  context.fillStyle = glow;
  context.fillRect(0, 0, width, horizon);

  // Sparse wall chips; mostly at the edges so the centre remains spacious.
  const chipCount = Math.max(18, Math.round(width / 24));
  for (let index = 0; index < chipCount; index += 1) {
    const x = Math.round(hash2d(index, 23, 17) * width);
    const centreDistance = Math.abs(x / width - .5);
    if (centreDistance < .2 && hash2d(index, 29, 31) < .72) continue;
    const y = Math.round(brickStart + hash2d(index, 31, 47) * Math.max(1, horizon - brickStart - 4));
    context.fillStyle = hash2d(index, 37, 53) > .55 ? 'rgba(104, 119, 126, .12)' : 'rgba(0, 0, 0, .24)';
    context.fillRect(x, y, 1 + Math.floor(hash2d(index, 41, 59) * 3), 1);
  }

  // Heavy skirting separates the rear wall from the floor plane.
  context.fillStyle = '#070a0e';
  context.fillRect(0, horizon - 5, width, 5);
  context.fillStyle = '#252e35';
  context.fillRect(0, horizon - 5, width, 1);
  context.fillStyle = '#11171d';
  context.fillRect(0, horizon - 2, width, 1);
}
