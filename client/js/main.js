import { canvas, ctx, resizeCanvas, world, worldRadius } from "./world.js";
import { snake } from "./player.js";
import { foods, initFood, createFood } from "./food.js";
import { bots, initBots, createBot } from "./bots.js";
import { initControls } from "./controls.js";
import { updateLeaderboard } from "./leaderboard.js";
import { killSnake } from "./collision.js";
import { clearScreen, drawBoundary, drawGrid } from "./render.js";
import { drawSnakeBody } from "./skins.js";
import { drawMiniMap } from "./minimap.js";

let gameOver = false;
let crownBob = 0;

const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");
const boostBtn = document.getElementById("boostBtn");

let joystickActive = false;
let center = { x: 0, y: 0 };
let move = { x: 0, y: 0 };

// INIT JOYSTICK
if (joystick) {
  joystick.addEventListener("touchstart", (e) => {
    joystickActive = true;
    const rect = joystick.getBoundingClientRect();
    center.x = rect.left + rect.width / 2;
    center.y = rect.top + rect.height / 2;
  });

  joystick.addEventListener("touchmove", (e) => {
    if (!joystickActive) return;

    const touch = e.touches[0];

    let dx = touch.clientX - center.x;
    let dy = touch.clientY - center.y;

    const dist = Math.sqrt(dx * dx + dy * dy);
    const max = 40;

    if (dist > max) {
      dx = (dx / dist) * max;
      dy = (dy / dist) * max;
    }

    stick.style.transform = `translate(${dx}px, ${dy}px)`;

    move.x = dx / max;
    move.y = dy / max;

    // 👉 APPLY TO YOUR SNAKE
    snake.targetAngle  = Math.atan2(move.y, move.x);
  });

  joystick.addEventListener("touchend", () => {
    joystickActive = false;
    stick.style.transform = `translate(0px, 0px)`;
    move.x = 0;
    move.y = 0;
  });
}

/* ================= BOOST ================= */

let boosting = false;

if (boostBtn) {

  const startBoost = (e) => {
    e.preventDefault();
    snake.isBoosting = true;
  };

  const stopBoost = () => {
    snake.isBoosting = false;
  };

  // TOUCH (mobile)
  boostBtn.addEventListener("touchstart", startBoost);
  boostBtn.addEventListener("touchend", stopBoost);
  boostBtn.addEventListener("touchcancel", stopBoost);

  // MOUSE (for testing on desktop)
  boostBtn.addEventListener("mousedown", startBoost);
  boostBtn.addEventListener("mouseup", stopBoost);
  boostBtn.addEventListener("mouseleave", stopBoost);
}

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

// ================= CROWN RENDERER =================
function drawFloatingCrown(ctx, targetSnake, isPlayer = false) {
  const bob = Math.sin(Date.now() / 300) * 4;

  ctx.save();

  if (isPlayer) {
    // For the player, we stay in Screen Space (Center of screen)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const screenX = canvas.width / 2;
    const screenY = canvas.height / 2;
    const screenRadius = targetSnake.radius * zoom;
    ctx.translate(screenX, screenY - screenRadius - 22 + bob);
  } else {
    // For bots, we stay in World Space (Follows their actual X, Y)
    ctx.translate(targetSnake.x, targetSnake.y - targetSnake.radius - 22 + bob);
    // Scale the crown down based on zoom so it matches the bot's size
    ctx.scale(1, 1);
  }

  ctx.shadowBlur = 12;
  ctx.shadowColor = "rgba(255, 215, 0, 0.7)";

  ctx.beginPath();
  ctx.moveTo(-15, 9);
  ctx.lineTo(-18, -6);
  ctx.lineTo(-7, 1);
  ctx.lineTo(0, -11);
  ctx.lineTo(7, 1);
  ctx.lineTo(18, -6);
  ctx.lineTo(15, 9);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, -11, 0, 9);
  grad.addColorStop(0, "#FFD700");
  grad.addColorStop(1, "#FFA500");

  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "#935116";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -1, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = "#FF3366";
  ctx.fill();

  ctx.restore();
}

