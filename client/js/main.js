import { canvas, ctx, resizeCanvas, world, worldRadius } from "./world.js";
import { snake } from "./player.js";
import { foods, initFood, createFood } from "./food.js";
import { bots, initBots, createBot } from "./bots.js";
import { initControls } from "./controls.js";
import { updateLeaderboard } from "./leaderboard.js";
import { killSnake } from "./collision.js";
import { clearScreen, drawBoundary, drawGrid } from "./render.js";
import { drawSnakeSegment } from "./skins.js"; // ✅ IMPORTANT

// ================= INIT =================
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

initFood();
initBots();
initControls();

const playerName = localStorage.getItem("username") || "Player";

// ================= ZOOM =================
let zoom = 1.0;
const minZoom = 0.35;
const maxZoom = 1.0;

// ================= GAME LOOP =================
function loop() {
  // ================= BOTS =================
  bots.forEach((bot) => {
    if (!bot.alive) return;

    // Find nearest food
    let closestFood = null;
    let minDist = 600;

    for (let f of foods) {
      const d = Math.hypot(bot.x - f.x, bot.y - f.y);
      if (d < minDist) {
        minDist = d;
        closestFood = f;
      }
    }

    // Movement logic
    if (closestFood && minDist > bot.radius * 2) {
      bot.targetAngle = Math.atan2(
        closestFood.y - bot.y,
        closestFood.x - bot.x,
      );
    } else {
      bot.wanderTimer--;
      if (bot.wanderTimer <= 0) {
        bot.targetAngle += (Math.random() - 0.5) * 3;
        bot.wanderTimer = 50 + Math.random() * 100;
      }
    }

    // Smooth turning
    let diff = bot.targetAngle - bot.angle;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;

    bot.angle += diff * 0.06;

    // Move
    bot.x += Math.cos(bot.angle) * bot.speed;
    bot.y += Math.sin(bot.angle) * bot.speed;

    // Boundary avoid
    const distToCenter = Math.hypot(
      bot.x - world.centerX,
      bot.y - world.centerY,
    );

    if (distToCenter > worldRadius - 200) {
      bot.targetAngle = Math.atan2(
        world.centerY - bot.y,
        world.centerX - bot.x,
      );
    }

    // Body trail
    bot.body.push({ x: bot.x, y: bot.y, r: bot.radius });
    if (bot.body.length > bot.maxLength / 5) bot.body.shift();

    // Eat food
    for (let i = foods.length - 1; i >= 0; i--) {
      const f = foods[i];
      if (Math.hypot(bot.x - f.x, bot.y - f.y) < bot.radius + f.radius) {
        bot.maxLength += f.value;
        foods[i] = createFood();
      }
    }
  });

  // ================= PLAYER =================
  if (snake.isBoosting && snake.maxLength > 80) {
    snake.currentSpeed = snake.boostSpeed;
    snake.maxLength -= 0.45;

    snake.boostFrameCounter++;

    if (snake.boostFrameCounter >= 8) {
      const tail = snake.body[0];
      if (tail) foods.push(createFood(tail.x, tail.y, true));
      snake.boostFrameCounter = 0;
    }
  } else {
    snake.currentSpeed = snake.baseSpeed;
    snake.isBoosting = false;
  }

  // Smooth turn
  let pDiff = snake.targetAngle - snake.angle;
  while (pDiff < -Math.PI) pDiff += Math.PI * 2;
  while (pDiff > Math.PI) pDiff -= Math.PI * 2;

  snake.angle +=
    Math.sign(pDiff) *
    (snake.isBoosting ? snake.turnSpeed * 1.4 : snake.turnSpeed);

  // Move
  snake.x += Math.cos(snake.angle) * snake.currentSpeed;
  snake.y += Math.sin(snake.angle) * snake.currentSpeed;

  // Boundary
  const pDist = Math.hypot(snake.x - world.centerX, snake.y - world.centerY);

  if (pDist + snake.radius > worldRadius) {
    const bAngle = Math.atan2(snake.y - world.centerY, snake.x - world.centerX);

    snake.x = world.centerX + Math.cos(bAngle) * (worldRadius - snake.radius);
    snake.y = world.centerY + Math.sin(bAngle) * (worldRadius - snake.radius);
  }

  // Grow
  snake.radius = Math.min(70, snake.baseRadius + snake.maxLength / 350);

  snake.body.push({
    x: snake.x,
    y: snake.y,
    r: snake.radius,
  });

  while (snake.body.length > snake.maxLength / 4.5) {
    snake.body.shift();
  }

  // ================= COLLISIONS =================
  bots.forEach((bot) => {
    if (!bot.alive) return;

    // Player hits bot
    for (let part of bot.body) {
      if (Math.hypot(snake.x - part.x, snake.y - part.y) < snake.radius) {
        killSnake(snake.body);
        alert("Game Over!");
        window.location.reload();
        return;
      }
    }

    // Bot hits player
    for (let part of snake.body) {
      if (Math.hypot(bot.x - part.x, bot.y - part.y) < bot.radius) {
        killSnake(bot.body);
        bot.alive = false;

        setTimeout(() => {
          bots.push(createBot("Bot_" + Date.now()));
        }, 3000);
      }
    }
  });

  // Player eats
  for (let i = foods.length - 1; i >= 0; i--) {
    const f = foods[i];

    if (Math.hypot(snake.x - f.x, snake.y - f.y) < snake.radius + f.radius) {
      snake.maxLength += f.value;

      if (f.isDropped) foods.splice(i, 1);
      else foods[i] = createFood();
    }
  }

  // ================= RENDER =================
  clearScreen();

  ctx.save();

  // Camera zoom
  const targetZoom = Math.max(
    minZoom,
    maxZoom / (1 + Math.pow(snake.maxLength / 10000, 0.8)),
  );

  zoom += (targetZoom - zoom) * 0.05;

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-snake.x, -snake.y);

  // World
  drawGrid?.();
  drawBoundary();

  // Food
  foods.forEach((f) => {
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
    ctx.fillStyle = f.color;
    ctx.fill();
  });

  // Bots (with skins)
  bots.forEach((bot) => {
    if (!bot.alive) return;

    bot.body.forEach((p, i) => {
      drawSnakeSegment(ctx, p.x, p.y, p.r, i, bot.skin);
    });
  });

  // ================= RENDER PLAYER =================
  // 1. Body
  snake.body.forEach((segment, index) => {
    drawSnakeSegment(ctx, segment.x, segment.y, segment.r, index, snake.skin);
  });

  // 2. Head (Size same as body)
  ctx.save();
  ctx.beginPath();
  ctx.arc(snake.x, snake.y, snake.radius, 0, Math.PI * 2);
  ctx.fillStyle = snake.skin?.head || "#2ecc71";
  ctx.fill();

  // 3. Cute Big Eyes
  const eyeRadius = snake.radius * 0.45; // Oversized for cuteness
  const eyeDist = snake.radius * 0.4; // Pushed toward front
  const eyeAngleSpread = 0.8; // Wide apart
  const pupilRadius = eyeRadius * 0.6; // Large pupils
  const glintRadius = eyeRadius * 0.2; // Eye shine

  [-1, 1].forEach((side) => {
    const angle = snake.angle + side * eyeAngleSpread;
    const eyeX = snake.x + Math.cos(angle) * eyeDist;
    const eyeY = snake.y + Math.sin(angle) * eyeDist;

    // Eye White
    ctx.beginPath();
    ctx.fillStyle = "white";
    ctx.arc(eyeX, eyeY, eyeRadius, 0, Math.PI * 2);
    ctx.fill();

    // Pupil (Points toward snake.angle/pointer)
    const pupilX = eyeX + Math.cos(snake.angle) * (eyeRadius * 0.2);
    const pupilY = eyeY + Math.sin(snake.angle) * (eyeRadius * 0.2);

    ctx.beginPath();
    ctx.fillStyle = "black";
    ctx.arc(pupilX, pupilY, pupilRadius, 0, Math.PI * 2);
    ctx.fill();

    // The "Cute" Highlight
    ctx.beginPath();
    ctx.fillStyle = "white";
    ctx.arc(
      pupilX - pupilRadius * 0.3,
      pupilY - pupilRadius * 0.3,
      glintRadius,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  });

  ctx.restore();

  // UI
  updateLeaderboard(playerName, snake, bots);

  requestAnimationFrame(loop);
}

loop();
