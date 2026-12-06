import { hash2d } from './noise';
import { depthsPalette as color } from './palette';

interface ChainPoint { x: number; y: number }

function drawLink(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  index: number,
  shadow: boolean,
  unit: number,
) {
  const horizontal = index % 2 === 1;
  const width = (horizontal ? 5 : 3) * unit;
  const height = (horizontal ? 3 : 5) * unit;
  const left = Math.round(x - width / 2);
  const top = Math.round(y - height / 2);

  if (shadow) {
    context.fillStyle = 'rgba(0, 0, 0, .52)';
    context.fillRect(left, top, width, height);
    return;
  }

  const rusty = hash2d(index, Math.round(x), 307) > .8;
  context.fillStyle = rusty ? color.rustDark : color.metalDeep;
  context.fillRect(left, top, width, unit);
  context.fillRect(left, top + height - unit, width, unit);
  context.fillRect(left, top + unit, unit, height - unit * 2);
  context.fillRect(left + width - unit, top + unit, unit, height - unit * 2);

  context.fillStyle = rusty ? color.rustLight : color.metalLight;
  context.fillRect(left, top, Math.max(1, width - unit), unit);
}

function renderPointChain(
  context: CanvasRenderingContext2D,
  points: readonly ChainPoint[],
  unit: number,
) {
  points.forEach((point, index) => drawLink(context, point.x + unit * 2, point.y + unit * 2, index, true, unit));
  points.forEach((point, index) => drawLink(context, point.x, point.y, index, false, unit));
}

function makeCatenary(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  sag: number,
  spacing: number,
): ChainPoint[] {
  const distance = Math.hypot(toX - fromX, toY - fromY) + sag * .8;
  const count = Math.max(4, Math.ceil(distance / spacing));
  return Array.from({ length: count + 1 }, (_, index) => {
    const amount = index / count;
    return {
      x: fromX + (toX - fromX) * amount,
      y: fromY + (toY - fromY) * amount + sag * 4 * amount * (1 - amount),
    };
  });
}

function makeHangingChain(x: number, fromY: number, toY: number, spacing: number, sway: number): ChainPoint[] {
  const count = Math.max(3, Math.ceil((toY - fromY) / spacing));
  return Array.from({ length: count + 1 }, (_, index) => {
    const amount = index / count;
    return {
      x: x + Math.sin(amount * Math.PI) * sway,
      y: fromY + (toY - fromY) * amount,
    };
  });
}

/** Static ceiling chains: visual depth only, not gameplay entities yet. */
export function renderChains(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizon: number,
) {
  const unit = height >= 340 ? 2 : 1;
  const spacing = 6 * unit;

  const swags = [
    makeCatenary(width * -.03, height * .035, width * .39, height * .045, height * .19, spacing),
    makeCatenary(width * .34, height * -.02, width * .7, height * .025, height * .14, spacing),
    makeCatenary(width * .65, height * .015, width * 1.03, height * .025, height * .18, spacing),
  ];
  swags.forEach((chain) => renderPointChain(context, chain, unit));

  const hanging = [
    makeHangingChain(width * .14, height * -.02, Math.min(horizon - 8, height * .45), spacing, unit * 2),
    makeHangingChain(width * .79, height * -.01, Math.min(horizon - 14, height * .38), spacing, -unit * 2),
    makeHangingChain(width * .92, height * .02, Math.min(horizon - 10, height * .5), spacing, unit),
  ];
  hanging.forEach((chain) => renderPointChain(context, chain, unit));

  // Small terminal hooks on two loose chains.
  context.strokeStyle = color.metal;
  context.lineWidth = unit;
  [hanging[0], hanging[2]].forEach((chain, index) => {
    const end = chain[chain.length - 1];
    context.beginPath();
    context.moveTo(Math.round(end.x), Math.round(end.y));
    context.lineTo(Math.round(end.x + (index === 0 ? 3 : -3) * unit), Math.round(end.y + 4 * unit));
    context.lineTo(Math.round(end.x + (index === 0 ? 6 : -6) * unit), Math.round(end.y + 2 * unit));
    context.stroke();
  });
}
