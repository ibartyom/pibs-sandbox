import { computeRig, pointBetween, poseAt, type Point, type Rig } from './danceRig';
import { createSkinSprites, type NpcChoice, type SkinName, type SkinSprites } from './skinSprites';

function drawSkinSegment(
  context: CanvasRenderingContext2D,
  sprite: CanvasImageSource,
  from: Point,
  to: Point,
  width: number,
  startPadding: number,
  endPadding: number,
  flip: boolean,
) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  if (length < .5) return;
  context.save();
  context.imageSmoothingEnabled = false;
  context.translate(from.x, from.y);
  context.rotate(Math.atan2(dy, dx) - Math.PI / 2);
  if (flip) context.scale(-1, 1);
  context.drawImage(sprite, -width / 2, -startPadding, width, length + startPadding + endPadding);
  context.restore();
}

function drawSkinBoot(
  context: CanvasRenderingContext2D,
  sprite: CanvasImageSource,
  ankle: Point,
  footDirection: Point,
  direction: number,
  scale: number,
) {
  const toe = {
    x: ankle.x + footDirection.x * 19 * scale,
    y: ankle.y + footDirection.y * 19 * scale,
  };
  context.save();
  context.imageSmoothingEnabled = false;
  context.translate(ankle.x, ankle.y);
  context.rotate(Math.atan2(toe.y - ankle.y, toe.x - ankle.x) - Math.PI);
  if (direction === 1) context.scale(1, -1);
  context.drawImage(sprite, -29 * scale * .72, -18 * scale * .45, 29 * scale, 18 * scale);
  context.restore();
}

function drawPixelArm(context: CanvasRenderingContext2D, rig: Rig, far: boolean, sprites: SkinSprites, scale: number) {
  const side = far ? 'F' : 'N';
  const elbow = rig[`e${side}`];
  const wrist = rig[`w${side}`];
  drawSkinSegment(context, far ? sprites.uArmB : sprites.uArmF, rig.sh, elbow, (far ? 18 : 19) * scale, 4 * scale, 4 * scale, rig.dir === 1);
  drawSkinSegment(context, far ? sprites.lArmB : sprites.lArmF, elbow, wrist, 18 * scale, 3 * scale, 5 * scale, rig.dir === 1);
}

function drawPixelLeg(context: CanvasRenderingContext2D, rig: Rig, far: boolean, sprites: SkinSprites, scale: number) {
  const side = far ? 'F' : 'N';
  const knee = rig[`k${side}`];
  const ankle = rig[`a${side}`];
  const foot = rig[far ? 'fdF' : 'fdN'];
  drawSkinSegment(context, far ? sprites.thighB : sprites.thighF, rig.pel, knee, (far ? 20 : 21) * scale, 5 * scale, 5 * scale, rig.dir === 1);
  drawSkinSegment(context, far ? sprites.shinB : sprites.shinF, knee, ankle, 18 * scale, 4 * scale, 4 * scale, rig.dir === 1);
  drawSkinBoot(context, far ? sprites.bootB : sprites.bootF, ankle, foot, rig.dir, scale);
}

function drawPixelBand(
  context: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  amount: number,
  halfWidth: number,
  thickness: number,
  color: string,
  edge: string,
  scale: number,
) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const normalX = -dy / length;
  const normalY = dx / length;
  const centerX = from.x + dx * amount;
  const centerY = from.y + dy * amount;
  context.save();
  context.lineCap = 'butt';
  context.lineJoin = 'miter';
  context.strokeStyle = edge || 'rgba(0,0,0,.75)';
  context.lineWidth = (thickness + 2) * scale;
  context.beginPath();
  context.moveTo(centerX - normalX * halfWidth * scale, centerY - normalY * halfWidth * scale);
  context.lineTo(centerX + normalX * halfWidth * scale, centerY + normalY * halfWidth * scale);
  context.stroke();
  context.strokeStyle = color;
  context.lineWidth = thickness * scale;
  context.beginPath();
  context.moveTo(centerX - normalX * halfWidth * scale, centerY - normalY * halfWidth * scale);
  context.lineTo(centerX + normalX * halfWidth * scale, centerY + normalY * halfWidth * scale);
  context.stroke();
  context.restore();
}

