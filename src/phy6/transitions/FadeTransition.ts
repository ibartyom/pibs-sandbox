export interface FadeTransitionOptions {
  /** Затемнение в чёрный перед сменой экрана, мс. */
  fadeOutMs?: number;
  /** Пауза в чёрном, пока «загружается» следующий экран, мс. */
  holdMs?: number;
  /** Растемнение уже на новом экране, мс. */
  fadeInMs?: number;
}

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/**
 * Переход между экранами «как в игре»: чёрная подложка на весь экран,
 * без навигации браузера и перезагрузки страницы.
 *
 * Подложка живёт на хосте (по умолчанию — body), поэтому переживает смену
 * экранов внутри приложения. После того как экран сменил содержимое хоста,
 * вызывайте attach(), чтобы подложка снова оказалась поверх всего.
 */
export class FadeTransition {
  private readonly overlay: HTMLDivElement;
  private running = false;
  private destroyed = false;

  constructor(
    private readonly host: HTMLElement = document.body,
    private readonly defaults: Required<FadeTransitionOptions> = {
      fadeOutMs: 320,
      holdMs: 280,
      fadeInMs: 380,
    },
  ) {
    this.overlay = document.createElement('div');
    this.overlay.className = 'phy6-fade-overlay';
    this.overlay.setAttribute('aria-hidden', 'true');
    this.attach();
  }

  /** Поднимает подложку поверх содержимого хоста (повторно — безопасно). */
  attach(): void {
    this.host.append(this.overlay);
  }

  /**
   * Затемниться → выполнить действие (обычно смену экрана) → подождать →
   * растемниться. Повторный вызов во время перехода игнорируется.
   */
  async transitionTo(
    action: () => void | Promise<void>,
    options: FadeTransitionOptions = {},
  ): Promise<void> {
    if (this.running || this.destroyed) return;
    this.running = true;
    const fadeOutMs = options.fadeOutMs ?? this.defaults.fadeOutMs;
    const holdMs = options.holdMs ?? this.defaults.holdMs;
    const fadeInMs = options.fadeInMs ?? this.defaults.fadeInMs;

    try {
      await this.setOpacity(1, fadeOutMs);
      if (this.destroyed) return;

      await action();
      this.attach();
      if (this.destroyed) return;

      await sleep(holdMs);
      if (this.destroyed) return;

      await this.setOpacity(0, fadeInMs);
    } finally {
      this.running = false;
      if (!this.destroyed) this.overlay.classList.remove('is-active');
    }
  }

  destroy(): void {
    this.destroyed = true;
    this.overlay.remove();
  }

  private async setOpacity(value: 0 | 1, durationMs: number): Promise<void> {
    if (value === 1) this.overlay.classList.add('is-active');
    this.overlay.style.transitionDuration = `${durationMs}ms`;
    // Следующий кадр — чтобы браузер успел применить длительность перехода.
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    this.overlay.style.opacity = String(value);
    await sleep(durationMs);
  }
}
