import { GameRuntime } from '../../game/core/GameRuntime';
import { depthsMap } from '../../game/maps/depths/DepthsMap';

/** DOM adapter only. All map drawing lives under src/game. */
export class GameScreen {
  private runtime: GameRuntime | null = null;

  constructor(private readonly root: HTMLElement) {}

  mount(): () => void {
    this.root.replaceChildren();

    const screen = document.createElement('main');
    screen.className = 'game-screen';

    const canvas = document.createElement('canvas');
    canvas.className = 'game-world-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `Карта «${depthsMap.name}»`);

    screen.append(canvas);
    this.root.append(screen);

    this.runtime = new GameRuntime(canvas, depthsMap);
    this.runtime.start();

    return () => {
      this.runtime?.destroy();
      this.runtime = null;
      this.root.replaceChildren();
    };
  }
}
