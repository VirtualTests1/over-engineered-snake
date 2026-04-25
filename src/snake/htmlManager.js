import { shared } from '../core/shared';
import { scoreManager } from './scoreManager';
import { Color } from '../framework/Color';

class HTMLManager {}

HTMLManager.prototype.initialize = function () {
  this.gameScoreEl = document.getElementById('game-dash-score');
  this.gameHighScoreEl = document.getElementById('game-dash-highscore');

  this.gameStatusEl = {
    paused: document.getElementById('game-dash-status-paused'),
    gameOver: document.getElementById('game-dash-status-game-over'),
  };

  this.gameInstructionsEl = {
    startGame: document.getElementById('game-dash-instructions-start-game'),
    playGame: document.getElementById('game-dash-instructions-play-game'),
  };

  this.obstacleSlider = document.getElementById('obstacle-slider');
  this.obstacleValue = document.getElementById('obstacle-value');
  this.speedSlider = document.getElementById('speed-slider');
  this.colorOptions = document.querySelectorAll('.color-option');

  this._setupEventListeners();
  this._updateColors();
};

HTMLManager.prototype._setupEventListeners = function () {
  if (this.obstacleSlider) {
    this.obstacleSlider.addEventListener('input', (event) => {
      const value = parseInt(event.target.value);
      this._setObstacleCount(value);
    });
  }

  if (this.speedSlider) {
    this.speedSlider.addEventListener('input', (event) => {
      const value = parseInt(event.target.value);
      this._setGameSpeed(value);
    });
  }

  if (this.colorOptions) {
    this.colorOptions.forEach((option) => {
      option.addEventListener('click', () => {
        const color = option.dataset.color;
        this._setBackgroundColor(color);
      });
    });
  }
};

HTMLManager.prototype._setObstacleCount = function (count) {
  if (this.obstacleValue) {
    this.obstacleValue.textContent = count;
  }

  if (shared.engine && shared.engine.rootEntityController) {
    shared.engine.rootEntityController.setObstacleCount(count);
  }
};

HTMLManager.prototype._setGameSpeed = function (fps) {
  if (shared.engine) {
    shared.engine.setFPS(fps);
  }
};

HTMLManager.prototype._setBackgroundColor = function (color) {
  Color.bgColor = color;
  this._updateColors();

  if (shared.engine && shared.engine.rootEntityController) {
    shared.engine.rootEntityController.entity.bgColor = color;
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

HTMLManager.prototype.update = function () {
  this.gameScoreEl.innerHTML = scoreManager.currentScore;
  this.gameHighScoreEl.innerHTML = `hi ${scoreManager.highestScore}`;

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