// ================= GAME LOOP =================
function loop() {
  if (!gameOver) {
    // ... (BOTS LOGIC remains the same)
    bots.forEach((bot) => {
      if (!bot.alive) return;
      let closestFood = null;
      let minDist = 600;
      for (let f of foods) {
        const d = Math.hypot(bot.x - f.x, bot.y - f.y);
        if (d < minDist) {
          minDist = d;
          closestFood = f;
        }
      }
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
      let diff = bot.targetAngle - bot.angle;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      bot.angle += diff * 0.06;
      bot.x += Math.cos(bot.angle) * bot.speed;
      bot.y += Math.sin(bot.angle) * bot.speed;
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
      bot.body.push({ x: bot.x, y: bot.y, r: bot.radius });
      if (bot.body.length > bot.maxLength / 5) bot.body.shift();
      for (let i = foods.length - 1; i >= 0; i--) {
        const f = foods[i];
        if (Math.hypot(bot.x - f.x, bot.y - f.y) < bot.radius + f.radius) {
          bot.maxLength += f.value;
          foods[i] = createFood();
        }
      }
    });

    // ... (PLAYER LOGIC remains the same)
    if (snake.isBoosting && snake.maxLength > 80) {
      snake.currentSpeed = snake.boostSpeed;
      snake.maxLength -= 0.45;
      snake.boostFrameCounter++;
      if (snake.boostFrameCounter >= 12) {
        const tail = snake.body[0];
        if (tail)
          foods.push(
            createFood(
              tail.x + (Math.random() - 0.5) * 20,
              tail.y + (Math.random() - 0.5) * 20,
              true,
              10,
            ),
          );
        snake.boostFrameCounter = 0;
      }
    } else {
      snake.currentSpeed = snake.baseSpeed;
      snake.isBoosting = false;
    }
    let pDiff = snake.targetAngle - snake.angle;
    while (pDiff < -Math.PI) pDiff += Math.PI * 2;
    while (pDiff > Math.PI) pDiff -= Math.PI * 2;
    snake.angle +=
      Math.sign(pDiff) *
      (snake.isBoosting ? snake.turnSpeed * 1.4 : snake.turnSpeed);
    snake.x += Math.cos(snake.angle) * snake.currentSpeed;
    snake.y += Math.sin(snake.angle) * snake.currentSpeed;
    const pDist = Math.hypot(snake.x - world.centerX, snake.y - world.centerY);
    if (pDist + snake.radius > worldRadius) {
      const bAngle = Math.atan2(
        snake.y - world.centerY,
        snake.x - world.centerX,
      );
      snake.x = world.centerX + Math.cos(bAngle) * (worldRadius - snake.radius);
      snake.y = world.centerY + Math.sin(bAngle) * (worldRadius - snake.radius);
    }
    snake.radius = Math.min(70, snake.baseRadius + snake.maxLength / 350);
    snake.body.push({ x: snake.x, y: snake.y, r: snake.radius });
    while (snake.body.length > snake.maxLength / 4.5) {
      snake.body.shift();
    }

    // COLLISIONS
    bots.forEach((bot) => {
      if (!bot.alive) return;
      for (let part of bot.body) {
        if (Math.hypot(snake.x - part.x, snake.y - part.y) < snake.radius)
          triggerGameOver();
      }
      for (let part of snake.body) {
        if (Math.hypot(bot.x - part.x, bot.y - part.y) < bot.radius) {
          killSnake(bot.body, bot.maxLength);
          bot.alive = false;
          setTimeout(() => bots.push(createBot("Bot_" + Date.now())), 3000);
        }
      }
    });
    for (let i = foods.length - 1; i >= 0; i--) {
      const f = foods[i];
      if (Math.hypot(snake.x - f.x, snake.y - f.y) < snake.radius + f.radius) {
        snake.maxLength += f.value;
        if (f.isDropped) foods.splice(i, 1);
        else foods[i] = createFood();
      }
    }
  }

  // ================= RENDER =================
  clearScreen();

  // Calculate Leader
  const allSnakes = [snake, ...bots.filter((b) => b.alive)];
  const leader = allSnakes.reduce(
    (max, s) => (s.maxLength > max.maxLength ? s : max),
    allSnakes[0],
  );

  ctx.save();
  const targetZoom = Math.max(
    minZoom,
    maxZoom / (1 + Math.pow(snake.maxLength / 10000, 0.8)),
  );
  zoom += (targetZoom - zoom) * 0.05;

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-snake.x, -snake.y);

  drawGrid?.();
  drawBoundary();

  foods.forEach((f) => {
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
    ctx.fillStyle = f.color;
    ctx.fill();
  });

  bots.forEach((bot) => {
    if (!bot.alive) return;
    const bLen = bot.body.length;
    bot.body.forEach((p, i) => {
      if (i % 2 === 0 || i === bLen - 1)
        drawSnakeBody(ctx, p, i, bLen, bot.skin, true);
    });
    bot.body.forEach((p, i) => {
      if (i % 2 === 0 || i === bLen - 1)
        drawSnakeBody(ctx, p, i, bLen, bot.skin, false);
    });
    ctx.beginPath();
    ctx.fillStyle = bot.skin.head;
    ctx.arc(bot.x, bot.y, bot.radius, 0, Math.PI * 2);
    ctx.fill();

    // Draw crown for bot leader (in world space)
    if (bot === leader) drawFloatingCrown(ctx, bot, false);
  });

  if (!gameOver) {
    const bodyLen = snake.body.length;
    snake.body.forEach((segment, i) => {
      if (i % 2 === 0 || i === bodyLen - 1)
        drawSnakeBody(ctx, segment, i, bodyLen, snake.skin, true);
    });
    snake.body.forEach((segment, i) => {
      if (i % 2 === 0 || i === bodyLen - 1)
        drawSnakeBody(ctx, segment, i, bodyLen, snake.skin, false);
    });

    ctx.save();
    ctx.beginPath();
    ctx.fillStyle = snake.skin.border;
    ctx.arc(snake.x, snake.y, snake.radius + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.fillStyle = snake.skin?.head || "#2ecc71";
    ctx.arc(snake.x, snake.y, snake.radius, 0, Math.PI * 2);
    ctx.fill();

    const eyeRadius = snake.radius * 0.45;
    const eyeDist = snake.radius * 0.45;
    [-1, 1].forEach((side) => {
      const angle = snake.angle + side * 0.8;
      const eyeX = snake.x + Math.cos(angle) * eyeDist;
      const eyeY = snake.y + Math.sin(angle) * eyeDist;
      ctx.beginPath();
      ctx.fillStyle = "white";
      ctx.arc(eyeX, eyeY, eyeRadius, 0, Math.PI * 2);
      ctx.fill();
      const pupilX = eyeX + Math.cos(snake.angle) * (eyeRadius * 0.2);
      const pupilY = eyeY + Math.sin(snake.angle) * (eyeRadius * 0.2);
      ctx.beginPath();
      ctx.fillStyle = "#111";
      ctx.arc(pupilX, pupilY, eyeRadius * 0.7, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  ctx.restore(); // <--- CRITICAL: Restore world transform BEFORE drawing UI/MiniMap

  // NOW DRAW PLAYER CROWN (UI Space)
  if (!gameOver && snake === leader) {
    drawFloatingCrown(ctx, snake, true);
  }

  drawMiniMap(snake, bots);
  updateLeaderboard(playerName, snake, bots);

  requestAnimationFrame(loop);
}

function triggerGameOver() {
  if (gameOver) return;
  gameOver = true;
  snake.body.forEach((part, i) => {
    if (i % 2 !== 0) return;
    foods.push(
      createFood(
        part.x + (Math.random() - 0.5) * 40,
        part.y + (Math.random() - 0.5) * 40,
        true,
        12,
      ),
    );
  });
  const finalScore = snake.maxLength;
  snake.body = [];
  snake.maxLength = 0;
  setTimeout(() => showGameOver(finalScore), 500);
}

function showGameOver(score) {
  const screen = document.getElementById("gameOverScreen");
  const scoreText = document.getElementById("finalScore");
  scoreText.innerText = "Score: " + Math.floor(score);
  screen.classList.remove("hidden");
}

window.playAgain = () => window.location.reload();
window.goHome = () => (window.location.href = "index.html");

loop();