function drawPixelStitch(
  context: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  start: number,
  end: number,
  offset: number,
  color: string,
  step: number,
  scale: number,
) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const normalX = -dy / length;
  const normalY = dx / length;
  context.fillStyle = color;
  for (let amount = start; amount <= end; amount += step) {
    const x = from.x + dx * amount + normalX * offset * scale;
    const y = from.y + dy * amount + normalY * offset * scale;
    context.fillRect(Math.round(x), Math.round(y), 2 * scale, 1 * scale);
  }
}

function drawOutfitDetails(
  context: CanvasRenderingContext2D,
  rig: Rig,
  skin: SkinName,
  scale: number,
  mode: 'all' | 'arms' = 'all',
) {
  const neck = rig.neck;
  const pelvis = rig.pel;
  const direction = rig.dir;
  let ux = pelvis.x - neck.x;
  let uy = pelvis.y - neck.y;
  const length = Math.hypot(ux, uy) || 1;
  ux /= length;
  uy /= length;
  const unitScale = length / 54;

  if (mode !== 'arms') {
    context.save();
    context.transform(direction * uy, -direction * ux, ux * unitScale, uy * unitScale, neck.x, neck.y);
    const pixel = (x: number, y: number, width: number, height: number, color: string) => {
      context.fillStyle = color;
      context.fillRect(x, y, width, height);
    };
    const line = (x1: number, y1: number, x2: number, y2: number, color: string, width = 1) => {
      context.strokeStyle = color;
      context.lineWidth = width;
      context.lineCap = 'butt';
      context.beginPath();
      context.moveTo(x1, y1);
      context.lineTo(x2, y2);
      context.stroke();
    };

    if (skin === 'jane') {
      pixel(-3, -1, 6, 8, '#DCE5EF'); pixel(-1, 0, 2, 7, '#F3F5F7');
      line(-5, 2, -10, 14, '#858B96', 1.5); line(5, 2, 10, 14, '#858B96', 1.5);
      line(-10, 14, -7, 29, '#25282E', 2); line(10, 14, 7, 29, '#25282E', 2);
      line(-3, 8, -2, 42, '#202329', 2); line(3, 8, 2, 42, '#202329', 2);
      for (let y = 14; y < 42; y += 6) pixel(-.5, y, 1, 1, '#D4D8DE');
      for (const x of [-12, -8, 8, 12]) for (let y = 16; y < 48; y += 7) pixel(x, y, 1, 3, '#858B96');
      pixel(-10, 17, 3, 1, '#AEB5C0'); pixel(7, 17, 3, 1, '#AEB5C0');
      line(-12, 31, -8, 31, '#9DA4AE'); line(8, 31, 12, 31, '#9DA4AE');
    } else if (skin === 'homelander') {
      line(-4, 3, -4, 42, '#A91B2B', 1.5); line(4, 3, 4, 42, '#A91B2B', 1.5);
      for (let y = 10; y < 42; y += 4) {
        line(-10, y, -6, y + 1, '#49658A', .8); line(6, y + 1, 10, y, '#172941', .8);
      }
      pixel(-2, 9, 4, 2, '#D7B23F'); pixel(-1, 8, 2, 4, '#F2D46B');
      line(-12, 44, 12, 44, '#9A741E', 3); line(-12, 43, 12, 43, '#F0D36A');
      pixel(-2, 41, 4, 5, '#D7B23F'); pixel(-1, 42, 2, 2, '#FFF0A0');
      line(-10, 49, -7, 52, '#D6B34C'); line(10, 49, 7, 52, '#D6B34C');
    } else if (skin === 'walt') {
      pixel(-4, -1, 8, 6, '#D2D8C4'); line(-4, 0, -1, 6, '#F0EEDC'); line(4, 0, 1, 6, '#F0EEDC');
      line(0, 4, 0, 43, '#3F5630', 1.5);
      for (let y = 10; y < 42; y += 6) pixel(-.5, y, 1, 1, '#E4E6D5');
      for (const x of [-8, 4]) {
        context.strokeStyle = '#3E542F'; context.lineWidth = 1; context.strokeRect(x, 13, 4, 7);
        line(x, 13, x + 4, 13, '#9EB17F'); pixel(x + 2, 16, 1, 1, '#D7DEC5');
      }
      line(-11, 8, -8, 13, '#91A878'); line(11, 8, 8, 13, '#455D35');
      for (let y = 25; y < 43; y += 5) {
        line(-11, y, -8, y + 1, '#536D3D', .7); line(8, y + 1, 11, y, '#40542E', .7);
      }
    }
    context.restore();
  }

  for (const side of ['F', 'N'] as const) {
    const elbow = rig[`e${side}`];
    const wrist = rig[`w${side}`];
    if (skin === 'jane') {
      drawPixelBand(context, elbow, wrist, .84, 7, 3, '#DCE5EF', '#202329', scale);
      drawPixelBand(context, rig.sh, elbow, .16, 7, 2, '#737A85', '#202329', scale);
      drawPixelStitch(context, rig.sh, elbow, .22, .8, 5, '#858C97', 6, scale);
    } else if (skin === 'homelander') {
      drawPixelBand(context, rig.sh, elbow, .12, 9, 5, '#D6B13F', '#101722', scale);
      drawPixelBand(context, elbow, wrist, .18, 8, 4, '#B51C28', '#5C1018', scale);
      drawPixelBand(context, elbow, wrist, .27, 8, 2, '#E4B74B', '#5C1018', scale);
    } else {
      drawPixelBand(context, elbow, wrist, .22, 8, 4, '#8DA66C', '#35452B', scale);
      drawPixelBand(context, elbow, wrist, .28, 7, 2, '#C0D09D', '#35452B', scale);
      drawPixelStitch(context, rig.sh, elbow, .18, .78, 5, '#91A979', 7, scale);
    }
  }

  if (mode !== 'arms') for (const side of ['F', 'N'] as const) {
    const knee = rig[`k${side}`];
    const ankle = rig[`a${side}`];
    if (skin === 'jane') {
      drawPixelStitch(context, rig.pel, knee, .18, .85, 7, '#777E89', 5, scale);
      drawPixelStitch(context, knee, ankle, .18, .82, 5, '#777E89', 5, scale);
    } else if (skin === 'walt') {
      drawPixelBand(context, knee, ankle, .13, 7, 3, '#777C83', '#34383D', scale);
      drawPixelBand(context, knee, ankle, .2, 6, 1, '#B8BBC0', '#34383D', scale);
    } else {
      drawPixelBand(context, knee, ankle, .15, 7, 3, '#B81D26', '#4A1017', scale);
      drawPixelBand(context, knee, ankle, .22, 7, 1, '#E1B94D', '#4A1017', scale);
    }
  }
}

