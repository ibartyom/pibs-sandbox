import { GameScreen } from '../screens/game/GameScreen';
import { MainMenuScreen } from '../screens/main-menu/MainMenuScreen';

const GAME_ROUTE = '#/game/depths';

/** App shell switches screens; game code and DOM UI never share a render tree. */
export class App {
  private cleanupScreen: (() => void) | null = null;
  private started = false;

  constructor(private readonly root: HTMLElement) {}

  start() {
    if (this.started) return;
    this.started = true;
    window.addEventListener('hashchange', this.renderRoute);
    this.renderRoute();
  }

  destroy() {
    this.started = false;
    window.removeEventListener('hashchange', this.renderRoute);
    this.cleanupScreen?.();
    this.cleanupScreen = null;
  }

  private readonly renderRoute = () => {
    this.cleanupScreen?.();
    this.cleanupScreen = null;

    if (window.location.hash === GAME_ROUTE) {
      this.cleanupScreen = new GameScreen(this.root).mount();
      return;
    }

    this.cleanupScreen = new MainMenuScreen(this.root, {
      onLaunchMap: () => this.openGame(),
    }).mount();
  };

  private openGame() {
    if (window.location.hash === GAME_ROUTE) {
      this.renderRoute();
      return;
    }
    window.location.hash = GAME_ROUTE;
  }
}
