import { world } from "./world.js";
import { generateSkin } from "./skins.js";

export let snake = {
  x: world.centerX,
  y: world.centerY,
  angle: 0,
  targetAngle: 0,

  turnSpeed: 0.08,
  baseSpeed: 3.5,
  boostSpeed: 6.5,
  currentSpeed: 2.8,

  isBoosting: false,
  body: [],
  maxLength: 250, // Higher starting length prevents the "water drop" look

  baseRadius: 18,
  radius: 18,
  boostFrameCounter: 0,
  skin: generateSkin(),
};
