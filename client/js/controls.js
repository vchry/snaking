import { snake } from "./player.js";
import { canvas } from "./world.js";

export function initControls() {
  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    snake.targetAngle = Math.atan2(
      e.clientY - rect.top - canvas.height / 2,
      e.clientX - rect.left - canvas.width / 2
    );
  });

  window.addEventListener("keydown", e => {
    if (e.code === "Space") snake.isBoosting = true;
  });

  window.addEventListener("keyup", e => {
    if (e.code === "Space") snake.isBoosting = false;
  });
}