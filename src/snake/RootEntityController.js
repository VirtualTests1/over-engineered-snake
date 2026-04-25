import { shared } from '../core/shared';
import { Color } from '../framework/Color';
import { EntityController } from '../framework/EntityController';
import { htmlManager } from './htmlManager';
import { ObstaclesEntityController } from './ObstaclesEntityController';
import { PowersEntityController } from './PowersEntityController';
import { SnakeEntityController } from './SnakeEntityController';

export class RootEntityController extends EntityController {}

RootEntityController.prototype.loadEntity = function () {
  const worldFrame = shared.engine.getWorldFrame();
  this.entity.frame.width = worldFrame.width;
  this.entity.frame.height = worldFrame.height;
  this.entity.bgColor = Color.bgColor;

  this.obstaclesEntityController = new ObstaclesEntityController();
  this.childEntityControllers.push(this.obstaclesEntityController);
  this.entity.subEntities.push(this.obstaclesEntityController.entity);

  this.powerEntityController = new PowersEntityController();
  this.childEntityControllers.push(this.powerEntityController);
  this.entity.subEntities.push(this.powerEntityController.entity);

  this.snakeEntityController = new SnakeEntityController();
  this.childEntityControllers.push(this.snakeEntityController);
  this.entity.subEntities.push(this.snakeEntityController.entity);
};

RootEntityController.prototype.didKeyDown = function (key) {
  this.snakeEntityController.didKeyDown(key);
};

RootEntityController.prototype.setObstacleCount = function (count) {
  this.obstaclesEntityController.setObstacleCount(count);
};

RootEntityController.prototype.update = function () {
  if (!shared.engine.paused) {
    this.obstaclesEntityController.update();
    this.snakeEntityController.update();
    this.powerEntityController.update();
  }

  htmlManager.update();
};
