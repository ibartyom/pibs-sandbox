export interface Point { x: number; y: number }

export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

export function fillPolygon(
  context: CanvasRenderingContext2D,
  points: readonly Point[],
  color: string,
) {
  if (points.length < 3) return;
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(Math.round(points[0].x), Math.round(points[0].y));
  for (let index = 1; index < points.length; index += 1) {
    context.lineTo(Math.round(points[index].x), Math.round(points[index].y));
  }
  context.closePath();
  context.fill();
}
