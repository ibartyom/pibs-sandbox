import { FadeTransition } from '../phy6';
import { GameScreen } from '../screens/game/GameScreen';
import { MainMenuScreen } from '../screens/main-menu/MainMenuScreen';

/**
 * Жизненный цикл приложения: экраны сменяют друг друга внутри одной
 * страницы, как сцены в игре. Переход на карту — через затемнение phy6:
 * экран темнеет, меняется сцена, «загружается» карта, экран светлеет.
 */
export class App {
  private cleanup: (() => void) | null = null;
  private readonly transition: FadeTransition;
  private launchingMap = false;

  constructor(private readonly root: HTMLElement) {
    this.transition = new FadeTransition(root);
  }

  start() {
    this.mountMenu();
  }

  destroy() {
    this.cleanup?.();
    this.cleanup = null;
    this.transition.destroy();
  }

  private mountMenu(): void {
    this.cleanup?.();
    this.cleanup = new MainMenuScreen(this.root, {
      onPlayMap: () => void this.playFirstMap(),
    }).mount();
    // Экранная сцена заменила содержимое root — подложка затемнения
    // снова нужна поверх всего.
    this.transition.attach();
  }

  private async playFirstMap(): Promise<void> {
    if (this.launchingMap) return;
    this.launchingMap = true;
    try {
      await this.transition.transitionTo(() => {
        this.cleanup?.();
        this.cleanup = new GameScreen(this.root).mount();
      });
    } finally {
      this.launchingMap = false;
    }
  }
}
