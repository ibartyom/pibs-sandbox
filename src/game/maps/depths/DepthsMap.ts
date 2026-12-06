import type { GameMap, GameViewport } from '../GameMap';
import { renderChains } from './renderChains';
import { renderFloor } from './renderFloor';
import { renderForeground } from './renderForeground';
import { renderWall } from './renderWall';

function renderSideSupports(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizon: number,
) {
  const supportWidth = Math.max(3, Math.round(height * .018));
  const positions = [width * .055, width * .945];
  positions.forEach((position, index) => {
    const x = Math.round(position - supportWidth / 2);
    context.fillStyle = '#090d11';
    context.fillRect(x - 2, Math.round(height * .13), supportWidth + 4, horizon - Math.round(height * .13));
    context.fillStyle = '#252e35';
    context.fillRect(x, Math.round(height * .13), supportWidth, horizon - Math.round(height * .13));
    context.fillStyle = index === 0 ? '#354047' : '#1b232a';
    context.fillRect(x, Math.round(height * .13), 1, horizon - Math.round(height * .13));

    const rivetGap = Math.max(14, Math.round(height * .075));
    for (let y = Math.round(height * .2); y < horizon - 6; y += rivetGap) {
      context.fillStyle = '#68747a';
      context.fillRect(x + Math.floor(supportWidth / 2), y, 1, 1);
    }
  });
}

function renderVignette(context: CanvasRenderingContext2D, width: number, height: number) {
  const edge = Math.max(14, Math.round(width * .11));
  for (let step = 0; step < edge; step += 1) {
    const amount = 1 - step / edge;
    context.fillStyle = `rgba(0, 0, 0, ${(amount * amount * .62).toFixed(3)})`;
    context.fillRect(step, 0, 1, height);
    context.fillRect(width - step - 1, 0, 1, height);
  }

  const topDepth = Math.max(30, Math.round(height * .28));
  for (let y = 0; y < topDepth; y += 1) {
    const amount = 1 - y / topDepth;
    context.fillStyle = `rgba(0, 0, 0, ${(amount * amount * .72).toFixed(3)})`;
    context.fillRect(0, y, width, 1);
  }
}

/**
 * «Глубина» — a single static side-view chamber.
 * The render passes create visual depth only; there are no gameplay layers yet.
 */
class DepthsMap implements GameMap {
  readonly id = 'depths';
  readonly name = 'Глубина';

  render(context: CanvasRenderingContext2D, viewport: GameViewport) {
    const { width, height } = viewport;
    const horizon = Math.round(height * .61);

    context.clearRect(0, 0, width, height);
    renderWall(context, width, height, horizon);
    renderSideSupports(context, width, height, horizon);
    renderChains(context, width, height, horizon);
    renderFloor(context, width, height, horizon);
    renderForeground(context, width, height);
    renderVignette(context, width, height);
  }
}

export const depthsMap = new DepthsMap();
