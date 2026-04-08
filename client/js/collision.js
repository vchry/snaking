import { foods, createFood } from "./food.js";

export function killSnake(body, maxLength) {
  const startingLength = 250; // The length the snake starts with
  let pointsToDrop = (maxLength - startingLength) / 2;

  // If the snake hasn't grown, don't drop extra food
  if (pointsToDrop <= 0) return;

  const dropValue = 20; // Each dropped food piece is worth 20 points
  const frequency = 8;  // Scatter them by looking at every 8th segment

  for (let i = 0; i < body.length; i += frequency) {
    // Stop dropping once we've reached half the collected points
    if (pointsToDrop <= 0) break;

    const segment = body[i];
    
    // Scatter logic (Random jitter)
    const scatterRange = 60;
    const scatterX = segment.x + (Math.random() - 0.5) * scatterRange;
    const scatterY = segment.y + (Math.random() - 0.5) * scatterRange;

    // Create the food and subtract its value from our "points pool"
    foods.push(createFood(scatterX, scatterY, true, dropValue));
    
    pointsToDrop -= dropValue;
  }
}