import { world, worldRadius } from "./world.js";

export let foods = [];
export const FOOD_COUNT = 1500; // Lowered slightly for performance with the new "rope" body

const foodColors = ["#ff0044", "#00d2ff", "#ffce00", "#9d00ff", "#ff8a00", "#00ff8a"];

/**
 * Creates food with optional custom position and value
 * @param {number} x - X coordinate
 * @param {number} y - Y coordinate
 * @param {boolean} isDropped - Whether it came from a snake
 * @param {number} customValue - Specific point value (used for the half-point logic)
 */
export function createFood(x, y, isDropped = false, customValue = null) {
  let rx = x, ry = y;

  // 1. Position Logic
  if (x === undefined || x === null) {
    let inside = false;
    while (!inside) {
      rx = Math.random() * world.width;
      ry = Math.random() * world.height;
      const dx = rx - world.centerX;
      const dy = ry - world.centerY;
      // Ensure food stays within the circular world
      if (Math.sqrt(dx * dx + dy * dy) < worldRadius - 50) inside = true;
    }
  }

  // 2. Value & Size Logic
  const chance = Math.random();
  let radius, value;

  if (isDropped) {
    // If a custom value was passed (from killSnake), use it. Otherwise, default to 15.
    value = customValue || 15;
    radius = Math.min(12, 6 + value / 10); // Scale radius slightly with value
  } else {
    // Natural Spawning Logic
    if (chance < 0.7) { 
      radius = 6; value = 6; 
    } else if (chance < 0.98) { 
      radius = 10; value = 20; 
    } else { 
      // Rare "Mega" food
      radius = 18; value = 50; // Adjusted from 5000 to 150 to prevent instant game-breaking growth
    }
  }

  return {
    x: rx,
    y: ry,
    radius,
    value,
    // Dropped food gets a glowing neon color, natural food is random
    color: isDropped ? "#00ffcc" : foodColors[Math.floor(Math.random() * foodColors.length)],
    isDropped,
  };
}

export function initFood() {
  foods = []; // Clear existing food
  for (let i = 0; i < FOOD_COUNT; i++) {
    foods.push(createFood());
  }
}