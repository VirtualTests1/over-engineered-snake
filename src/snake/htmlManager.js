import { shared } from '../core/shared';
import { scoreManager } from './scoreManager';
import { Color } from '../framework/Color';

const STORAGE_KEYS = {
  BG_COLOR: 'snake_bgColor',
  OBSTACLE_COUNT: 'snake_obstacleCount',
  FPS: 'snake_fps',
};

const DEFAULT_SETTINGS = {
  bgColor: '#2b0719',
  obstacleCount: 0,
  fps: 10,
};

class HTMLManager {}

HTMLManager.prototype.initialize = function () {
  this.gameScoresEl = document.getElementById('game-dash-scores');

  this.gameStatusEl = {
    paused: document.getElementById('game-dash-status-paused'),
    gameOver: document.getElementById('game-dash-status-game-over'),
  };

  this.gameInstructionsEl = {
    startGame: document.getElementById('game-dash-instructions-start-game'),
    playGame: document.getElementById('game-dash-instructions-play-game'),
  };

  this.obstacleInput = document.getElementById('obstacle-input');
  this.speedInput = document.getElementById('speed-input');

  this.hsbSquare = document.getElementById('hsb-square');
  this.hsbCursor = document.getElementById('hsb-cursor');
  this.hueSlider = document.getElementById('hue-slider');
  this.hueThumb = document.getElementById('hue-thumb');
  this.colorPreview = document.getElementById('color-preview');
  this.hexInput = document.getElementById('hex-input');

  this.currentHue = 0;
  this.currentSaturation = 50;
  this.currentBrightness = 50;
  this.isDraggingSquare = false;
  this.isDraggingHue = false;

  this._loadSettingsFromStorage();
  this._setupEventListeners();
  this._initializeColorPicker();
  this._updateColors();
};

HTMLManager.prototype._loadSettingsFromStorage = function () {
  try {
    const savedBgColor = localStorage.getItem(STORAGE_KEYS.BG_COLOR);
    const savedObstacleCount = localStorage.getItem(STORAGE_KEYS.OBSTACLE_COUNT);
    const savedFps = localStorage.getItem(STORAGE_KEYS.FPS);

    if (savedBgColor !== null && this._isValidHex(savedBgColor)) {
      Color.bgColor = savedBgColor;
    } else {
      Color.bgColor = DEFAULT_SETTINGS.bgColor;
    }

    if (savedObstacleCount !== null) {
      const count = parseInt(savedObstacleCount);
      if (!isNaN(count) && count >= 0) {
        if (this.obstacleInput) {
          this.obstacleInput.value = count;
        }
      }
    } else {
      if (this.obstacleInput) {
        this.obstacleInput.value = DEFAULT_SETTINGS.obstacleCount;
      }
    }

    if (savedFps !== null) {
      const fps = parseInt(savedFps);
      if (!isNaN(fps) && fps >= 1) {
        if (this.speedInput) {
          this.speedInput.value = fps;
        }
      }
    } else {
      if (this.speedInput) {
        this.speedInput.value = DEFAULT_SETTINGS.fps;
      }
    }
  } catch (e) {
    console.warn('Failed to load settings from storage:', e);
  }
};

HTMLManager.prototype._saveSettingToStorage = function (key, value) {
  try {
    localStorage.setItem(key, value.toString());
  } catch (e) {
    console.warn('Failed to save setting to storage:', e);
  }
};

HTMLManager.prototype.applySettingsToGame = function () {
  if (shared.engine) {
    const fps = parseInt(this.speedInput?.value) || DEFAULT_SETTINGS.fps;
    shared.engine.setFPS(fps);
  }

  if (shared.engine && shared.engine.rootEntityController) {
    const obstacleCount = parseInt(this.obstacleInput?.value) || DEFAULT_SETTINGS.obstacleCount;
    shared.engine.rootEntityController.setObstacleCount(obstacleCount);
  }
};

