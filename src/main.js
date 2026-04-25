import { Engine } from './core/Engine';
import { Color } from './framework/Color';
import { htmlManager } from './snake/htmlManager';
import { RootEntityController } from './snake/RootEntityController';

const DEFAULT_FPS = 10;

const snakeGameEngine = new Engine(RootEntityController, 'game-root', DEFAULT_FPS);

Color.snakeColor = '#f7f7f9';
Color.powerUpColor = '#eacc81';
Color.fontColor = '#f7f7f9';

htmlManager.initialize();

snakeGameEngine.onInitialized = () => {
  htmlManager.applySettingsToGame();
};

snakeGameEngine.initialize();