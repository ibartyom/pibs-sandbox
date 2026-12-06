import { loadMenuSceneAssets } from './assets';
import { CharacterRenderer } from './CharacterRenderer';
import { npcChoices } from './skinSprites';

interface RadioNote {
  x: number; y: number; age: number; life: number; speed: number;
  color: string; shape: 0 | 1; sway: number; seed: number;
}

interface SceneState {
  time: number;
  table: { x: number; baseY: number; topY: number; width: number; height: number; scale: number };
  radio: {
    x: number; y: number; width: number; height: number; velocityY: number;
    angle: number; settled: boolean; noteTimer: number; notes: RadioNote[];
  };
  person: { x: number; baseY: number; scale: number };
}

export interface MenuSceneHandle { destroy: () => void }

const noteColors = ['#e7a0a0', '#a8c4df', '#a6d3b0', '#d3b0dc', '#e6c789'] as const;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** Запускает точную canvas-сцену из утверждённого прототипа. */
export async function mountMenuScene(canvas: HTMLCanvasElement): Promise<MenuSceneHandle> {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D недоступен');

  const assets = await loadMenuSceneAssets();
  const choice = npcChoices[Math.floor(Math.random() * npcChoices.length)];
  const character = new CharacterRenderer(context, choice, assets[choice.face]);
  const state: SceneState = {
    time: 0,
    table: { x: 0, baseY: 0, topY: 0, width: 0, height: 0, scale: 1 },
    radio: {
      x: 0, y: 0, width: 0, height: 0, velocityY: 0,
      angle: -.04, settled: false, noteTimer: .18, notes: [],
    },
    person: { x: 0, baseY: 0, scale: 1 },
  };

  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let lastTime = performance.now();
  let frameId = 0;
  let destroyed = false;

  const readSafeInset = (name: '--safe-top' | '--safe-right' | '--safe-bottom' | '--safe-left') => {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name);
    return Number.parseFloat(value) || 0;
  };

  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    width = Math.max(1, bounds.width || window.innerWidth);
    height = Math.max(1, bounds.height || window.innerHeight);
    pixelRatio = .25;
    canvas.width = Math.max(1, Math.round(width * pixelRatio));
    canvas.height = Math.max(1, Math.round(height * pixelRatio));
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.imageSmoothingEnabled = false;

    const safeTop = readSafeInset('--safe-top');
    const safeRight = readSafeInset('--safe-right');
    const safeBottom = readSafeInset('--safe-bottom');
    const safeLeft = readSafeInset('--safe-left');
    const usableWidth = Math.max(1, width - safeLeft - safeRight);
    const usableHeight = Math.max(1, height - safeTop - safeBottom);
    const compactLandscape = usableWidth > usableHeight && usableHeight <= 620;
    const compactPortrait = usableHeight >= usableWidth && usableWidth <= 700;

    // The original minimum scales were desktop-sized. On a short phone they made the
    // character taller than the viewport. These branches preserve the proportions while
    // deriving every size from the actually safe part of the screen.
    let propScale = clamp(usableHeight / 710, .84, 1.16);
    let personScale = clamp(usableHeight / 340, 1.7, 2.42);
    if (compactLandscape) {
      propScale = clamp(usableHeight / 520, .45, .92);
      personScale = clamp(usableHeight / 260, .88, 1.85);
    } else if (compactPortrait) {
      propScale = clamp(usableWidth / 600, .48, .84);
      personScale = clamp(usableWidth / 300, 1, 1.7);
    }

    state.table.scale = propScale;
    state.table.width = (assets.table.naturalWidth || 276) * propScale;
    state.table.height = (assets.table.naturalHeight || 156) * propScale;
    state.table.x = safeLeft + usableWidth * .65;
    state.table.baseY = safeTop + usableHeight * .88;
    state.table.topY = state.table.baseY - state.table.height;

    state.radio.width = (assets.radio.naturalWidth || 188) * propScale * .98;
    state.radio.height = (assets.radio.naturalHeight || 116) * propScale * .98;
    state.radio.x = state.table.x + 5 * propScale;
    state.radio.y = state.table.topY - state.radio.height / 2 - 76 * propScale;
    state.radio.velocityY = 0;
    state.radio.angle = -.04;
    state.radio.settled = false;
    state.radio.noteTimer = .18;
    state.radio.notes = [];

    state.person.x = safeLeft + usableWidth * .85;
    state.person.baseY = state.table.baseY;
    state.person.scale = personScale;
  };

  const updateRadio = (delta: number) => {
    const radio = state.radio;
    if (!radio.settled) {
      radio.velocityY += 980 * delta;
      radio.y += radio.velocityY * delta;
      radio.angle *= Math.max(0, 1 - delta * 1.35);
      const contactY = state.table.topY - radio.height / 2;
      if (radio.y >= contactY) {
        radio.y = contactY;
        if (radio.velocityY > 65) radio.velocityY = -radio.velocityY * .16;
        else { radio.velocityY = 0; radio.settled = true; radio.angle = 0; }
        if (radio.velocityY < 18 && radio.velocityY > -18) {
          radio.velocityY = 0; radio.settled = true; radio.angle = 0;
        }
      }
    }

    if (radio.settled) {
      radio.noteTimer -= delta;
      if (radio.noteTimer <= 0) {
        radio.noteTimer += .22 + Math.random() * .24;
        const lane = Math.floor(Math.random() * 7) - 3;
        radio.notes.push({
          x: radio.x + lane * 8 * state.table.scale,
          y: radio.y - radio.height * .43,
          age: 0,
          life: 1.4 + Math.random() * .8,
          speed: 31 + Math.random() * 17,
          color: noteColors[Math.floor(Math.random() * noteColors.length)],
          shape: Math.random() < .5 ? 0 : 1,
          sway: Math.random() * 6.28,
          seed: Math.floor(Math.random() * 4096),
        });
      }
    }
    radio.notes.forEach((note) => {
      note.age += delta;
      note.y -= note.speed * delta * state.table.scale;
    });
    radio.notes = radio.notes.filter((note) => note.age < note.life).slice(-120);
  };

  const drawRadioNotes = () => {
    for (const note of state.radio.notes) {
      const x = Math.round((note.x + Math.sin(note.age * 2 + note.sway) * 4) / 2) * 2;
      const y = Math.round(note.y / 2) * 2;
      const parts = note.shape === 0
        ? [[0, 0, 5, 18], [-6, 13, 9, 6], [3, 0, 8, 5]]
        : [[0, 0, 5, 18], [12, -3, 5, 18], [0, -3, 17, 5], [-6, 13, 9, 6], [6, 10, 9, 6]];
      const dissolve = Math.max(0, 1 - (note.life - note.age) / .24);
      context.fillStyle = note.color;
      for (const [partX, partY, partWidth, partHeight] of parts) {
        if (!dissolve) {
          context.fillRect(x + partX, y + partY, partWidth, partHeight);
          continue;
        }
        for (let across = 0; across < partWidth; across += 2) for (let down = 0; down < partHeight; down += 2) {
          const ix = Math.floor((partX + across) / 2);
          const iy = Math.floor((partY + down) / 2);
          const parity = (ix + iy + note.seed) & 1;
          const randomish = Math.sin(ix * 37.17 + iy * 81.13 + note.seed) * 43758.5453;
          const order = parity * .5 + (randomish - Math.floor(randomish)) * .5;
          if (order >= dissolve) {
            context.fillRect(
              x + partX + across,
              y + partY + down,
              Math.min(2, partWidth - across),
              Math.min(2, partHeight - down),
            );
          }
        }
      }
    }
  };

  const draw = () => {
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#202020';
    context.fillRect(0, 0, width, height);
    context.imageSmoothingEnabled = false;

    const table = state.table;
    const radio = state.radio;
    context.drawImage(assets.table, table.x - table.width / 2, table.baseY - table.height, table.width, table.height);
    context.save();
    context.translate(radio.x, radio.y);
    context.rotate(radio.angle);
    context.drawImage(assets.radio, -radio.width / 2, -radio.height / 2, radio.width, radio.height);
    context.restore();
    drawRadioNotes();
    character.draw(state.time, state.person.x, state.person.baseY, state.person.scale);
  };

  const frame = (timestamp: number) => {
    if (destroyed) return;
    const delta = Math.min(.033, Math.max(0, (timestamp - lastTime) / 1000));
    lastTime = timestamp;
    state.time += delta;
    updateRadio(delta);
    draw();
    frameId = requestAnimationFrame(frame);
  };

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  window.visualViewport?.addEventListener('resize', resize);
  resize();
  frameId = requestAnimationFrame(frame);

  return {
    destroy: () => {
      destroyed = true;
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
      window.visualViewport?.removeEventListener('resize', resize);
    },
  };
}
