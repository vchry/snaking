import { world, worldRadius } from "./world.js";

export let foods = [];
export const FOOD_COUNT = 2500;

const foodColors = ["#ff0044","#00d2ff","#ffce00","#9d00ff","#ff8a00","#00ff8a"];

export function createFood(x, y, isDropped = false) {
  let rx = x, ry = y;

  if (x === undefined) {
    let inside = false;
    while (!inside) {
      rx = Math.random() * world.width;
      ry = Math.random() * world.height;
      const dx = rx - world.centerX;
      const dy = ry - world.centerY;
      if (Math.sqrt(dx * dx + dy * dy) < worldRadius - 50) inside = true;
    }
  }

  const chance = Math.random();
  let radius, value;

  if (isDropped) {
    radius = 7; value = 15;
  } else {
    if (chance < 0.7) { radius = 6; value = 6; }
    else if (chance < 0.95) { radius = 10; value = 20; }
    else { radius = 16; value = 50; }
  }

  return {
    x: rx, y: ry, radius, value,
    color: isDropped ? "#00ffcc" : foodColors[Math.floor(Math.random() * foodColors.length)],
    isDropped,
  };
}

export function initFood() {
  for (let i = 0; i < FOOD_COUNT; i++) foods.push(createFood());
}