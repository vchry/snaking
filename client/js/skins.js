// 🎨 Kid-Friendly & Vibrant Palettes
const palettes = [
  { colors: ["#FF5733", "#FFC300", "#DAF7A6"] }, // Sunrise
  { colors: ["#581845", "#900C3F", "#C70039"] }, // Royal Berry
  { colors: ["#1ABC9C", "#2ECC71", "#3498DB"] }, // Fresh Water
  { colors: ["#9B59B6", "#8E44AD", "#2980B9"] }, // Deep Space
  { colors: ["#E67E22", "#F1C40F", "#D35400"] }, // Tiger/Orange
  { colors: ["#FF69B4", "#FF1493", "#FFFFFF"] }, // Bubblegum
  { colors: ["#2C3E50", "#34495E", "#7F8C8D"] }, // Urban Camo
  { colors: ["#00FF41", "#008F11", "#003B00"] }, // Matrix Green
  { colors: ["#FBBC05", "#4285F4", "#EA4335"] }, // Playtime (Primary)
  { colors: ["#FFFFFF", "#000000", "#808080"] }  // Panda/Zebra
];

export function generateSkin() {
  // 🎲 Weighted types: Patterns are listed multiple times to make 'solid' rare
  const types = [
    "striped", "striped", "checkered", "checkered", 
    "dotted", "polka", "rings", "rings", 
    "gradient", "camo", "scales", "zebra", "target", 
    "solid" // Only one 'solid' to make it less common
  ];

  const palette = palettes[Math.floor(Math.random() * palettes.length)];
  const type = types[Math.floor(Math.random() * types.length)];

  return {
    type,
    colors: palette.colors,
    head: palette.colors[0] // Head always matches primary theme color
  };
}

export function drawSnakeSegment(ctx, x, y, r, index, skin) {
  if (!skin) return;
  ctx.save();
  ctx.beginPath();

  switch (skin.type) {
    case "striped":
      ctx.fillStyle = skin.colors[index % 2 === 0 ? 0 : 1];
      break;

    case "checkered":
      ctx.fillStyle = (Math.floor(index / 2) % 2 === 0) ? skin.colors[0] : skin.colors[1];
      break;

    case "dotted":
      ctx.fillStyle = skin.colors[0];
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = skin.colors[1];
      ctx.arc(x, y, r * 0.5, 0, Math.PI * 2);
      break;

    case "polka":
      ctx.fillStyle = skin.colors[0];
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skin.colors[2] || "white";
      // Draw 3 small dots
      for(let i=0; i<3; i++) {
        ctx.beginPath();
        let ox = Math.cos(i * 2) * (r * 0.4);
        let oy = Math.sin(i * 2) * (r * 0.4);
        ctx.arc(x + ox, y + oy, r * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;

    case "rings":
      ctx.fillStyle = skin.colors[0];
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.strokeStyle = skin.colors[1];
      ctx.lineWidth = r * 0.2;
      ctx.arc(x, y, r * 0.7, 0, Math.PI * 2);
      ctx.stroke();
      break;

    case "scales":
      ctx.fillStyle = skin.colors[0];
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.arc(x, y + r * 0.3, r, Math.PI, 0); // Scale arc
      ctx.fill();
      break;

    case "zebra":
      ctx.fillStyle = skin.colors[0];
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skin.colors[1];
      ctx.fillRect(x - r, y - 2, r * 2, 4); // Horizontal stripe
      break;

    case "gradient":
      const grad = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
      grad.addColorStop(0, skin.colors[0]);
      grad.addColorStop(1, skin.colors[1]);
      ctx.fillStyle = grad;
      break;

    case "target":
      ctx.fillStyle = skin.colors[0];
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = skin.colors[1];
      ctx.arc(x, y, r * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = skin.colors[0];
      ctx.arc(x, y, r * 0.3, 0, Math.PI * 2);
      break;

    default: // solid
      ctx.fillStyle = skin.colors[0];
  }

  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}