import { world } from "./world.js";
import { generateSkin } from "./skins.js";

export let snake = {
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
  baseRadius: 16,
  radius: 16, // Body and Head use this value
  boostFrameCounter: 0,
  skin: generateSkin()
};