export interface MapCardData {
  title: string;
  description: string;
  locked?: boolean;
  ariaLabel?: string;
}

export const arenaDescription = 'Выходи на арену и устрой такой беспредел, чтобы трибуны взорвались от восторга! Зрители уже на местах, да и бойцы не прочь помять друг другу кабины, уф! Спокойно отсюда уже точно никто не уйдет. Кстати, между нами девочками, это первая карта в PIBS Sandbox, так что покажи всем, на что способен';

export const mainMenuMaps: readonly MapCardData[] = [
  {
    title: 'Арена',
    description: arenaDescription,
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