HTMLManager.prototype._setupEventListeners = function () {
  if (this.obstacleInput) {
    this.obstacleInput.addEventListener('input', (event) => {
      let value = parseInt(event.target.value);
      if (isNaN(value) || value < 0) {
        value = 0;
        event.target.value = 0;
      }
      this._setObstacleCount(value);
      this._saveSettingToStorage(STORAGE_KEYS.OBSTACLE_COUNT, value);
    });

    this.obstacleInput.addEventListener('blur', (event) => {
      let value = parseInt(event.target.value);
      if (isNaN(value) || value < 0) {
        value = 0;
        event.target.value = 0;
      }
    });
  }

  if (this.speedInput) {
    this.speedInput.addEventListener('input', (event) => {
      let value = parseInt(event.target.value);
      if (isNaN(value) || value < 1) {
        value = 1;
        event.target.value = 1;
      }
      this._setGameSpeed(value);
      this._saveSettingToStorage(STORAGE_KEYS.FPS, value);
    });

    this.speedInput.addEventListener('blur', (event) => {
      let value = parseInt(event.target.value);
      if (isNaN(value) || value < 1) {
        value = 1;
        event.target.value = 1;
      }
    });
  }

  if (this.hsbSquare) {
    this.hsbSquare.addEventListener('mousedown', (event) => {
      this.isDraggingSquare = true;
      this._handleSquareClick(event);
    });

    document.addEventListener('mousemove', (event) => {
      if (this.isDraggingSquare) {
        this._handleSquareClick(event);
      }
    });

    document.addEventListener('mouseup', () => {
      this.isDraggingSquare = false;
    });
  }

  if (this.hueSlider) {
    this.hueSlider.addEventListener('mousedown', (event) => {
      this.isDraggingHue = true;
      this._handleHueClick(event);
    });

    document.addEventListener('mousemove', (event) => {
      if (this.isDraggingHue) {
        this._handleHueClick(event);
      }
    });

    document.addEventListener('mouseup', () => {
      this.isDraggingHue = false;
    });
  }

  if (this.hexInput) {
    this.hexInput.addEventListener('input', (event) => {
      let hex = event.target.value;
      if (hex.startsWith('#')) {
        hex = hex.substring(1);
      }
      if (hex.length === 6) {
        this._setBackgroundColorFromHex('#' + hex);
      }
    });

    this.hexInput.addEventListener('blur', (event) => {
      let hex = event.target.value;
      if (!hex.startsWith('#')) {
        hex = '#' + hex;
      }
      if (this._isValidHex(hex)) {
        event.target.value = hex.toUpperCase();
      } else {
        event.target.value = this._rgbToHex(this._hsvToRgb(this.currentHue, this.currentSaturation, this.currentBrightness));
      }
    });
  }
};

HTMLManager.prototype._initializeColorPicker = function () {
  const initialHex = Color.bgColor || DEFAULT_SETTINGS.bgColor;
  this._setBackgroundColorFromHex(initialHex);
};

HTMLManager.prototype._handleSquareClick = function (event) {
  if (!this.hsbSquare) return;

  const rect = this.hsbSquare.getBoundingClientRect();
  let x = event.clientX - rect.left;
  let y = event.clientY - rect.top;

  x = Math.max(0, Math.min(x, rect.width));
  y = Math.max(0, Math.min(y, rect.height));

  this.currentSaturation = (x / rect.width) * 100;
  this.currentBrightness = 100 - (y / rect.height) * 100;

  this._updateCursorPosition(x, y);
  this._updateBackgroundColor();
};

HTMLManager.prototype._handleHueClick = function (event) {
  if (!this.hueSlider) return;

  const rect = this.hueSlider.getBoundingClientRect();
  let x = event.clientX - rect.left;

  x = Math.max(0, Math.min(x, rect.width));

  this.currentHue = (x / rect.width) * 360;

  this._updateHueThumbPosition(x);
  this._updateSquareBackground();
  this._updateBackgroundColor();
};

HTMLManager.prototype._updateCursorPosition = function (x, y) {
  if (!this.hsbCursor) return;

  this.hsbCursor.style.left = x + 'px';
  this.hsbCursor.style.top = y + 'px';
};

HTMLManager.prototype._updateHueThumbPosition = function (x) {
  if (!this.hueThumb) return;

  this.hueThumb.style.left = ((x / this.hueSlider.offsetWidth) * 100) + '%';
};

HTMLManager.prototype._updateSquareBackground = function () {
  if (!this.hsbSquare) return;

  const hueColor = this._hsvToRgb(this.currentHue, 100, 100);
  const hueHex = this._rgbToHex(hueColor);
  this.hsbSquare.style.backgroundColor = hueHex;
};

