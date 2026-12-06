import type { MapCardData } from './menuData';

const lockIcon = `
  <svg viewBox="0 0 24 24" width="25" height="25" fill="none" aria-hidden="true">
    <rect x="5" y="10" width="14" height="11" stroke="currentColor" stroke-width="1.7"/>
    <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="1.7"/>
  </svg>`;

export function createMapCard(data: MapCardData): HTMLElement {
  const card = document.createElement('article');
  card.className = `map-card${data.locked ? ' locked' : ''}`;
  if (data.ariaLabel) card.setAttribute('aria-label', data.ariaLabel);

  const thumb = document.createElement('div');
  thumb.className = 'map-card-thumb';
  thumb.setAttribute('aria-hidden', 'true');
  if (data.locked) thumb.innerHTML = lockIcon;

  const copy = document.createElement('div');
  copy.className = 'map-card-copy';

  const title = document.createElement('h2');
  title.className = 'map-card-title';
  title.textContent = data.title;

  const description = document.createElement('p');
  description.className = 'map-card-desc';
  description.textContent = data.description;

  copy.append(title, description);
  card.append(thumb, copy);
  return card;
}
