export type UiButtonVariant = 'default' | 'muted';

export interface UiButtonOptions {
  label: string;
  variant?: UiButtonVariant;
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
  onClick?: (event: MouseEvent) => void;
}

/** Создаёт фирменную текстовую кнопку без подложки. */
export function createButton(options: UiButtonOptions): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = [
    'ui-button',
    options.variant === 'muted' ? 'ui-button--muted' : '',
    options.className ?? '',
  ].filter(Boolean).join(' ');
  button.textContent = options.label;
  button.disabled = options.disabled ?? false;

  if (options.ariaLabel) button.setAttribute('aria-label', options.ariaLabel);
  if (options.onClick) button.addEventListener('click', options.onClick);

  return button;
}
