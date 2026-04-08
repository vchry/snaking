import { world, worldRadius } from "./world.js";

const miniCanvas = document.getElementById("minimap");
const miniCtx = miniCanvas.getContext("2d");

const size = 180;
miniCanvas.width = size;
miniCanvas.height = size;

const center = size / 2;
const scale = (center - 10) / worldRadius;

const mapX = (x) => center + (x - world.centerX) * scale;
const mapY = (y) => center + (y - world.centerY) * scale;

function clampToCircle(x, y) {
  const dx = x - center;
  const dy = y - center;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const maxDist = center - 5;

  if (dist > maxDist) {
    const angle = Math.atan2(dy, dx);
    return {
      x: center + Math.cos(angle) * maxDist,
      y: center + Math.sin(angle) * maxDist,
    };
  }
  return { x, y };
}

function drawCrown(x, y) {
  miniCtx.save();
  miniCtx.translate(x, y);
  miniCtx.scale(0.7, 0.7);
  miniCtx.shadowBlur = 8;
  miniCtx.shadowColor = "gold";
  miniCtx.beginPath();
  miniCtx.moveTo(-6, 4);
  miniCtx.lineTo(-4, -2);
  miniCtx.lineTo(0, 2);
  miniCtx.lineTo(4, -2);
  miniCtx.lineTo(6, 4);
  miniCtx.closePath();
  miniCtx.fillStyle = "gold";
  miniCtx.fill();
  miniCtx.restore();
}

export function drawMiniMap(player, bots) {
  if (!player) return;

  const allPlayers = [player, ...bots.filter((b) => b.alive)];
  const leader = allPlayers.reduce(
    (max, p) => (p.maxLength > max.maxLength ? p : max),
    allPlayers[0]
  );
  
  // Clear to allow CSS glassmorphism/blur to work
  miniCtx.clearRect(0, 0, size, size);

  // 1. CLIP TO CIRCLE
  miniCtx.save();
  miniCtx.beginPath();
  miniCtx.arc(center, center, center, 0, Math.PI * 2);
  miniCtx.clip();

  // 2. MATTE TINT (No shine gradients)
  miniCtx.fillStyle = "rgba(255, 255, 255, 0.02)"; 
  miniCtx.fillRect(0, 0, size, size);

  // 3. DRAW BOTS
  bots.forEach((bot) => {
    if (!bot.alive) return;
    let { x, y } = clampToCircle(mapX(bot.x), mapY(bot.y));
    miniCtx.beginPath();
    miniCtx.fillStyle = "rgba(255, 70, 70, 0.9)"; 
    miniCtx.arc(x, y, 2.5, 0, Math.PI * 2);
    miniCtx.fill();
  });

  // 4. DRAW PLAYER (Matched to Snake Head Color)
  let { x: px, y: py } = clampToCircle(mapX(player.x), mapY(player.y));

  // Accessing the head color from your skin object
  const playerColor = player.skin ? player.skin.head : "#00ff88";

  if (leader === player) {
    drawCrown(px, py);
  } else {
    miniCtx.save();
    // Soft matte glow matching skin color
    miniCtx.shadowBlur = 12;
    miniCtx.shadowColor = playerColor; 
    
    miniCtx.beginPath();
    miniCtx.fillStyle = playerColor;
    miniCtx.arc(px, py, 4.5, 0, Math.PI * 2);
    miniCtx.fill();
    miniCtx.restore();
  }

  miniCtx.restore(); // End Clip

  // 5. MATTE BORDER
  miniCtx.beginPath();
  miniCtx.arc(center, center, center - 1, 0, Math.PI * 2);
  miniCtx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  miniCtx.lineWidth = 1.5;
  miniCtx.stroke();
}