function createCapeTexture(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 15;
  canvas.height = 49;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D недоступен');
  const outline = '#0B1018';
  const red = '#B81D26'; const redLight = '#D42934';
  const white = '#EDE9DE'; const whiteLight = '#F7F4EC';
  const blue = '#1E3354'; const blueLight = '#2A456F'; const blueShadow = '#14233B';
  const gold = '#D9B13B'; const goldLight = '#F5D76E';
  context.fillStyle = outline; context.fillRect(0, 0, 15, 49);
  for (let y = 2; y < 48; y += 1) for (let x = 1; x <= 13; x += 1) {
    const stripe = Math.floor((x - 1) / 2);
    context.fillStyle = stripe % 2 === 0 ? (x % 2 === 1 ? redLight : red) : (x % 2 === 1 ? whiteLight : white);
    context.fillRect(x, y, 1, 1);
  }
  for (const y of [14, 28, 40]) { context.fillStyle = 'rgba(8,12,20,.16)'; context.fillRect(1, y, 13, 2); }
  context.fillStyle = '#101B2E'; context.fillRect(5, 2, 9, 19);
  context.fillStyle = blue; context.fillRect(6, 2, 8, 18);
  context.fillStyle = blueLight; context.fillRect(6, 2, 2, 18);
  context.fillStyle = blueShadow; context.fillRect(13, 2, 1, 18);
  context.fillStyle = '#F6F4EC';
  for (let row = 0; row < 8; row += 1) for (let column = 0; column < 3; column += 1) {
    const x = 7 + column * 2 + row % 2;
    const y = 3 + row * 2;
    if (x <= 12 && y <= 18) context.fillRect(x, y, 1, 1);
  }
  context.fillStyle = outline; context.fillRect(0, 0, 15, 1);
  context.fillStyle = gold; context.fillRect(1, 1, 13, 1);
  context.fillStyle = goldLight; context.fillRect(3, 1, 5, 1);
  return canvas;
}

