# PIBS Sandbox

Основа проекта и fast UI для 2D-игры. Первый экран — точный перенос утверждённого
прототипа главного меню: полупрозрачные панели, текстовые кнопки без подложки и
фирменные алерты.

## Запуск

```bash
npm install
npm run dev
```

Проверка production-сборки:

```bash
npm run build
```

## Структура

```text
public/
  assets/menu-scene/       PNG из утверждённого прототипа
src/
  app/                     запуск и жизненный цикл приложения
  features/
    menu-scene/            независимая фоновая canvas-сцена меню
  screens/
    main-menu/             экран, данные, карточки и экранные стили
  styles/
    tokens.css             цвета, прозрачность, blur, размеры и шрифты
    base.css               глобальный reset и базовая сцена
  ui/
    components/
      Alert.ts              программные алерты
      Button.ts             текстовые кнопки без подложки
      Panel.ts              полупрозрачные панели
    styles/                 стили только общих UI-компонентов
    index.ts                публичный API fast UI
  main.ts                  точка входа и порядок подключения стилей
```

Игровую физику, NPC, карты и прочие будущие системы добавляем отдельными
`features`, не раздувая UI и экраны.

## Fast UI

В проекте настроен короткий импорт `@ui`.

### Кнопка без подложки

```ts
import { createButton } from '@ui';

const saveButton = createButton({
  label: 'Сохранить',
  onClick: saveGame,
});
```

Приглушённый вариант:

```ts
createButton({ label: 'Скоро', variant: 'muted' });
```

### Правая панель

```ts
import { createPanel } from '@ui';

const panel = createPanel({
  side: 'right',
  ariaLabel: 'Настройки объекта',
});
panel.append(saveButton);
```

Цвет `rgba(0, 0, 0, .7)` и blur `5px` задаются один раз в
`src/styles/tokens.css` через `--panel` и `--panel-blur`.

### Алерт

```ts
import { alerts } from '@ui';

alerts.show({
  title: 'В разработке!!!',
  message: 'Мы пока работаем над этой штукой',
  confirmText: 'Понял',
});
```

Если нужно дождаться закрытия:

```ts
await alerts.show({ title: 'Готово', message: 'Карта сохранена' }).closed;
```

Алерт сам создаёт DOM, анимацию, затемнение, обработку `Escape`, возврат фокуса
и удаляет себя после закрытия.

## Адаптивность и safe area

- `viewport-fit=cover` рисует фон до физических краёв телефона без серых полос.
- Переменные `--safe-top/right/bottom/left` в `tokens.css` защищают элементы от
  Dynamic Island, вырезов камер и нижнего индикатора iPhone.
- Desktop и tablet сохраняют исходную композицию.
- Короткий landscape-экран сохраняет боковые панели, но масштабирует UI по высоте.
- На узком portrait-экране список карт становится горизонтальным, а правая панель
  превращается в нижнюю — иначе текст пришлось бы делать нечитаемым.
- Класс `.ui-scrollbox` добавляет аккуратный компактный скролл длинному содержимому.

Новые фиксированные элементы размещаем через safe area, например:

```css
right: calc(20px + var(--safe-right));
bottom: calc(20px + var(--safe-bottom));
```
