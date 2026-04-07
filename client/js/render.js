import { canvas, ctx, world, worldRadius } from "./world.js";

/**
 * Clears the canvas and resets the coordinate system 
 * so that subsequent draws don't "smear".
 */
export function clearScreen() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#050505";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/**
 * Draws the play area boundary circle.
 */
export function drawBoundary() {
  ctx.beginPath();
  ctx.arc(world.centerX, world.centerY, worldRadius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(0, 255, 255, 0.3)";
  ctx.lineWidth = 40;
  ctx.stroke();
}

/**
 * Draws a background grid that covers the entire world.
 */
export function drawGrid() {
  const gridSize = 400;
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 2;

  const startX = world.centerX - worldRadius - 1000;
  const endX = world.centerX + worldRadius + 1000;
  const startY = world.centerY - worldRadius - 1000;
  const endY = world.centerY + worldRadius + 1000;

  ctx.beginPath();
  for (let x = startX; x <= endX; x += gridSize) {
    ctx.moveTo(x, startY);
    ctx.lineTo(x, endY);
  }
  for (let y = startY; y <= endY; y += gridSize) {
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
  }
  ctx.stroke();
}

function drawSnakeSegment(ctx, x, y, size, index, skin) {

  if (skin.type === "solid") {
    ctx.fillStyle = skin.colors[0];
  }

  else if (skin.type === "gradient") {
    const gradient = ctx.createLinearGradient(x, y, x + size, y + size);
    gradient.addColorStop(0, skin.colors[0]);
    gradient.addColorStop(1, skin.colors[2]);
    ctx.fillStyle = gradient;
  }

  else if (skin.type === "striped") {
    ctx.fillStyle = skin.colors[index % skin.colors.length];
  }

  ctx.fillRect(x, y, size, size);
}