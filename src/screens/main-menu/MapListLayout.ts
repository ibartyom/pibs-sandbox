export interface MapListLayoutElements {
  mapList: HTMLElement;
  playPanel: HTMLElement;
  backButton: HTMLElement;
}

/** Повторяет геометрию карточек и свободной центральной полосы из прототипа. */
export function attachMapListLayout(elements: MapListLayoutElements): () => void {
  const { mapList, playPanel, backButton } = elements;

  const syncCardGeometry = () => {
    const sampleThumb = mapList.querySelector<HTMLElement>('.map-card:not(.locked) .map-card-thumb');
    if (!sampleThumb) return;
    const thumbWidth = sampleThumb.getBoundingClientRect().width;
    if (thumbWidth < 1) return;
    const thumbHeight = Math.round(thumbWidth * 9 / 16);

    mapList.querySelectorAll<HTMLElement>('.map-card').forEach((card) => {
      const thumb = card.querySelector<HTMLElement>('.map-card-thumb');
      if (thumb) thumb.style.height = `${thumbHeight}px`;
      const copy = card.querySelector<HTMLElement>('.map-card-copy');
      if (!copy) return;
      copy.style.height = `${thumbHeight}px`;

      const title = copy.querySelector<HTMLElement>('.map-card-title');
      const description = copy.querySelector<HTMLElement>('.map-card-desc');
      if (!title || !description) return;
      const lineHeight = Number.parseFloat(getComputedStyle(description).lineHeight) || 18;
      const titleHeight = title.getBoundingClientRect().height;
      const descriptionGap = Number.parseFloat(getComputedStyle(description).marginTop) || 0;
      const available = Math.max(lineHeight, thumbHeight - titleHeight - descriptionGap);
      const lines = Math.max(1, Math.min(4, Math.floor(available / lineHeight)));
      description.style.webkitLineClamp = String(lines);
    });
  };

  const update = () => {
    const backEdge = backButton.getBoundingClientRect().right;
    const panelLeft = window.innerWidth - playPanel.offsetWidth;
    const freeWidth = Math.max(0, panelLeft - backEdge);
    const gutter = freeWidth * .10;
    mapList.style.left = `${backEdge + gutter}px`;
    mapList.style.width = `${Math.max(0, freeWidth - gutter * 2)}px`;
    requestAnimationFrame(syncCardGeometry);
  };

  update();
  window.addEventListener('resize', update);
  void document.fonts?.ready.then(update);

  return () => window.removeEventListener('resize', update);
}
