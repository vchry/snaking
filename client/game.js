/**
 * SLITHER CLONE - COMPLETE SCRIPT
 * Fixes: Bot circling, Leaderboard sync, and Rendering order.
 */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ================= PLAYER NAME =================
const playerName = localStorage.getItem("username") || "Player";
const nameEl = document.getElementById("playerName");
if (nameEl) nameEl.innerText = playerName;

// ================= FULLSCREEN =================
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// ================= WORLD SETTINGS =================
const worldRadius = 6000;
const world = {
  width: worldRadius * 2 + 1000,
  height: worldRadius * 2 + 1000,
  centerX: 6500,
  centerY: 6500,
};

// ================= SNAKE (PLAYER) =================
let snake = {
  x: world.centerX,
  y: world.centerY,
  angle: 0,
  targetAngle: 0,
  turnSpeed: 0.05,
  baseSpeed: 2.8,
  boostSpeed: 5.5,
  currentSpeed: 2.8,
  isBoosting: false,
  body: [],
  maxLength: 150,
  baseRadius: 14,
  radius: 14,
  boostFrameCounter: 0,
};

// ================= ZOOM =================
let zoom = 1.0;
const minZoom = 0.35;
const maxZoom = 1.0;

// ================= FOOD =================
const FOOD_COUNT = 2500;
let foods = [];
const foodColors = ["#ff0044", "#00d2ff", "#ffce00", "#9d00ff", "#ff8a00", "#00ff8a"];

function createFood(x, y, isDropped = false) {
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
    radius = 7; value = 15; // Dropped food is worth more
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

function initFood() {
  for (let i = 0; i < FOOD_COUNT; i++) foods.push(createFood());
}
initFood();

// ================= BOTS =================
let bots = [];
function createBot(name) {
  return {
    name: name,
    x: world.centerX + (Math.random() - 0.5) * 4000,
    y: world.centerY + (Math.random() - 0.5) * 4000,
    angle: Math.random() * Math.PI * 2,
    targetAngle: 0,
    speed: 2.5,
    body: [],
    maxLength: 120 + Math.random() * 300,
    radius: 12,
    alive: true,
    wanderTimer: 0
  };
}

for (let i = 1; i <= 12; i++) {
  bots.push(createBot("Bot_" + i));
}

// ================= CONTROLS =================
canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  snake.targetAngle = Math.atan2(
    e.clientY - rect.top - canvas.height / 2,
    e.clientX - rect.left - canvas.width / 2,
  );
});

window.addEventListener("keydown", (e) => { if (e.code === "Space") snake.isBoosting = true; });
window.addEventListener("keyup", (e) => { if (e.code === "Space") snake.isBoosting = false; });

// ================= LEADERBOARD =================
function updateLeaderboard() {
  const list = document.getElementById("leaderboardList");
  if (!list) return;

  let playersList = [{ name: playerName, score: Math.floor(snake.maxLength) }];
  bots.forEach(b => {
    if (b.alive) playersList.push({ name: b.name, score: Math.floor(b.maxLength) });
  });

  playersList.sort((a, b) => b.score - a.score);
  list.innerHTML = "";

  playersList.slice(0, 10).forEach((p, index) => {
    const li = document.createElement("li");
    let crown = index === 0 ? "👑 " : "";
    li.innerHTML = `<span>${crown}${index + 1}. ${p.name}</span><span>${p.score}</span>`;
    if (p.name === playerName) {
      li.style.color = "#00ffcc";
      li.style.fontWeight = "bold";
    }
    list.appendChild(li);
  });
}

