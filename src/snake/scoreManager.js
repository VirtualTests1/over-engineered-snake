class ScoreManager {
  currentScore = 0;
  highestScore = 0;

  constructor() {
    this._loadFromStorage();
  }
}

ScoreManager.prototype._loadFromStorage = function () {
  try {
    const savedHighest = localStorage.getItem('snake_highestScore');
    if (savedHighest !== null) {
      this.highestScore = parseInt(savedHighest);
    }
  } catch (e) {
    console.warn('Failed to load score from storage:', e);
  }
};

ScoreManager.prototype._saveToStorage = function () {
  try {
    localStorage.setItem('snake_highestScore', this.highestScore.toString());
  } catch (e) {
    console.warn('Failed to save score to storage:', e);
  }
};

ScoreManager.prototype.incrementCurrentScore = function () {
  this.currentScore += 1;
  this.updateHighestScore();
};

ScoreManager.prototype.resetCurrentScore = function () {
  this.currentScore = 0;
};

ScoreManager.prototype.updateHighestScore = function () {
  const oldHighest = this.highestScore;
  this.highestScore = Math.max(this.currentScore, this.highestScore);
  if (this.highestScore !== oldHighest) {
    this._saveToStorage();
  }
};

export const scoreManager = new ScoreManager();
