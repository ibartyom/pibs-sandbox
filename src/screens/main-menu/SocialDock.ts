const tiktokIcon = `
  <svg viewBox="0 0 16 16" role="img" aria-hidden="true" shape-rendering="crispEdges">
    <path fill="#25F4EE" d="M9 1h4v2h1v2h2v3h-3V6h-2v6h-2v2H7v1H4v-1H2v-3h2v-1h2v1h1v-1h2V1z"/>
    <path fill="#FE2C55" d="M8 1h4v2h1v2h2v3h-3V6h-2v6h-2v2H6v1H3v-1H1v-3h2v-1h2v1h1v-1h2V1z"/>
    <path fill="#FFFFFF" d="M9 1h2v2h1v2h2v2h-3V6h-2v6H7v2H5v1H3v-3h2v-1h2v-1h2V1z"/>
  </svg>`;

const telegramIcon = `
  <svg viewBox="0 0 16 16" role="img" aria-hidden="true" shape-rendering="crispEdges">
    <path fill="#FFFFFF" d="M1 7 15 1 12 15 9 12 7 14 6 11 5 9 2 8 1 7Zm5 1 1 3 2-3 3-4-6 4Z"/>
    <path fill="#BFEAFF" d="M6 8 12 4 8 9 7 11 6 8Z"/>
  </svg>`;

function createSocialItem(kind: 'tiktok' | 'telegram', icon: string): HTMLElement {
  const item = document.createElement('div');
  item.className = `social-item social-${kind}`;
  item.dataset.socialItem = '';

  const label = document.createElement('span');
  label.className = 'social-label';
  label.setAttribute('aria-hidden', 'true');
  label.textContent = 'Узнать больше об акции';

  const trigger = document.createElement('button');
  trigger.className = 'social-icon-button';
  trigger.type = 'button';
  trigger.setAttribute('aria-label', `${kind === 'tiktok' ? 'TikTok' : 'Telegram'}: узнать больше об акции`);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.innerHTML = icon;

  item.append(label, trigger);
  return item;
}

/** Создаёт и подключает док социальных кнопок из прототипа. */
export function createSocialDock(): { element: HTMLElement; destroy: () => void } {
  const dock = document.createElement('div');
  dock.id = 'socialDock';
  dock.className = 'social-dock';
  dock.setAttribute('aria-label', 'Социальные сети');
  dock.append(
    createSocialItem('tiktok', tiktokIcon),
    createSocialItem('telegram', telegramIcon),
  );

  // Растеризация при 16×16 сохраняет жёсткие пиксельные края при масштабировании.
  dock.querySelectorAll<SVGElement>('.social-icon-button svg').forEach((svg) => {
    const source = svg.cloneNode(true) as SVGElement;
    source.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    source.setAttribute('width', '16');
    source.setAttribute('height', '16');
    const markup = new XMLSerializer().serializeToString(source);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 16;
      canvas.height = 16;
      canvas.className = 'social-pixel-icon';
      canvas.setAttribute('aria-hidden', 'true');
      const context = canvas.getContext('2d');
      if (!context) return;
      context.imageSmoothingEnabled = false;
      context.drawImage(image, 0, 0, 16, 16);
      svg.replaceWith(canvas);
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  });

  const items = Array.from(dock.querySelectorAll<HTMLElement>('[data-social-item]'));
  const setOpen = (item: HTMLElement, open: boolean) => {
    if (open) {
      items.forEach((other) => {
        if (other === item) return;
        other.classList.remove('is-open');
        other.querySelector('.social-icon-button')?.setAttribute('aria-expanded', 'false');
      });
    }
    item.classList.toggle('is-open', open);
    item.querySelector('.social-icon-button')?.setAttribute('aria-expanded', String(open));
  };

  items.forEach((item) => {
    item.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') setOpen(item, true);
    });
    item.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse') setOpen(item, false);
    });
    item.addEventListener('focusin', () => setOpen(item, true));
    item.addEventListener('focusout', (event) => {
      if (!item.contains(event.relatedTarget as Node | null)) setOpen(item, false);
    });
    item.querySelector('.social-icon-button')?.addEventListener('click', () => setOpen(item, true));
  });

  const closeOutside = (event: PointerEvent) => {
    if (!dock.contains(event.target as Node)) items.forEach((item) => setOpen(item, false));
  };
  document.addEventListener('pointerdown', closeOutside);

  return {
    element: dock,
    destroy: () => document.removeEventListener('pointerdown', closeOutside),
  };
}
