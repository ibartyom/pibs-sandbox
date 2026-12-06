import { Engine, travinkiMap } from '../../phy6';

/**
 * Игровой экран — только DOM-обёртка вокруг canvas.
 * Всю отрисовку и слои карты ведёт движок phy6 (см. src/phy6).
 * Выхода обратно в меню пока нет — он появится позже.
 */
export class GameScreen {
  private engine: Engine | null = null;

  constructor(private readonly root: HTMLElement) {}

  mount(): () => void {
    this.root.replaceChildren();

    const screen = document.createElement('main');
    screen.className = 'game-screen';

    const canvas = document.createElement('canvas');
    canvas.className = 'game-world-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `Карта «${travinkiMap.name}»`);

    screen.append(canvas);
    this.root.append(screen);

    this.engine = new Engine(canvas, travinkiMap);
    this.engine.start();

    return () => {
      this.engine?.destroy();
      this.engine = null;
      this.root.replaceChildren();
    };
  }
}
