export type MenuSceneAssetName = 'patrick' | 'patriot' | 'walt' | 'table' | 'radio';
export type MenuSceneAssets = Record<MenuSceneAssetName, HTMLImageElement>;

const urls: Record<MenuSceneAssetName, string> = {
  patrick: '/assets/menu-scene/patrick.png',
  patriot: '/assets/menu-scene/patriot.png',
  walt: '/assets/menu-scene/walt.png',
  table: '/assets/menu-scene/table.png',
  radio: '/assets/menu-scene/radio.png',
};

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Не удалось загрузить изображение: ${source}`));
    image.src = source;
  });
}

export async function loadMenuSceneAssets(): Promise<MenuSceneAssets> {
  const entries = await Promise.all(
    Object.entries(urls).map(async ([name, source]) => [name, await loadImage(source)] as const),
  );
  return Object.fromEntries(entries) as MenuSceneAssets;
}
