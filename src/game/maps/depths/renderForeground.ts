import { fillPolygon } from './geometry';
import { depthsPalette as color } from './palette';

function renderBrokenCrate(context: CanvasRenderingContext2D, width: number, height: number) {
  const size = Math.max(22, Math.min(height * .16, width * .13));
  const left = -size * .14;
  const top = height - size * .86;
  const board = Math.max(2, Math.round(size * .11));

  context.fillStyle = 'rgba(0, 0, 0, .48)';
  context.fillRect(0, Math.round(height - size * .12), Math.round(size * 1.45), Math.max(2, board));

  context.fillStyle = color.woodDeep;
  context.fillRect(Math.round(left), Math.round(top), Math.round(size * 1.1), Math.round(size * .72));
  context.fillStyle = color.wood;
  context.fillRect(Math.round(left + board), Math.round(top + board), Math.round(size * .9), Math.round(size * .52));

  context.fillStyle = color.woodLight;
  context.fillRect(Math.round(left), Math.round(top), Math.round(size * 1.12), board);
  context.fillRect(Math.round(left), Math.round(top + size * .62), Math.round(size * 1.12), board);
  context.fillRect(Math.round(left + size * .08), Math.round(top), board, Math.round(size * .72));
  context.fillRect(Math.round(left + size * .94), Math.round(top), board, Math.round(size * .72));

  context.strokeStyle = color.woodDeep;
  context.lineWidth = board;
  context.beginPath();
  context.moveTo(left + size * .1, top + size * .06);
  context.lineTo(left + size, top + size * .67);
  context.moveTo(left + size, top + size * .04);
  context.lineTo(left + size * .12, top + size * .66);
  context.stroke();

  // One broken board projects into frame but stays below the playable centre.
  fillPolygon(context, [
    { x: size * .7, y: top + size * .18 },
    { x: size * 1.48, y: top - size * .06 },
    { x: size * 1.53, y: top + size * .04 },
    { x: size * .74, y: top + size * .3 },
  ], color.woodDeep);
  context.fillStyle = color.woodLight;
  context.fillRect(Math.round(size * 1.45), Math.round(top - size * .06), board, board);
}

function renderTwistedTimber(context: CanvasRenderingContext2D, width: number, height: number) {
  const baseX = width + 3;
  const baseY = height + 3;
  const reach = Math.max(28, Math.min(height * .22, width * .16));

  context.fillStyle = 'rgba(0, 0, 0, .52)';
  context.fillRect(Math.round(width - reach * 1.3), Math.round(height - reach * .08), Math.round(reach * 1.3), 3);

  fillPolygon(context, [
    { x: baseX, y: baseY },
    { x: baseX, y: height - reach * .92 },
    { x: width - reach * .14, y: height - reach * .72 },
    { x: width - reach * .35, y: height - reach * .48 },
    { x: width - reach * .21, y: height - reach * .35 },
    { x: width - reach * .58, y: height - reach * .17 },
    { x: width - reach * .82, y: height + 2 },
  ], color.foreground);

  fillPolygon(context, [
    { x: width, y: height - reach * .72 },
    { x: width - reach * .42, y: height - reach * .89 },
    { x: width - reach * .77, y: height - reach * .74 },
    { x: width - reach * .45, y: height - reach * .67 },
    { x: width - reach * .2, y: height - reach * .48 },
  ], color.foregroundLifted);

  context.fillStyle = color.woodLight;
  context.fillRect(Math.round(width - reach * .35), Math.round(height - reach * .51), Math.max(1, Math.round(reach * .16)), 1);
}

/** Baked foreground framing. These are not spawnable or physical objects. */
export function renderForeground(context: CanvasRenderingContext2D, width: number, height: number) {
  renderBrokenCrate(context, width, height);
  renderTwistedTimber(context, width, height);
}
