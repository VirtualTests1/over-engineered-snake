import { shared } from '../core/shared';
import { CollidableEntity } from '../framework/CollidableEntity';
import { Color } from '../framework/Color';
import { EntityController } from '../framework/EntityController';
import { makeFrame } from '../framework/Frame';
import { SNAKE_ENTITY_TYPE } from './SnakeEntityController';
import { randomNumber } from './util';
import { scoreManager } from './scoreManager';

export const OBSTACLE_ENTITY_TYPE = 'OBSTACLE_ENTITY_TYPE';
const OBSTACLE_ENTITY_SIZE = 10;

class ObstacleEntity extends CollidableEntity {
  type = OBSTACLE_ENTITY_TYPE;
  bgColor = Color.red;
}

export class ObstaclesEntityController extends EntityController {
  obstacleCount = 0;
  shouldRegenerate = true;
}

ObstaclesEntityController.prototype.loadEntity = function () {
  this.obstacleEntities = [];
  this.entity.subEntities = this.obstacleEntities;
};

ObstaclesEntityController.prototype.update = function () {
  if (this.shouldRegenerate) {
    this._regenerateObstacles();
    this.shouldRegenerate = false;
  }
};

ObstaclesEntityController.prototype.setObstacleCount = function (count) {
  this.obstacleCount = count;
  this.shouldRegenerate = true;
};

ObstaclesEntityController.prototype._regenerateObstacles = function () {
  this.obstacleEntities.length = 0;
  this.entity.subEntities = this.obstacleEntities;

  for (let i = 0; i < this.obstacleCount; i++) {
    this._addObstacle();
  }
};

ObstaclesEntityController.prototype._addObstacle = function () {
  const worldFrame = shared.engine.getWorldFrame();
  let newFrame;
  let attempts = 0;
  const maxAttempts = 100;

  do {
    newFrame = makeFrame(
      randomNumber(0, worldFrame.width - OBSTACLE_ENTITY_SIZE, OBSTACLE_ENTITY_SIZE),
      randomNumber(0, worldFrame.height - OBSTACLE_ENTITY_SIZE, OBSTACLE_ENTITY_SIZE),
      OBSTACLE_ENTITY_SIZE,
      OBSTACLE_ENTITY_SIZE
    );
    attempts++;
  } while (shared.engine.willAnyEntityCollideWith(newFrame) && attempts < maxAttempts);

  if (attempts < maxAttempts) {
    const obstacleEntity = new ObstacleEntity();
    obstacleEntity.frame = newFrame;
    obstacleEntity.collisionCallback = (otherEntity) => {
      this._obstacleEntityDidCollide(otherEntity);
    };
    this.obstacleEntities.push(obstacleEntity);
    console.info(`[obstacle] added at ${newFrame}`);
  }
};

ObstaclesEntityController.prototype._obstacleEntityDidCollide = function (entity) {
  if (entity.type === SNAKE_ENTITY_TYPE) {
    shared.engine.pause();
    shared.engine.gameOver();
    scoreManager.resetCurrentScore();
  }
};