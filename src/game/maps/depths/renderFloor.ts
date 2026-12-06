import { fillPolygon, lerp } from './geometry';
import { hash2d } from './noise';
import { depthsPalette as color } from './palette';

/** Cold black-and-white kitchen tiles projected into a shallow side-view floor. */
export function renderFloor(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizon: number,
) {
  const floorHeight = height - horizon;
  context.fillStyle = color.floorDark;
  context.fillRect(0, horizon, width, floorHeight);

  const rowCount = 9;
  const columnCount = Math.max(18, Math.ceil(width / Math.max(18, height * .075)));
  const bottomStart = -width * 1.2;
  const bottomEnd = width * 2.2;
  const centre = width * .5;
  const topCompression = .29;

  const rowY = (row: number) => {
    const amount = row / rowCount;
    return horizon + floorHeight * Math.pow(amount, 1.62);
  };
  const edgeX = (column: number, depth: number) => {
    const bottomX = lerp(bottomStart, bottomEnd, column / columnCount);
    const topX = centre + (bottomX - centre) * topCompression;
    return lerp(topX, bottomX, depth);
  };

  for (let row = 0; row < rowCount; row += 1) {
    const y0 = rowY(row);
    const y1 = rowY(row + 1);
    const depth0 = (y0 - horizon) / floorHeight;
    const depth1 = (y1 - horizon) / floorHeight;

    for (let column = 0; column < columnCount; column += 1) {
      const x00 = edgeX(column, depth0);
      const x10 = edgeX(column + 1, depth0);
      const x01 = edgeX(column, depth1);
      const x11 = edgeX(column + 1, depth1);
      if (Math.max(x00, x10, x01, x11) < 0 || Math.min(x00, x10, x01, x11) > width) continue;

      const lightTile = (column + row) % 2 === 0;
      const lifted = hash2d(column, row, 97) > .72;
      const tileColor = lightTile
        ? (lifted ? color.floorLightLifted : color.floorLight)
        : (lifted ? color.floorDarkLifted : color.floorDark);
      fillPolygon(context, [
        { x: x00 + 1, y: y0 + 1 },
        { x: x10 - 1, y: y0 + 1 },
        { x: x11 - 1, y: y1 - 1 },
        { x: x01 + 1, y: y1 - 1 },
      ], tileColor);

      // Small edge wear gives each tile a physical rim without making it noisy.
      if (row > 2 && hash2d(column, row, 151) > .82) {
        const chipX = Math.round(lerp(x01, x11, hash2d(column, row, 163)));
        const chipY = Math.round(y1 - 2);
        context.fillStyle = lightTile ? '#4e5a60' : '#080b0f';
        context.fillRect(chipX, chipY, 1 + (row > 6 ? 1 : 0), 1);
      }
    }
  }

  // Grout lines remain clean enough to make the checker pattern readable.
  context.strokeStyle = color.grout;
  context.lineWidth = 1;
  for (let row = 0; row <= rowCount; row += 1) {
    const y = Math.round(rowY(row));
    context.beginPath();
    context.moveTo(0, y + .5);
    context.lineTo(width, y + .5);
    context.stroke();
  }
  for (let column = 0; column <= columnCount; column += 1) {
    const topX = edgeX(column, 0);
    const bottomX = edgeX(column, 1);
    context.beginPath();
    context.moveTo(Math.round(topX) + .5, horizon);
    context.lineTo(Math.round(bottomX) + .5, height);
    context.stroke();
  }

  // A few restrained cracks and cold glints at the far sides only.
  const detailCount = Math.max(8, Math.round(width / 100));
  for (let index = 0; index < detailCount; index += 1) {
    const onRight = index % 2 === 1;
    const x = Math.round(onRight
      ? width * (.72 + hash2d(index, 3, 211) * .25)
      : width * (.03 + hash2d(index, 3, 211) * .25));
    const y = Math.round(horizon + floorHeight * (.35 + hash2d(index, 5, 223) * .58));
    const length = 2 + Math.floor(hash2d(index, 7, 227) * 6);
    context.fillStyle = hash2d(index, 11, 229) > .5 ? 'rgba(185, 202, 207, .18)' : 'rgba(0, 0, 0, .36)';
    for (let step = 0; step < length; step += 1) {
      context.fillRect(x + step, y + Math.floor(step / 2), 1, 1);
    }
  }

  // Subtle floor shadow beneath the wall keeps the room grounded.
  const shadow = context.createLinearGradient(0, horizon, 0, horizon + floorHeight * .28);
  shadow.addColorStop(0, 'rgba(0, 0, 0, .52)');
  shadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  context.fillStyle = shadow;
  context.fillRect(0, horizon, width, Math.ceil(floorHeight * .3));
}
