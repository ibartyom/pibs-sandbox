import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/500.css';
import './styles/tokens.css';
import './styles/base.css';
import './ui/styles/panel.css';
import './ui/styles/button.css';
import './ui/styles/alert.css';
import './screens/main-menu/main-menu.css';
import './screens/main-menu/menu-hud.css';
import './screens/main-menu/social-dock.css';
import './screens/main-menu/responsive.css';
import './screens/game/game.css';
import './phy6/transitions/fade.css';
import { App } from './app/App';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Корневой элемент #app не найден');

new App(root).start();