HTMLManager.prototype._updateBackgroundColor = function () {
  const rgb = this._hsvToRgb(this.currentHue, this.currentSaturation, this.currentBrightness);
  const hex = this._rgbToHex(rgb);

  Color.bgColor = hex;
  this._updateColors();
  this._saveSettingToStorage(STORAGE_KEYS.BG_COLOR, hex);

  if (this.colorPreview) {
    this.colorPreview.style.backgroundColor = hex;
  }

  if (this.hexInput) {
    this.hexInput.value = hex;
  }

  if (shared.engine && shared.engine.rootEntityController) {
    shared.engine.rootEntityController.entity.bgColor = hex;
  }
};

HTMLManager.prototype._setBackgroundColorFromHex = function (hex) {
  if (!this._isValidHex(hex)) return;

  const rgb = this._hexToRgb(hex);
  const hsv = this._rgbToHsv(rgb.r, rgb.g, rgb.b);

  this.currentHue = hsv.h;
  this.currentSaturation = hsv.s;
  this.currentBrightness = hsv.v;

  if (this.hsbSquare) {
    const x = (this.currentSaturation / 100) * this.hsbSquare.offsetWidth;
    const y = (1 - this.currentBrightness / 100) * this.hsbSquare.offsetHeight;
    this._updateCursorPosition(x, y);
  }

  if (this.hueSlider) {
    const x = (this.currentHue / 360) * this.hueSlider.offsetWidth;
    this._updateHueThumbPosition(x);
  }

  this._updateSquareBackground();
  this._updateBackgroundColor();
};

HTMLManager.prototype._setObstacleCount = function (count) {
  if (shared.engine && shared.engine.rootEntityController) {
    shared.engine.rootEntityController.setObstacleCount(count);
  }
};

HTMLManager.prototype._setGameSpeed = function (fps) {
  if (shared.engine) {
    shared.engine.setFPS(fps);
  }
};

HTMLManager.prototype._updateColors = function () {
  document.getElementsByTagName('body')[0].style.backgroundColor =
    Color.bgColor;

  const addFontColor = (el) => {
    el.style.color = Color.fontColor;
  };
  Array.prototype.forEach.call(
    document.getElementsByClassName('font'),
    addFontColor
  );
};

HTMLManager.prototype._hsvToRgb = function (h, s, v) {
  s /= 100;
  v /= 100;

  const c = v * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = v - c;

  let r, g, b;

  if (h >= 0 && h < 60) {
    r = c; g = x; b = 0;
  } else if (h >= 60 && h < 120) {
    r = x; g = c; b = 0;
  } else if (h >= 120 && h < 180) {
    r = 0; g = c; b = x;
  } else if (h >= 180 && h < 240) {
    r = 0; g = x; b = c;
  } else if (h >= 240 && h < 300) {
    r = x; g = 0; b = c;
  } else {
    r = c; g = 0; b = x;
  }

  r = Math.round((r + m) * 255);
  g = Math.round((g + m) * 255);
  b = Math.round((b + m) * 255);

  return { r, g, b };
};

HTMLManager.prototype._rgbToHsv = function (r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h, s, v = max;

  const d = max - min;
  s = max === 0 ? 0 : d / max;

  if (max === min) {
    h = 0;
  } else {
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: h * 360,
    s: s * 100,
    v: v * 100
  };
};

HTMLManager.prototype._rgbToHex = function (rgb) {
  return '#' + [rgb.r, rgb.g, rgb.b].map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('').toUpperCase();
};

HTMLManager.prototype._hexToRgb = function (hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
};

HTMLManager.prototype._isValidHex = function (hex) {
  return /^#?([a-f\d]{6}|[a-f\d]{3})$/i.test(hex);
};

HTMLManager.prototype.update = function () {
  this.gameScoresEl.innerHTML = `${scoreManager.highestScore} ${scoreManager.currentScore}`;

  this.gameStatusEl.paused.hidden = true;
  this.gameStatusEl.gameOver.hidden = true;
  this.gameInstructionsEl.startGame.hidden = true;
  this.gameInstructionsEl.playGame.hidden = true;

  if (shared.engine.didGameOver) {
    this.gameStatusEl.gameOver.hidden = false;
    this.gameInstructionsEl.startGame.hidden = false;
  } else if (shared.engine.paused) {
    this.gameStatusEl.paused.hidden = false;
    this.gameInstructionsEl.startGame.hidden = false;
  } else {
    this.gameInstructionsEl.playGame.hidden = false;
  }
};

export const htmlManager = new HTMLManager();