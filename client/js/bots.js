// bots.js

import { world } from "./world.js";
import { generateSkin } from "./skins.js";

// ✅ EXPORT THIS
export let bots = [];

export function createBot(name) {
  return {
    name,
    x: world.centerX + (Math.random() - 0.5) * 4000,
    y: world.centerY + (Math.random() - 0.5) * 4000,
    angle: Math.random() * Math.PI * 2,
    targetAngle: 0,
    speed: 2.5,
    body: [],
    maxLength: 120 + Math.random() * 300,
    radius: 12,
    alive: true,
    wanderTimer: 0,

    // skin
    skin: generateSkin()
  };
}

// ✅ INIT FUNCTION
export function initBots() {
  for (let i = 1; i <= 12; i++) {
    bots.push(createBot("Bot_" + i));
  }
}