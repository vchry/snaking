export const canvas = document.getElementById("gameCanvas");
export const ctx = canvas.getContext("2d");

export const worldRadius = 6000;

export const world = {
  width: worldRadius * 2 + 1000,
  height: worldRadius * 2 + 1000,
  centerX: 6500,
  centerY: 6500,
};

export function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
