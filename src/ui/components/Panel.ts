export interface UiPanelOptions {
  side?: 'left' | 'right';
  className?: string;
  ariaLabel?: string;
  tag?: 'aside' | 'section' | 'div';
}

/** Создаёт полупрозрачную панель с утверждёнными цветом и blur. */
export function createPanel(options: UiPanelOptions = {}): HTMLElement {
  const panel = document.createElement(options.tag ?? 'aside');
  panel.className = [
    'ui-panel',
    options.side ? `ui-panel--${options.side}` : '',
    options.className ?? '',
  ].filter(Boolean).join(' ');

  if (options.ariaLabel) panel.setAttribute('aria-label', options.ariaLabel);
  return panel;
}