export class CharacterRenderer {
  private readonly sprites: SkinSprites;
  private readonly capeTexture = createCapeTexture();

  constructor(
    private readonly context: CanvasRenderingContext2D,
    private readonly choice: NpcChoice,
    private readonly headImage: HTMLImageElement,
  ) {
    this.sprites = createSkinSprites(choice.skin);
  }

  private drawCape(rig: Rig, scale: number) {
    if (this.choice.skin !== 'homelander') return;
    const { context } = this;
    const anchor = { x: rig.sh.x - rig.dir * 5 * scale, y: rig.sh.y + scale };
    let ux = rig.pel.x - rig.neck.x;
    let uy = rig.pel.y - rig.neck.y;
    const length = Math.hypot(ux, uy) || 1;
    ux /= length; uy /= length;
    const sideX = -rig.dir * uy;
    const sideY = rig.dir * ux;
    const points: Point[] = [anchor];
    for (let index = 1; index <= 7; index += 1) {
      points.push({
        x: anchor.x + ux * index * 19 * scale + sideX * (3 + index * 2.1) * scale,
        y: anchor.y + uy * index * 19 * scale + sideY * (3 + index * 2.1) * scale,
      });
    }
    context.save(); context.imageSmoothingEnabled = false;
    for (let index = 0; index < 7; index += 1) {
      const from = points[index]; const to = points[index + 1];
      const dx = to.x - from.x; const dy = to.y - from.y;
      const segmentLength = Math.hypot(dx, dy); const width = (20 + index * 2.7) * scale;
      context.save(); context.translate(from.x, from.y); context.rotate(Math.atan2(dy, dx) - Math.PI / 2);
      context.drawImage(this.capeTexture, 0, index * 7, 15, 7, -width * .16, -(index === 0 ? 1 : 2.6) * scale, width, segmentLength + (index === 6 ? 1 : 2.6) * scale + (index === 0 ? 1 : 2.6) * scale);
      context.restore();
    }
    context.restore();
  }

  draw(time: number, x: number, baseY: number, scale: number) {
    const rig = computeRig(poseAt(time), x, baseY, scale, -1);
    const { context, sprites } = this;
    context.imageSmoothingEnabled = false;
    drawPixelArm(context, rig, true, sprites, scale);
    drawPixelLeg(context, rig, true, sprites, scale);
    this.drawCape(rig, scale);
    drawSkinSegment(context, sprites.neck, rig.sh, rig.head, 14 * scale, 4 * scale, 8 * scale, rig.dir === 1);
    const chestEnd = pointBetween(rig.sh, rig.pel, .34);
    const abdomenEnd = pointBetween(rig.sh, rig.pel, .68);
    drawSkinSegment(context, sprites.chest, rig.sh, chestEnd, 38 * scale, 6 * scale, 6 * scale, rig.dir === 1);
    drawSkinSegment(context, sprites.abdomen, chestEnd, abdomenEnd, 35 * scale, 4 * scale, 4 * scale, rig.dir === 1);
    drawSkinSegment(context, sprites.pelvis, abdomenEnd, rig.pel, 35 * scale, 4 * scale, 6 * scale, rig.dir === 1);
    drawOutfitDetails(context, rig, this.choice.skin, scale);
    drawPixelLeg(context, rig, false, sprites, scale);

    if (this.headImage.complete && this.headImage.naturalWidth) {
      const headHeight = 52 * scale;
      const aspect = Math.max(.55, Math.min(1.35, this.headImage.naturalWidth / Math.max(1, this.headImage.naturalHeight)));
      const headWidth = headHeight * aspect;
      const angle = Math.atan2(rig.head.y - rig.neck.y, rig.head.x - rig.neck.x) + Math.PI / 2;
      context.save(); context.imageSmoothingEnabled = false; context.translate(rig.head.x, rig.head.y); context.rotate(angle);
      context.drawImage(this.headImage, -headWidth / 2, -headHeight * .60 - scale, headWidth, headHeight);
      context.restore();
    }
    drawPixelArm(context, rig, false, sprites, scale);
    drawOutfitDetails(context, rig, this.choice.skin, scale, 'arms');
  }
}