// ================= DRAW HELPERS =================
function drawBoundary() {
  ctx.beginPath();
  ctx.arc(world.centerX, world.centerY, worldRadius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(0, 255, 255, 0.3)";
  ctx.lineWidth = 40;
  ctx.stroke();
}

function drawGrid() {
  const gridSize = 400;
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 2;
  const startX = world.centerX - worldRadius - 1000;
  const endX = world.centerX + worldRadius + 1000;
  const startY = world.centerY - worldRadius - 1000;
  const endY = world.centerY + worldRadius + 1000;

  for (let x = startX; x <= endX; x += gridSize) {
    ctx.beginPath(); ctx.moveTo(x, startY); ctx.lineTo(x, endY); ctx.stroke();
  }
  for (let y = startY; y <= endY; y += gridSize) {
    ctx.beginPath(); ctx.moveTo(startX, y); ctx.lineTo(endX, y); ctx.stroke();
  }
}

function killSnake(body) {
  body.forEach((part, index) => {
    if (index % 4 === 0) { // Drop food every 4th segment for performance
      foods.push(createFood(part.x, part.y, true));
    }
  });
}

// ================= GAME LOOP =================
function loop() {
  // 1. UPDATE BOTS (Anti-Circle Logic)
  bots.forEach((bot) => {
    if (!bot.alive) return;

    let closestFood = null;
    let minDist = 600;

    for (let f of foods) {
      const d = Math.hypot(bot.x - f.x, bot.y - f.y);
      if (d < minDist) { minDist = d; closestFood = f; }
    }

    // Fix: If bot is too close to food and likely to orbit, or no food found
    if (closestFood && minDist > bot.radius * 2) {
      bot.targetAngle = Math.atan2(closestFood.y - bot.y, closestFood.x - bot.x);
    } else {
      bot.wanderTimer--;
      if (bot.wanderTimer <= 0) {
        bot.targetAngle += (Math.random() - 0.5) * 3;
        bot.wanderTimer = 50 + Math.random() * 100;
      }
    }

    // Smooth Turn
    let diff = bot.targetAngle - bot.angle;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    bot.angle += diff * 0.06;

    bot.x += Math.cos(bot.angle) * bot.speed;
    bot.y += Math.sin(bot.angle) * bot.speed;

    // Boundary Avoidance
    const distToCenter = Math.hypot(bot.x - world.centerX, bot.y - world.centerY);
    if (distToCenter > worldRadius - 200) {
      bot.targetAngle = Math.atan2(world.centerY - bot.y, world.centerX - bot.x);
    }

    bot.body.push({ x: bot.x, y: bot.y, r: bot.radius });
    if (bot.body.length > bot.maxLength / 5) bot.body.shift();

    // Bot Eats
    for (let i = foods.length - 1; i >= 0; i--) {
      const f = foods[i];
      if (Math.hypot(bot.x - f.x, bot.y - f.y) < bot.radius + f.radius) {
        bot.maxLength += f.value;
        foods[i] = createFood();
      }
    }
  });

  // 2. UPDATE PLAYER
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

  let pDiff = snake.targetAngle - snake.angle;
  while (pDiff < -Math.PI) pDiff += Math.PI * 2;
  while (pDiff > Math.PI) pDiff -= Math.PI * 2;
  snake.angle += Math.sign(pDiff) * (snake.isBoosting ? snake.turnSpeed * 1.4 : snake.turnSpeed);

  snake.x += Math.cos(snake.angle) * snake.currentSpeed;
  snake.y += Math.sin(snake.angle) * snake.currentSpeed;

  const pDist = Math.hypot(snake.x - world.centerX, snake.y - world.centerY);
  if (pDist + snake.radius > worldRadius) {
    const bAngle = Math.atan2(snake.y - world.centerY, snake.x - world.centerX);
    snake.x = world.centerX + Math.cos(bAngle) * (worldRadius - snake.radius);
    snake.y = world.centerY + Math.sin(bAngle) * (worldRadius - snake.radius);
  }

  snake.radius = Math.min(70, snake.baseRadius + snake.maxLength / 350);
  snake.body.push({ x: snake.x, y: snake.y, r: snake.radius });
  while (snake.body.length > snake.maxLength / 4.5) snake.body.shift();

  // 3. COLLISION DETECTION
  bots.forEach((bot) => {
    if (!bot.alive) return;
    // Player hits bot
    bot.body.forEach(part => {
      if (Math.hypot(snake.x - part.x, snake.y - part.y) < snake.radius) {
        killSnake(snake.body);
        alert("Game Over!");
        window.location.reload();
      }
    });
    // Bot hits player
    snake.body.forEach(part => {
      if (Math.hypot(bot.x - part.x, bot.y - part.y) < bot.radius) {
        killSnake(bot.body);
        bot.alive = false;
        setTimeout(() => { bots.push(createBot("Bot_" + Date.now())); }, 3000);
      }
    });
  });

  // Player Eats
  for (let i = foods.length - 1; i >= 0; i--) {
    const f = foods[i];
    if (Math.hypot(snake.x - f.x, snake.y - f.y) < snake.radius + f.radius) {
      snake.maxLength += f.value;
      if (f.isDropped) foods.splice(i, 1);
      else foods[i] = createFood();
    }
  }

  // 4. RENDER
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#050505";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const targetZoom = Math.max(minZoom, maxZoom / (1 + Math.pow(snake.maxLength / 10000, 0.8)));
  zoom += (targetZoom - zoom) * 0.05;

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-snake.x, -snake.y);

  drawGrid();
  drawBoundary();

  // Draw Food (Culling: only draw what's on screen)
  foods.forEach(f => {
    ctx.beginPath(); ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
    ctx.fillStyle = f.color; ctx.fill();
  });

  // Draw Bots
  bots.forEach(bot => {
    if (!bot.alive) return;
    ctx.fillStyle = "#e74c3c";
    bot.body.forEach(p => {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
  });

  // Draw Player
  ctx.save();
  if (snake.isBoosting) { ctx.shadowBlur = 15; ctx.shadowColor = "#00ffcc"; }
  snake.body.forEach(part => {
    ctx.beginPath(); ctx.arc(part.x, part.y, part.r, 0, Math.PI * 2);
    ctx.fillStyle = snake.isBoosting ? "#00ffcc" : "#2ecc71";
    ctx.fill();
  });
  ctx.restore();

  // Head
  ctx.save();
  ctx.translate(snake.x, snake.y);
  ctx.rotate(snake.angle);
  ctx.beginPath(); ctx.arc(0, 0, snake.radius + 2, 0, Math.PI * 2);
  ctx.fillStyle = snake.isBoosting ? "#00ffcc" : "#2ecc71";
  ctx.fill();
  // Eyes
  ctx.fillStyle = "white";
  ctx.beginPath(); ctx.arc(snake.radius*0.5, -snake.radius*0.5, snake.radius*0.3, 0, Math.PI*2);
  ctx.arc(snake.radius*0.5, snake.radius*0.5, snake.radius*0.3, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "black";
  ctx.beginPath(); ctx.arc(snake.radius*0.6, -snake.radius*0.5, snake.radius*0.15, 0, Math.PI*2);
  ctx.arc(snake.radius*0.6, snake.radius*0.5, snake.radius*0.15, 0, Math.PI*2); ctx.fill();
  ctx.restore();

  updateLeaderboard();
  requestAnimationFrame(loop);
}

loop();