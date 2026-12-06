import { createButton } from './Button';

export interface UiAlertOptions {
  title: string;
  message: string;
  confirmText?: string;
  closeOnBackdrop?: boolean;
}

export interface UiAlertHandle {
  closed: Promise<void>;
  close: () => void;
}

/**
 * Быстрый фирменный alert:
 *
 *   alerts.show({ title: 'Готово', message: 'Карта сохранена' });
 */
class AlertService {
  show(options: UiAlertOptions): UiAlertHandle {
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

    const layer = document.createElement('div');
    layer.className = 'ui-alert-layer';
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'true');

    const dialog = document.createElement('div');
    dialog.className = 'ui-alert ui-scrollbox';

    const titleId = `ui-alert-title-${crypto.randomUUID()}`;
    const title = document.createElement('h2');
    title.id = titleId;
    title.className = 'ui-alert__title';
    title.textContent = options.title;
    layer.setAttribute('aria-labelledby', titleId);

    const message = document.createElement('p');
    message.className = 'ui-alert__message';
    message.textContent = options.message;

    let resolveClosed!: () => void;
    const closed = new Promise<void>((resolve) => { resolveClosed = resolve; });
    let isClosing = false;

    const close = () => {
      if (isClosing) return;
      isClosing = true;
      layer.classList.remove('open');
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', onKeyDown);
      window.setTimeout(() => {
        layer.remove();
        previousFocus?.focus();
        resolveClosed();
      }, 180);
    };

    const confirm = createButton({
      label: options.confirmText ?? 'Понял',
      className: 'modal-confirm',
      onClick: close,
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter') close();
    };

    dialog.append(title, message, confirm);
    layer.append(dialog);
    layer.addEventListener('pointerdown', (event) => {
      if (event.target === layer && options.closeOnBackdrop !== false) close();
    });

    document.body.append(layer);
    document.body.classList.add('modal-open');
    window.addEventListener('keydown', onKeyDown);
    requestAnimationFrame(() => {
      layer.classList.add('open');
      confirm.focus();
    });

    return { closed, close };
  }
}

export const alerts = new AlertService();
