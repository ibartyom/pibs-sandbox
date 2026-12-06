export interface MapCardData {
  title: string;
  description: string;
  locked?: boolean;
  ariaLabel?: string;
}

export const depthsDescription = 'Холодный зал, спрятанный глубоко под землёй. Чёрно-белый кафель уходит в темноту, а над пустой площадкой провисают тяжёлые цепи. Здесь нет дверей, трибун и правил — только простор для экспериментов.';

export const mainMenuMaps: readonly MapCardData[] = [
  {
    title: 'Глубина',
    description: depthsDescription,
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
