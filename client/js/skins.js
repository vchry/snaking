// 🎨 Kid-Friendly Palettes
const palettes = [
  { colors: ["#FF5733", "#C70039"], border: "#900C3F" }, // Red/Orange
  { colors: ["#1ABC9C", "#3498DB"], border: "#2C3E50" }, // Teal/Blue
  { colors: ["#FF69B4", "#FF1493"], border: "#880E4F" }, // Pink
  { colors: ["#F1C40F", "#E67E22"], border: "#935116" }, // Gold/Orange
  { colors: ["#2ECC71", "#27AE60"], border: "#145A32" }  // Green
];

export function generateSkin() {
  const types = ["solid", "striped", "gradient"]; // Simplified for "Rope" look
  const palette = palettes[Math.floor(Math.random() * palettes.length)];
  const type = types[Math.floor(Math.random() * types.length)];

  return {
    type,
    colors: palette.colors,
    border: palette.border,
    head: palette.colors[0]
  };
}

export function drawSnakeBody(ctx, segment, index, bodyLen, skin, isOutline) {
  const taperFactor = index / bodyLen;
  // Smoother tapering: don't let it get to 0 too fast
  const r = segment.r * (0.4 + 0.6 * taperFactor); 
  
  ctx.beginPath();
  
  if (isOutline) {
    // Draw the "Shadow" or "Border" pass
    ctx.fillStyle = skin.border;
    ctx.arc(segment.x, segment.y, r + 2, 0, Math.PI * 2); // Slightly larger
  } else {
    // Draw the "Color" pass
    let color = skin.colors[0];
    if (skin.type === "striped") {
      color = (Math.floor(index / 4) % 2 === 0) ? skin.colors[0] : skin.colors[1];
    }
    
    ctx.fillStyle = color;
    ctx.arc(segment.x, segment.y, r, 0, Math.PI * 2);
  }
  ctx.fill();
}