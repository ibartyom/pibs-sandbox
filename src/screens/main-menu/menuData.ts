export interface MapCardData {
  title: string;
  description: string;
  locked?: boolean;
  ariaLabel?: string;
}

export const travinkiDescription = 'Травинки, земля и голубое небо. Это первая карта PIBS Sandbox — пока тут тихо и пусто, но мы это исправим. Осмотрись как следует: скоро здесь будет совсем не до прогулок';

export const mainMenuMaps: readonly MapCardData[] = [
  {
    title: 'Травинки',
    description: travinkiDescription,
  },
  {
    title: 'Скоро...',
    description: 'Мы пока работаем над этой штукой, так что следи за анонсами в нашем канале или приходи позже',
    locked: true,
    ariaLabel: 'Скоро',
  },
  {
    title: 'В Разработке!!!',
    description: 'Мы пока работаем над этой штукой, так что следи за анонсами в нашем канале или приходи позже',
    locked: true,
    ariaLabel: 'В разработке',
  },
];
