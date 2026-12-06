import { mountMenuScene, type MenuSceneHandle } from '../../features/menu-scene/MenuScene';
import { alerts, createButton, createPanel } from '@ui';
import { attachMapListLayout } from './MapListLayout';
import { createMapCard } from './MapCard';
import { travinkiDescription, mainMenuMaps } from './menuData';
import { createSocialDock } from './SocialDock';
import { mapThumbnailUrl, travinkiMap } from '../../phy6';

const backIcon = `
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M19 12H5M5 12L12 5M5 12L12 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"/>
  </svg>`;

const favoriteIcon = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m12 2.8 2.85 5.78 6.38.93-4.62 4.5 1.09 6.36L12 17.36l-5.7 3 1.09-6.36-4.62-4.5 6.38-.93L12 2.8Z"/>
  </svg>`;

const verifiedIcon = `
  <svg viewBox="0 0 16 16" width="15" height="15" aria-label="Подтверждённый автор" role="img">
    <circle cx="8" cy="8" r="7" fill="currentColor"/>
    <path d="m4.5 8.1 2.2 2.1 4.7-4.7" fill="none" stroke="#202020" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="miter"/>
  </svg>`;

export class MainMenuScreen {
  private closeTimer: number | null = null;
  private scene: MenuSceneHandle | null = null;
  private destroyed = false;
  private cleanupLayout: (() => void) | null = null;
  private cleanupSocial: (() => void) | null = null;

  constructor(
    private readonly root: HTMLElement,
    private readonly options: { onPlayMap?: () => void } = {},
  ) {}

  mount() {
    this.root.replaceChildren();

    const stage = document.createElement('main');
    stage.id = 'menuStage';
    stage.className = 'menu-stage';

    const canvas = document.createElement('canvas');
    canvas.id = 'sceneCanvas';
    canvas.className = 'scene-canvas';
    canvas.setAttribute('aria-hidden', 'true');

    const leftPanel = this.createMainPanel();
    const mapList = document.createElement('section');
    mapList.className = 'map-list ui-scrollbox';
    mapList.setAttribute('aria-label', 'Выбор карты');
    mainMenuMaps.forEach((map) => mapList.append(createMapCard(map)));

    const playPanel = this.createPlayPanel();
    const sessionId = document.createElement('div');
    sessionId.id = 'sessionId';
    sessionId.className = 'session-id';
    sessionId.textContent = `ID: ${this.createSessionId()}`;

    const social = createSocialDock();
    this.cleanupSocial = social.destroy;
    stage.append(canvas, leftPanel.element, mapList, playPanel.element, sessionId, social.element);

    const backButton = createButton({
      label: 'Назад',
      className: 'back-button',
      ariaLabel: 'Назад',
    });
    backButton.innerHTML = `${backIcon}<span>Назад</span>`;

    this.root.append(stage, backButton);
    this.truncateFirstDescription(mapList);
    this.showMapThumbnails(mapList, playPanel.element);
    this.cleanupLayout = attachMapListLayout({ mapList, playPanel: playPanel.element, backButton });

    const openMapSelection = () => {
      if (this.closeTimer !== null) window.clearTimeout(this.closeTimer);
      this.closeTimer = null;
      stage.classList.remove('closing');
      stage.classList.add('playing');
    };
    const closeMapSelection = () => {
      if (!stage.classList.contains('playing')) return;
      stage.classList.add('closing');
      stage.classList.remove('playing');
      if (this.closeTimer !== null) window.clearTimeout(this.closeTimer);
      this.closeTimer = window.setTimeout(() => {
        stage.classList.remove('closing');
        stage.classList.add('menu-returned');
        this.closeTimer = null;
      }, 240);
    };
    leftPanel.playButton.addEventListener('click', openMapSelection);
    backButton.addEventListener('click', closeMapSelection);

    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || document.querySelector('.ui-alert-layer.open')) return;
      closeMapSelection();
    };
    document.addEventListener('keydown', onEscape);

    playPanel.favoriteButton.addEventListener('click', () => {
      const selected = playPanel.favoriteButton.getAttribute('aria-pressed') === 'true';
      playPanel.favoriteButton.setAttribute('aria-pressed', String(!selected));
      playPanel.favoriteButton.setAttribute('aria-label', selected ? 'Добавить в избранное' : 'Убрать из избранного');
    });

    void mountMenuScene(canvas)
      .then((scene) => {
        if (this.destroyed) scene.destroy();
        else this.scene = scene;
      })
      .catch((error: unknown) => console.error('Не удалось запустить сцену главного меню', error));

    return () => {
      document.removeEventListener('keydown', onEscape);
      leftPanel.playButton.removeEventListener('click', openMapSelection);
      backButton.removeEventListener('click', closeMapSelection);
      this.destroy();
    };
  }

  private createMainPanel(): { element: HTMLElement; playButton: HTMLButtonElement } {
    const panel = createPanel({ side: 'left', className: 'left-panel' });
    const content = document.createElement('section');
    content.className = 'menu-content';
    content.setAttribute('aria-label', 'Главное меню');

    const brand = document.createElement('div');
    brand.className = 'brand-block';
    const title = document.createElement('h1');
    title.className = 'game-title';
    title.textContent = 'PIBS Sandbox';
    const build = document.createElement('div');
    build.className = 'build-label';
    build.textContent = 'Билд 0.0.1.2_7804';
    brand.append(title, build);

    const nav = document.createElement('nav');
    nav.className = 'menu-buttons';
    nav.setAttribute('aria-label', 'Главное меню');
    const playButton = createButton({ label: 'Играть', className: 'menu-button play' });
    const comingSoon = () => alerts.show({
      title: 'В разработке!!!',
      message: 'Мы пока работаем над этой штукой, так что следи за анонсами в нашем канале или приходи позже',
      confirmText: 'Понял',
    });
    const optionsButton = createButton({
      label: 'Опции', variant: 'muted', className: 'menu-button disabled-look', onClick: comingSoon,
    });
    const campaignButton = createButton({
      label: 'Кампания', variant: 'muted', className: 'menu-button disabled-look', onClick: comingSoon,
    });
    nav.append(playButton, optionsButton, campaignButton);
    content.append(brand, nav);
    panel.append(content);
    return { element: panel, playButton };
  }

  private createPlayPanel(): {
    element: HTMLElement;
    favoriteButton: HTMLButtonElement;
    launchButton: HTMLButtonElement;
  } {
    const panel = createPanel({ side: 'right', className: 'play-panel', ariaLabel: 'Выбранная карта' });
    const preview = document.createElement('div');
    preview.className = 'map-preview';
    preview.setAttribute('role', 'img');
    preview.setAttribute('aria-label', 'Вид карты «Травинки»');

    const title = document.createElement('h2');
    title.className = 'selected-map-title';
    title.textContent = 'Травинки';

    const author = document.createElement('a');
    author.className = 'map-author';
    author.href = '#';
    author.innerHTML = `от PIBS ${verifiedIcon}`;
    author.addEventListener('click', (event) => event.preventDefault());

    const description = document.createElement('p');
    description.className = 'selected-map-desc ui-scrollbox';
    description.textContent = travinkiDescription;

    const actions = document.createElement('div');
    actions.className = 'play-actions';
    actions.setAttribute('aria-label', 'Действия с картой');
    const launchButton = createButton({
      label: 'Играть на карте',
      className: 'launch-map-button',
      onClick: () => this.options.onPlayMap?.(),
    });
    const favoriteButton = document.createElement('button');
    favoriteButton.type = 'button';
    favoriteButton.className = 'favorite-map-button';
    favoriteButton.setAttribute('aria-label', 'Добавить в избранное');
    favoriteButton.setAttribute('aria-pressed', 'false');
    favoriteButton.innerHTML = favoriteIcon;
    actions.append(launchButton, favoriteButton);

    panel.append(preview, title, author, description, actions);
    return { element: panel, favoriteButton, launchButton };
  }

  /**
   * Статичная миниатюра карты в обоих окошках — карточке и панели выбора.
   * Заглушка с миганием остаётся, пока картинка не готова.
   */
  private showMapThumbnails(mapList: HTMLElement, playPanel: HTMLElement) {
    const targets = [
      mapList.querySelector<HTMLElement>('.map-card-thumb'),
      playPanel.querySelector<HTMLElement>('.map-preview'),
    ].filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;

    mapThumbnailUrl(travinkiMap)
      .then((url) => {
        if (this.destroyed) return;
        for (const target of targets) {
          target.style.backgroundImage = `url("${url}")`;
          target.classList.add('has-thumbnail');
        }
      })
      .catch((error: unknown) => console.error('Не удалось построить миниатюру карты', error));
  }

  private truncateFirstDescription(mapList: HTMLElement) {
    const description = mapList.querySelector<HTMLElement>('.map-card-desc');
    if (!description) return;
    const full = description.textContent?.trim() ?? '';
    if (full.length <= 118) return;
    description.textContent = `${full.slice(0, 118).trimEnd()}…`;
    description.title = full;
  }

  private createSessionId(): string {
    const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    return Array.from({ length: 10 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
  }

  private destroy() {
    this.destroyed = true;
    if (this.closeTimer !== null) window.clearTimeout(this.closeTimer);
    this.cleanupLayout?.();
    this.cleanupSocial?.();
    this.scene?.destroy();
    this.root.replaceChildren();
  }
}
