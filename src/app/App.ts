import { MainMenuScreen } from '../screens/main-menu/MainMenuScreen';

export class App {
  private cleanup: (() => void) | null = null;

  constructor(private readonly root: HTMLElement) {}

  start() {
    this.cleanup?.();
    this.cleanup = new MainMenuScreen(this.root).mount();
  }

  destroy() {
    this.cleanup?.();
    this.cleanup = null;
  }
}
