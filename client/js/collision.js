import { foods, createFood } from "./food.js";

export function killSnake(body) {
  body.forEach((part, i) => {
    if (i % 4 === 0) foods.push(createFood(part.x, part.y, true));
  });
}