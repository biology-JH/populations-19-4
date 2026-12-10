import { clamp, formatNumber } from './ui.js';

/* ------------------------------------------------------------------ */
/* Predator–prey pulse: a small living savanna                         */
/* ------------------------------------------------------------------ */

const PULSE_W = 720;
const PULSE_H = 430;
const PULSE_GRAPH_W = 1120;
const PULSE_GRAPH_H = 340;
const DPR = Math.min(2, window.devicePixelRatio || 1);
const TAU = Math.PI * 2;

let seed = 1904;
const random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const range = (min, max) => min + random() * (max - min);
const pick = (items) => items[Math.floor(random() * items.length)];
const mix = (a, b, t) => Math.round(a + (b - a) * t);
const rgb = (r, g, b) => `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;

const grassTexture = document.createElement('canvas');
grassTexture.width = PULSE_W;
grassTexture.height = PULSE_H - 224;
const grassTextureCtx = grassTexture.getContext('2d');
const grassTextureBlades = Array.from({ length: 620 }, () => ({
  x: range(0, PULSE_W),
  y: range(3, PULSE_H - 228),
  h: range(2.5, 8),
  lean: range(-3.5, 3.5),
  shade: range(-12, 12),
  alpha: range(0.2, 0.5)
}));
let grassTextureWet = -1;

function paintGrassTexture(wet, dry) {
  const ctx = grassTextureCtx;
  ctx.clearRect(0, 0, PULSE_W, PULSE_H - 224);
  const red = mix(102, 184, dry);
  const green = mix(137, 112, dry);
  const blue = mix(60, 47, dry);
  ctx.lineCap = 'round';
  grassTextureBlades.forEach((blade) => {
    ctx.strokeStyle = `rgba(${red + blade.shade}, ${green + blade.shade}, ${blue + blade.shade * 0.4}, ${blade.alpha})`;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(blade.x, blade.y);
    ctx.quadraticCurveTo(blade.x + blade.lean * 0.5, blade.y - blade.h * 0.55, blade.x + blade.lean, blade.y - blade.h);
    ctx.stroke();
  });
  grassTextureWet = wet;
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/* ---------- Animal state ---------- */

function pulseGazelle(x, y) {
  return {
    x,
    y,
    vx: range(-8, 8),
    vy: range(-3, 3),
    phase: random() * TAU,
    gait: random() * TAU,
    flip: random() < 0.5 ? -1 : 1,
    scale: range(0.86, 1.08),
    panic: 0,
    grazing: random() < 0.6,
    wander: range(0.5, 4),
    turn: random() < 0.5 ? -1 : 1,
    homeX: x,
    homeY: y,
    speed: 0
  };
}

function pulseLion(x, y) {
  return {
    x,
    y,
    vx: range(-6, 6),
    vy: range(-3, 3),
    phase: random() * TAU,
    gait: random() * TAU,
    flip: random() < 0.5 ? -1 : 1,
    scale: range(0.9, 1.12),
    stalk: 0,
    speed: 0,
    homeX: x,
    homeY: y,
    rest: 0,
    lastHunt: -20
  };
}

/* ---------- Gazelle drawing ---------- */

function gazelleLeg(ctx, hipX, hipY, phase, near) {
  const swing = Math.sin(phase) * 0.62;
  const lift = Math.max(0, Math.sin(phase + 0.4)) * 3;
  const kneeX = hipX + swing * 6;
  const kneeY = hipY + 11 - lift * 0.45;
  const hoofX = kneeX + Math.sin(phase + 1.15) * 4.2;
  const hoofY = -lift * 0.25;
  ctx.strokeStyle = near ? '#745024' : '#a77a43';
  ctx.lineWidth = near ? 2.3 : 1.7;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.lineTo(hoofX, hoofY);
  ctx.stroke();
  ctx.fillStyle = near ? '#4d351c' : '#76552e';
  ctx.beginPath();
  ctx.ellipse(hoofX + 0.5, hoofY - 0.3, 1.7, 1, 0.15, 0, TAU);
  ctx.fill();
}

function drawPulseGazelle(ctx, animal, time) {
  const speed = clamp(animal.speed / 44, 0, 1);
  const gait = animal.gait;
  const bob = Math.abs(Math.sin(gait)) * (0.5 + speed * 2.3);
  const grazing = animal.grazing && speed < 0.2 && animal.panic < 0.2;
  const headAlert = !grazing;
  const flick = Math.sin(time * 2.2 + animal.phase) * 2;

  ctx.save();
  ctx.translate(animal.x, animal.y);

  const depth = 0.9 + clamp((animal.y - 250) / (PULSE_H - 250), 0, 1) * 0.24;
  ctx.fillStyle = `rgba(54, 34, 13, ${0.2 + speed * 0.05})`;
  ctx.beginPath();
  ctx.ellipse(0, 1.5, (14 + speed * 3) * depth, (3.6 + speed) * depth, 0, 0, TAU);
  ctx.fill();

  ctx.scale(animal.flip * animal.scale * 1.35 * depth, animal.scale * 1.35 * depth);
  ctx.translate(0, -bob);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Far legs first.
  gazelleLeg(ctx, -6, -22, gait + Math.PI, false);
  gazelleLeg(ctx, 7, -23, gait + Math.PI * 0.55, false);
  // Near legs.
  gazelleLeg(ctx, -9, -22, gait, true);
  gazelleLeg(ctx, 9, -23, gait + Math.PI * 0.86, true);

  // Tail.
  ctx.strokeStyle = '#745024';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-9, -27);
  ctx.quadraticCurveTo(-16, -27 + flick, -14.5, -19 + flick * 0.4);
  ctx.stroke();
  ctx.fillStyle = '#3f2d18';
  ctx.beginPath();
  ctx.arc(-14.5, -19 + flick * 0.4, 1.5, 0, TAU);
  ctx.fill();

  // Body.
  ctx.fillStyle = '#c99855';
  ctx.strokeStyle = '#6d4a24';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-10, -23);
  ctx.bezierCurveTo(-11, -31, -6, -34.5, 0, -34.2);
  ctx.bezierCurveTo(7, -34, 11, -30.5, 10, -24.5);
  ctx.bezierCurveTo(10, -19.5, 5, -17.4, -2, -18);
  ctx.bezierCurveTo(-7, -18.3, -10, -20, -10, -23);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm back highlight and pale belly.
  ctx.fillStyle = 'rgba(241, 203, 137, 0.72)';
  ctx.beginPath();
  ctx.ellipse(0, -31.6, 8.6, 2.2, -0.05, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 242, 210, 0.86)';
  ctx.beginPath();
  ctx.moveTo(-7.8, -21);
  ctx.bezierCurveTo(-3, -17.5, 5, -17.5, 9, -23.5);
  ctx.bezierCurveTo(5, -19.2, -2, -19.2, -7.8, -21);
  ctx.closePath();
  ctx.fill();

  // Side stripe and rump patch.
  ctx.strokeStyle = 'rgba(120, 79, 34, 0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-7, -27);
  ctx.bezierCurveTo(-2, -25.5, 4, -25.5, 8.5, -28);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 246, 219, 0.7)';
  ctx.beginPath();
  ctx.ellipse(-7.8, -23.4, 3, 2.2, -0.2, 0, TAU);
  ctx.fill();

  if (headAlert) {
    // Neck.
    ctx.fillStyle = '#c99855';
    ctx.strokeStyle = '#6d4a24';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(6, -31.5);
    ctx.quadraticCurveTo(8.5, -39, 11.2, -46);
    ctx.lineTo(15.4, -45);
    ctx.quadraticCurveTo(12.4, -37, 10.2, -28.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ears and horns.
    ctx.fillStyle = '#b98b4c';
    ctx.beginPath();
    ctx.moveTo(12.4, -49);
    ctx.lineTo(10.4, -54);
    ctx.lineTo(14.3, -51);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4b351e';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(13.4, -49.4);
    ctx.quadraticCurveTo(10.8, -55, 8.6, -57.4);
    ctx.moveTo(15.6, -49.6);
    ctx.quadraticCurveTo(14.3, -55.5, 12.1, -58.2);
    ctx.stroke();

    // Head and muzzle.
    ctx.fillStyle = '#d5a35f';
    ctx.strokeStyle = '#6d4a24';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(15.2, -47.2, 4.7, 3.1, -0.16, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ecd2a1';
    ctx.beginPath();
    ctx.ellipse(19.2, -46.4, 2.8, 1.9, 0.1, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#6d4a24';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.fillStyle = '#2f2418';
    ctx.beginPath();
    ctx.arc(21.3, -46.4, 0.75, 0, TAU);
    ctx.fill();

    // Eye.
    ctx.fillStyle = '#fff9e8';
    ctx.beginPath();
    ctx.ellipse(17.1, -48, 1.6, 1.35, -0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1d2c25';
    ctx.beginPath();
    ctx.arc(17.5, -48.1, 0.8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(17.8, -48.4, 0.28, 0, TAU);
    ctx.fill();
  } else {
    // Grazing neck and lowered head.
    ctx.fillStyle = '#c99855';
    ctx.strokeStyle = '#6d4a24';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(6, -31);
    ctx.quadraticCurveTo(9, -23, 14, -15.5);
    ctx.lineTo(17.4, -13.2);
    ctx.quadraticCurveTo(11.8, -21.4, 10, -28.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d5a35f';
    ctx.beginPath();
    ctx.ellipse(17.2, -12.4, 4.5, 2.9, 0.45, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ecd2a1';
    ctx.beginPath();
    ctx.ellipse(21, -10.2, 2.6, 1.8, 0.4, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#6d4a24';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.fillStyle = '#2f2418';
    ctx.beginPath();
    ctx.arc(22.8, -9.7, 0.65, 0, TAU);
    ctx.fill();

    // Ear and horn sweep back from the lowered head.
    ctx.fillStyle = '#b98b4c';
    ctx.beginPath();
    ctx.moveTo(14.4, -14.6);
    ctx.lineTo(11.6, -18.6);
    ctx.lineTo(16.2, -16.3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4b351e';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(15.2, -14.5);
    ctx.quadraticCurveTo(13.2, -20.5, 10.8, -23.6);
    ctx.moveTo(17.3, -13.8);
    ctx.quadraticCurveTo(16.2, -20, 14.2, -24);
    ctx.stroke();

    // Eye on the lowered head.
    ctx.fillStyle = '#fff9e8';
    ctx.beginPath();
    ctx.ellipse(18.8, -13.2, 1.45, 1.2, 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1d2c25';
    ctx.beginPath();
    ctx.arc(19.2, -13.1, 0.72, 0, TAU);
    ctx.fill();
  }

  ctx.restore();
}

/* ---------- Lion drawing ---------- */

function lionLeg(ctx, hipX, hipY, phase, near, crouch) {
  const swing = Math.sin(phase) * 0.5;
  const lift = Math.max(0, Math.sin(phase + 0.3)) * 2.5;
  const kneeX = hipX + swing * 6;
  const kneeY = hipY + 10 - lift * 0.4 + crouch * 0.3;
  const pawX = kneeX + Math.sin(phase + 1) * 3.4;
  const pawY = -lift * 0.2;
  ctx.strokeStyle = near ? '#8e4c38' : '#b97858';
  ctx.lineWidth = near ? 4.6 : 3.4;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.lineTo(pawX, pawY);
  ctx.stroke();
  ctx.fillStyle = near ? '#6f3a2b' : '#986048';
  ctx.beginPath();
  ctx.ellipse(pawX + 0.8, pawY - 0.4, 2.8, 1.4, 0.08, 0, TAU);
  ctx.fill();
}

function drawPulseLion(ctx, animal, time) {
  const speed = clamp(animal.speed / 38, 0, 1);
  const gait = animal.gait;
  const crouch = animal.stalk * 1.6;
  const bob = Math.abs(Math.sin(gait)) * (0.4 + speed * 1.4);
  const tailSway = Math.sin(time * 2.1 + animal.phase) * 4;

  ctx.save();
  ctx.translate(animal.x, animal.y);

  const depth = 0.92 + clamp((animal.y - 250) / (PULSE_H - 250), 0, 1) * 0.22;
  ctx.fillStyle = `rgba(58, 33, 13, ${0.22 + speed * 0.06})`;
  ctx.beginPath();
  ctx.ellipse(0, 2, (24 + speed * 3) * depth, (5 + speed) * depth, 0, 0, TAU);
  ctx.fill();

  ctx.scale(animal.flip * animal.scale * 1.32 * depth, animal.scale * 1.32 * depth);
  ctx.translate(0, -bob);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Tail behind the body.
  ctx.strokeStyle = '#8e4c38';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-17, -29);
  ctx.bezierCurveTo(-25, -31, -27, -23 + tailSway, -32, -22 + tailSway * 0.7);
  ctx.stroke();
  ctx.fillStyle = '#5f3025';
  ctx.beginPath();
  ctx.ellipse(-32.4, -22 + tailSway * 0.7, 2.5, 3.4, 0.2, 0, TAU);
  ctx.fill();

  // Far legs.
  lionLeg(ctx, -11, -22, gait + Math.PI, false, crouch);
  lionLeg(ctx, 10, -23, gait + Math.PI * 0.55, false, crouch);
  // Near legs.
  lionLeg(ctx, -14, -22, gait, true, crouch);
  lionLeg(ctx, 13, -23, gait + Math.PI * 0.88, true, crouch);

  ctx.save();
  ctx.translate(0, crouch);

  // Body.
  ctx.fillStyle = '#bd7152';
  ctx.strokeStyle = '#7b3f2e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-18, -28);
  ctx.bezierCurveTo(-19, -36, -11, -39.5, 0, -39);
  ctx.bezierCurveTo(11, -38.5, 19, -35, 18, -27.5);
  ctx.bezierCurveTo(17.5, -21, 9, -18.5, 0, -19);
  ctx.bezierCurveTo(-10, -19.5, -17, -23, -18, -28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Back light and belly.
  ctx.fillStyle = 'rgba(231, 166, 126, 0.65)';
  ctx.beginPath();
  ctx.ellipse(0, -36, 13, 2.4, -0.03, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(247, 214, 177, 0.8)';
  ctx.beginPath();
  ctx.ellipse(0, -22, 12, 3, 0.02, 0, TAU);
  ctx.fill();

  // Ears behind the mane.
  ctx.fillStyle = '#9b5740';
  ctx.beginPath();
  ctx.arc(9.5, -43, 3.2, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(21, -44, 3.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#d39a76';
  ctx.beginPath();
  ctx.arc(9.8, -43.2, 1.7, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(21, -44.2, 1.7, 0, TAU);
  ctx.fill();

  // Jagged mane.
  ctx.save();
  ctx.translate(15, -35);
  ctx.fillStyle = '#713a2c';
  ctx.beginPath();
  for (let i = 0; i < 22; i += 1) {
    const angle = (i / 22) * TAU;
    const radius = i % 2 === 0 ? 11.8 : 13.8;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5f2d22';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // Face.
  ctx.fillStyle = '#d9a077';
  ctx.strokeStyle = '#7b3f2e';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(17, -35, 7.6, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // Muzzle and nose.
  ctx.fillStyle = '#f1d3ae';
  ctx.beginPath();
  ctx.ellipse(22.2, -31.2, 5.1, 3.6, 0.12, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#9d6247';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.fillStyle = '#4b2b22';
  ctx.beginPath();
  ctx.moveTo(25.4, -32.2);
  ctx.lineTo(27.2, -30.9);
  ctx.lineTo(25.4, -29.8);
  ctx.closePath();
  ctx.fill();

  // Eyes and brow.
  ctx.fillStyle = '#fff6df';
  ctx.beginPath();
  ctx.ellipse(19.2, -36.6, 1.7, 1.3, -0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1d2b23';
  ctx.beginPath();
  ctx.arc(19.7, -36.5, 0.85, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(20, -36.8, 0.28, 0, TAU);
  ctx.fill();

  // A few mane highlight strokes.
  ctx.strokeStyle = 'rgba(190, 113, 82, 0.75)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(15, -35, 10, -1.25, -0.25);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

/* ---------- Landscape elements ---------- */

function steerAroundLandmarks(animal, desiredX, desiredY) {
  const waterX = (animal.x - 150) / 82;
  const waterY = (animal.y - 365) / 24;
  const waterDistance = Math.hypot(waterX, waterY);
  if (waterDistance < 1.24) {
    const push = (1.24 - waterDistance) * 28;
    const nx = waterDistance > 0.01 ? waterX / waterDistance : 1;
    const ny = waterDistance > 0.01 ? waterY / waterDistance : 0;
    desiredX += nx * push;
    desiredY += ny * push * 1.4;
  }
  const moundX = animal.x - 632;
  const moundY = animal.y - 255;
  const moundDistance = Math.hypot(moundX, moundY);
  if (moundDistance < 40) {
    const push = (40 - moundDistance) * 0.8;
    desiredX += (moundX / (moundDistance || 1)) * push;
    desiredY += (moundY / (moundDistance || 1)) * push;
  }
  const rockX = animal.x - 246;
  const rockY = animal.y - 384;
  const rockDistance = Math.hypot(rockX, rockY);
  if (rockDistance < 26) {
    const push = (26 - rockDistance) * 0.7;
    desiredX += (rockX / (rockDistance || 1)) * push;
    desiredY += (rockY / (rockDistance || 1)) * push;
  }
  return [desiredX, desiredY];
}

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = `rgba(255, 248, 226, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(-20, 0, 26, 6, 0, 0, TAU);
  ctx.ellipse(3, -4, 30, 8, 0, 0, TAU);
  ctx.ellipse(29, 0, 22, 5, 0, 0, TAU);
  ctx.ellipse(9, 4, 34, 5, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawBird(ctx, bird, time) {
  const flap = Math.sin(time * 5 + bird.phase);
  ctx.save();
  ctx.translate(bird.x, bird.y - bird.scare * 22);
  ctx.scale(bird.size, bird.size);
  ctx.strokeStyle = `rgba(54, 49, 31, ${bird.alpha})`;
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.quadraticCurveTo(-2.8, -3.4 * flap, 0, 0);
  ctx.quadraticCurveTo(2.8, -3.4 * flap, 5, 0);
  ctx.stroke();
  ctx.restore();
}

function drawDistantAcacia(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#5d5f3b';
  ctx.fillStyle = '#667147';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-2, -24);
  ctx.lineTo(-10, -34);
  ctx.moveTo(-2, -24);
  ctx.lineTo(8, -35);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-2, -37, 20, 5.5, 0, 0, TAU);
  ctx.ellipse(9, -35, 12, 4, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawPulseAcacia(ctx, tree, time) {
  const sway = Math.sin(time * 0.8 + tree.phase) * 1.5;
  ctx.save();
  ctx.translate(tree.x, tree.y);
  ctx.scale(tree.s, tree.s);

  // Ground shadow.
  ctx.fillStyle = 'rgba(75, 53, 25, 0.13)';
  ctx.beginPath();
  ctx.ellipse(4, 1, 27, 4, 0, 0, TAU);
  ctx.fill();

  // Trunk.
  ctx.fillStyle = '#6b5030';
  ctx.strokeStyle = '#513a21';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-4.5, 0);
  ctx.quadraticCurveTo(-3, -17, -2, -29);
  ctx.lineTo(2.5, -29);
  ctx.quadraticCurveTo(4.5, -15, 5.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Branches.
  ctx.strokeStyle = '#5d4328';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-0.5, -25);
  ctx.quadraticCurveTo(-8, -34, -17, -42);
  ctx.moveTo(0.5, -27);
  ctx.quadraticCurveTo(8, -37, 17, -43);
  ctx.moveTo(-0.5, -27);
  ctx.quadraticCurveTo(-2, -38, -3, -45);
  ctx.stroke();

  // Canopy shadow layer.
  ctx.fillStyle = '#526139';
  ctx.beginPath();
  ctx.ellipse(-16, -45, 21, 7, -0.08, 0, TAU);
  ctx.ellipse(2, -50, 26, 8, 0.02, 0, TAU);
  ctx.ellipse(20, -44, 18, 6, 0.1, 0, TAU);
  ctx.fill();

  // Canopy mid layer.
  ctx.fillStyle = '#687746';
  ctx.beginPath();
  ctx.ellipse(-16 + sway, -48, 18, 6, -0.08, 0, TAU);
  ctx.ellipse(1 + sway, -54, 23, 7, 0.02, 0, TAU);
  ctx.ellipse(20 + sway, -47, 15, 5, 0.1, 0, TAU);
  ctx.fill();

  // Sunlit crown.
  ctx.fillStyle = '#879457';
  ctx.beginPath();
  ctx.ellipse(-8 + sway, -52, 14, 3.6, -0.03, 0, TAU);
  ctx.ellipse(8 + sway, -56, 14, 3.4, 0.04, 0, TAU);
  ctx.fill();

  // Leaf flecks.
  ctx.fillStyle = 'rgba(197, 208, 136, 0.5)';
  tree.leaves.forEach((leaf) => {
    ctx.beginPath();
    ctx.ellipse(leaf.x + sway * 0.6, leaf.y, leaf.r, leaf.r * 0.55, 0, 0, TAU);
    ctx.fill();
  });

  ctx.restore();
}

function drawPulseBush(ctx, bush, time) {
  const sway = Math.sin(time * 1.1 + bush.phase) * 0.8;
  ctx.save();
  ctx.translate(bush.x, bush.y);
  ctx.scale(bush.s, bush.s);
  ctx.fillStyle = 'rgba(68, 48, 23, 0.12)';
  ctx.beginPath();
  ctx.ellipse(2, 1, 24, 4, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#4f663d';
  ctx.beginPath();
  ctx.ellipse(-12 + sway, -5, 14, 8, -0.15, 0, TAU);
  ctx.ellipse(11 + sway, -7, 12, 7, 0.1, 0, TAU);
  ctx.ellipse(0 + sway, -13, 12, 8, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#6c8150';
  ctx.beginPath();
  ctx.ellipse(-8 + sway, -10, 8, 4, -0.2, 0, TAU);
  ctx.ellipse(8 + sway, -12, 7, 3.5, 0.15, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(202, 188, 112, 0.55)';
  ctx.beginPath();
  ctx.arc(-10 + sway, -15, 1.2, 0, TAU);
  ctx.arc(7 + sway, -17, 1, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawTermiteMound(ctx, time) {
  ctx.save();
  ctx.translate(632, 255);
  ctx.fillStyle = '#9b6d3e';
  ctx.strokeStyle = '#744d29';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.quadraticCurveTo(-16, -22, -6, -38);
  ctx.quadraticCurveTo(2, -49, 8, -33);
  ctx.quadraticCurveTo(17, -15, 18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(82, 51, 25, 0.55)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-10 + i * 5, -4 - i * 3);
    ctx.quadraticCurveTo(-7 + i * 4, -14 - i * 3, -2 + i * 3, -21 - i * 2);
    ctx.stroke();
  }
  // A tiny sunbird visits the mound.
  const bob = Math.sin(time * 3.2) * 1.5;
  ctx.fillStyle = '#3f5f54';
  ctx.beginPath();
  ctx.ellipse(-20, -36 + bob, 2.4, 1.5, -0.3, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-17.4, -37.4 + bob, 1.4, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawWaterhole(ctx, state, time) {
  const drought = state.drought > 0;
  const fullness = drought ? 0.48 : 0.62 + state.grass * 0.38;
  ctx.save();
  ctx.translate(150, 365);
  ctx.scale(fullness, fullness);

  // Sandy rim.
  ctx.fillStyle = drought ? 'rgba(190, 145, 79, 0.98)' : 'rgba(193, 154, 91, 0.95)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 86, 25, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = drought ? 'rgba(216, 174, 108, 0.6)' : 'rgba(225, 194, 137, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-4, -2, 82, 21, 0, 0, TAU);
  ctx.fill();

  // Water becomes a shallow, muddy pool in drought.
  const water = ctx.createLinearGradient(0, -18, 0, 18);
  if (drought) {
    water.addColorStop(0, '#7f8665');
    water.addColorStop(0.45, '#666f52');
    water.addColorStop(1, '#4c553f');
  } else {
    water.addColorStop(0, '#7ca28b');
    water.addColorStop(0.45, '#4e8072');
    water.addColorStop(1, '#315f57');
  }
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.ellipse(0, 1, 70, 16, 0, 0, TAU);
  ctx.fill();

  // Reflected sky band.
  ctx.fillStyle = drought ? 'rgba(238, 198, 136, 0.2)' : 'rgba(247, 216, 164, 0.34)';
  ctx.beginPath();
  ctx.ellipse(-6, -4, 42, 4, -0.03, 0, TAU);
  ctx.fill();

  if (drought) {
    ctx.strokeStyle = 'rgba(119, 79, 40, 0.55)';
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 7; i += 1) {
      const angle = -2.8 + i * 0.48;
      const x = Math.cos(angle) * 58;
      const y = Math.sin(angle) * 13;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(angle + 0.7) * 8, y + Math.sin(angle + 0.7) * 4);
      ctx.lineTo(x + Math.cos(angle + 0.3) * 14, y + Math.sin(angle + 0.3) * 5);
      ctx.stroke();
    }
  }

  // Ripples expand at different phases.
  for (let i = 0; i < 3; i += 1) {
    const phase = (time * 0.2 + i / 3) % 1;
    ctx.strokeStyle = `rgba(239, 232, 198, ${0.32 * (1 - phase)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(5, 1, 8 + phase * 44, 2 + phase * 8, 0, 0, TAU);
    ctx.stroke();
  }

  // Reeds on the rim.
  for (let i = 0; i < 8; i += 1) {
    const angle = -2.7 + i * 0.42;
    const x = Math.cos(angle) * 76;
    const y = Math.sin(angle) * 19;
    const sway = Math.sin(time * 1.4 + i) * 2;
    ctx.strokeStyle = i % 2 ? '#6d7c45' : '#8b8e50';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway, y - 9, x + sway * 1.2, y - 17);
    ctx.stroke();
    ctx.fillStyle = '#b9a66b';
    ctx.beginPath();
    ctx.ellipse(x + sway * 1.2, y - 18, 1.4, 3, 0.2, 0, TAU);
    ctx.fill();
  }

  ctx.restore();

  // An egret keeps watch at the water's edge.
  drawEgret(ctx, 231, 349, time);
}

function drawEgret(ctx, x, y, time) {
  const bob = Math.sin(time * 1.8) * 1.2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.strokeStyle = '#6f6a4b';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-1, -17);
  ctx.stroke();
  ctx.fillStyle = '#fffdf0';
  ctx.strokeStyle = '#8e8969';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.ellipse(-1, -20, 5.2, 3.2, -0.2, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, -21);
  ctx.quadraticCurveTo(-9, -27, -12, -30);
  ctx.quadraticCurveTo(-7, -29, -2, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-12.5, -31, 1.8, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d9a14d';
  ctx.beginPath();
  ctx.moveTo(-14, -31.2);
  ctx.lineTo(-18.5, -30.3);
  ctx.lineTo(-14.2, -29.9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* ---------- Scene composition ---------- */

function drawScene(ctx, state, trees, tufts, dust, birds, clouds, patches, bushes) {
  const time = state.visualTime;
  const wet = clamp(state.grass, 0, 1);
  const dry = state.drought > 0 ? 1 : clamp(1 - wet, 0, 1);
  const droughtGlow = state.drought > 0 ? 0.16 : 0;

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, PULSE_W, PULSE_H);

  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 232);
  sky.addColorStop(0, rgb(mix(199, 234, dry), mix(220, 209, dry), mix(198, 169, dry)));
  sky.addColorStop(0.58, rgb(mix(247, 241, dry), mix(215, 195, dry), mix(159, 141, dry)));
  sky.addColorStop(1, rgb(mix(241, 225, dry), mix(177, 153, dry), mix(101, 88, dry)));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PULSE_W, 235);

  // Sun and its glow.
  const sunX = 585;
  const sunY = 92;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 118);
  glow.addColorStop(0, 'rgba(255, 242, 187, 0.95)');
  glow.addColorStop(0.28, 'rgba(255, 218, 140, 0.42)');
  glow.addColorStop(1, 'rgba(255, 205, 115, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 118, 0, TAU);
  ctx.fill();

  // Slow, barely visible sun rays.
  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.rotate(time * 0.008);
  ctx.fillStyle = 'rgba(255, 238, 177, 0.06)';
  for (let i = 0; i < 10; i += 1) {
    ctx.rotate(TAU / 10);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(145, -9);
    ctx.lineTo(145, 9);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = '#ffe8a8';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 23, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 252, 227, 0.8)';
  ctx.beginPath();
  ctx.arc(sunX - 5, sunY - 6, 12, 0, TAU);
  ctx.fill();

  // Heat bands near the horizon.
  ctx.fillStyle = `rgba(255, 239, 195, ${0.06 + droughtGlow * 0.15})`;
  for (let i = 0; i < 3; i += 1) {
    ctx.fillRect(0, 150 + i * 19 + Math.sin(time * 0.6 + i) * 2, PULSE_W, 1.5);
  }

  // Drifting clouds.
  clouds.forEach((cloud) => {
    const x = ((cloud.x + time * cloud.speed) % (PULSE_W + 180)) - 90;
    drawCloud(ctx, x, cloud.y, cloud.scale, cloud.alpha);
  });

  // Birds.
  birds.forEach((bird) => {
    const x = ((bird.x + time * bird.speed) % (PULSE_W + 100)) - 50;
    drawBird(ctx, { ...bird, x, scare: bird.scare }, time);
    bird.scare = Math.max(0, bird.scare - 0.012);
  });

  // Distant hills: two soft ridges.
  ctx.fillStyle = 'rgba(155, 157, 108, 0.32)';
  ctx.beginPath();
  ctx.moveTo(0, 225);
  ctx.lineTo(0, 205);
  ctx.bezierCurveTo(90, 178, 160, 213, 238, 197);
  ctx.bezierCurveTo(330, 176, 394, 207, 486, 191);
  ctx.bezierCurveTo(565, 179, 640, 201, PULSE_W, 188);
  ctx.lineTo(PULSE_W, 225);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(174, 158, 103, 0.38)';
  ctx.beginPath();
  ctx.moveTo(0, 231);
  ctx.lineTo(0, 218);
  ctx.bezierCurveTo(120, 201, 185, 226, 288, 214);
  ctx.bezierCurveTo(396, 201, 478, 228, 566, 216);
  ctx.bezierCurveTo(640, 207, 685, 219, PULSE_W, 212);
  ctx.lineTo(PULSE_W, 231);
  ctx.closePath();
  ctx.fill();

  // Ground.
  const ground = ctx.createLinearGradient(0, 224, 0, PULSE_H);
  ground.addColorStop(0, rgb(mix(189, 208, dry), mix(155, 153, dry), mix(83, 84, dry)));
  ground.addColorStop(0.48, rgb(mix(171, 191, dry), mix(129, 128, dry), mix(62, 65, dry)));
  ground.addColorStop(1, rgb(mix(125, 150, dry), mix(91, 85, dry), mix(46, 45, dry)));
  ctx.fillStyle = ground;
  ctx.fillRect(0, 224, PULSE_W, PULSE_H - 224);

  // Broad dry and green patches.
  patches.forEach((patch) => {
    ctx.fillStyle = patch.warm
      ? `rgba(232, 193, 125, ${0.08 + dry * 0.06})`
      : `rgba(102, 132, 80, ${0.08 + wet * 0.1})`;
    ctx.beginPath();
    ctx.ellipse(patch.x, patch.y, patch.rx, patch.ry, patch.angle, 0, TAU);
    ctx.fill();
  });

  // A worn game trail winds from the plain to the waterhole.
  ctx.fillStyle = 'rgba(225, 195, 138, 0.24)';
  ctx.beginPath();
  ctx.moveTo(300, 225);
  ctx.bezierCurveTo(294, 278, 228, 310, 174, 342);
  ctx.lineTo(218, 365);
  ctx.bezierCurveTo(280, 322, 347, 282, 371, 225);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 91, 53, 0.12)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 10; i += 1) {
    const t = i / 10;
    const x = 330 - t * 110;
    const y = 244 + t * 104;
    ctx.beginPath();
    ctx.ellipse(x, y, 2.2, 1, -0.35, 0, TAU);
    ctx.stroke();
  }

  // Warm sunlight and a fine grass texture give the plain depth.
  const groundLight = ctx.createLinearGradient(0, 224, PULSE_W, PULSE_H);
  groundLight.addColorStop(0, 'rgba(55, 81, 51, 0.16)');
  groundLight.addColorStop(0.58, 'rgba(255, 226, 164, 0.02)');
  groundLight.addColorStop(1, 'rgba(255, 224, 158, 0.14)');
  ctx.fillStyle = groundLight;
  ctx.fillRect(0, 224, PULSE_W, PULSE_H - 224);
  if (Math.abs(grassTextureWet - wet) > 0.035) paintGrassTexture(wet, dry);
  ctx.drawImage(grassTexture, 0, 224);

  // Distant tree line.
  const distant = [
    { x: 20, s: 0.44 }, { x: 103, s: 0.35 }, { x: 206, s: 0.5 },
    { x: 356, s: 0.38 }, { x: 520, s: 0.48 }, { x: 708, s: 0.34 }
  ];
  distant.forEach((tree) => drawDistantAcacia(ctx, tree.x, 228, tree.s, 0.55));

  // Main acacias.
  trees.forEach((tree) => drawPulseAcacia(ctx, tree, time));

  drawTermiteMound(ctx, time);
  bushes.forEach((bush) => drawPulseBush(ctx, bush, time));

  // Rocks by the water.
  ctx.fillStyle = '#7f6845';
  ctx.beginPath();
  ctx.ellipse(246, 384, 13, 6, 0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(194, 165, 113, 0.55)';
  ctx.beginPath();
  ctx.ellipse(243, 381, 9, 3, 0.15, 0, TAU);
  ctx.fill();

  // Grass, back to front.
  const grassRed = mix(112, 192, dry);
  const grassGreen = mix(154, 118, dry);
  const grassBlue = mix(66, 55, dry);
  tufts.forEach((tuft) => {
    const sway = Math.sin(time * 1.6 + tuft.phase) * (1.4 + tuft.h * 0.08);
    const shade = tuft.shade;
    ctx.strokeStyle = rgb(grassRed + shade, grassGreen + shade, grassBlue + shade * 0.5);
    ctx.lineWidth = tuft.front ? 1.9 : 1.3;
    ctx.beginPath();
    ctx.moveTo(tuft.x, tuft.y);
    ctx.quadraticCurveTo(tuft.x + sway * 0.5, tuft.y - tuft.h * 0.65, tuft.x + sway, tuft.y - tuft.h);
    ctx.moveTo(tuft.x + 2, tuft.y);
    ctx.quadraticCurveTo(tuft.x + 3 + sway * 0.8, tuft.y - tuft.h * 0.5, tuft.x + 4 + sway * 0.9, tuft.y - tuft.h * 0.82);
    ctx.moveTo(tuft.x - 2, tuft.y);
    ctx.quadraticCurveTo(tuft.x - 3 + sway * 0.6, tuft.y - tuft.h * 0.45, tuft.x - 3 + sway * 0.7, tuft.y - tuft.h * 0.7);
    if (tuft.front) {
      ctx.moveTo(tuft.x + 6, tuft.y);
      ctx.quadraticCurveTo(tuft.x + 8 + sway * 0.4, tuft.y - tuft.h * 0.4, tuft.x + 9 + sway * 0.5, tuft.y - tuft.h * 0.6);
    }
    ctx.stroke();
    if (tuft.seed) {
      ctx.fillStyle = rgb(grassRed + 35, grassGreen + 22, grassBlue + 18);
      ctx.beginPath();
      ctx.ellipse(tuft.x + sway, tuft.y - tuft.h - 1, 1.1, 2.4, 0.15, 0, TAU);
      ctx.fill();
    }
  });

  drawWaterhole(ctx, state, time);

  // Golden dust motes.
  dust.forEach((particle) => {
    const x = particle.x + Math.sin(time * particle.speed + particle.phase) * 12;
    const y = particle.y + Math.cos(time * particle.speed * 0.7 + particle.phase) * 7;
    ctx.fillStyle = `rgba(255, 238, 185, ${particle.alpha + droughtGlow * 0.15})`;
    ctx.beginPath();
    ctx.arc(x, y, particle.r, 0, TAU);
    ctx.fill();
  });

  // Foot dust and hunt puffs behind the animals.
  state.puffs.forEach((puff) => {
    ctx.fillStyle = `rgba(255, 231, 183, ${Math.max(0, puff.life) * 0.4})`;
    ctx.beginPath();
    ctx.arc(puff.x, puff.y, puff.size + (1 - puff.life) * puff.grow, 0, TAU);
    ctx.fill();
  });

  // Animals, back to front.
  const animals = [
    ...state.gazelles.map((animal) => ({ type: 'gazelle', animal })),
    ...state.lionIcons.map((animal) => ({ type: 'lion', animal }))
  ].sort((a, b) => a.animal.y - b.animal.y);

  animals.forEach(({ type, animal }) => {
    if (type === 'gazelle') drawPulseGazelle(ctx, animal, time);
    else drawPulseLion(ctx, animal, time);
  });

  // Hunt rings sit above the herd for a moment.
  state.bursts.forEach((burst) => {
    const progress = 1 - burst.life;
    ctx.strokeStyle = `rgba(255, 226, 165, ${burst.life * 0.65})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(burst.x, burst.y, 10 + progress * 36, 4 + progress * 13, 0, 0, TAU);
    ctx.stroke();
  });

}

/* ---------- Graph ---------- */

function drawGraph(ctx, state, graphWidth, graphHeight, narrowGraph) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, graphWidth, graphHeight);
  const margin = narrowGraph
    ? { left: 72, right: 72, top: 66, bottom: 58 }
    : { left: 82, right: 82, top: 44, bottom: 48 };
  const fontSize = narrowGraph ? 17 : 12;
  const plotW = graphWidth - margin.left - margin.right;
  const plotH = graphHeight - margin.top - margin.bottom;
  const maxT = Math.max(10, Math.ceil(state.time / 5) * 5);
  const maxPrey = Math.max(120, Math.ceil(Math.max(state.prey, ...state.history.map((point) => point.prey)) / 50) * 50);
  const maxLion = Math.max(20, Math.ceil(Math.max(state.lions, ...state.history.map((point) => point.lions)) / 5) * 5);
  const X = (t) => margin.left + (t / maxT) * plotW;
  const YPrey = (n) => margin.top + plotH - (n / maxPrey) * plotH;
  const YLion = (n) => margin.top + plotH - (n / maxLion) * plotH;
  const baseline = graphHeight - margin.bottom;

  // Soft plot background.
  const plotGlow = ctx.createLinearGradient(0, margin.top, 0, baseline);
  plotGlow.addColorStop(0, '#fffdf8');
  plotGlow.addColorStop(1, '#fbf4e5');
  ctx.fillStyle = plotGlow;
  ctx.fillRect(margin.left, margin.top, plotW, plotH);

  ctx.strokeStyle = '#e5d7bd';
  ctx.lineWidth = 1;
  ctx.font = `600 ${fontSize}px "DM Sans", Arial, sans-serif`;
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i += 1) {
    const value = (maxPrey / 4) * i;
    const y = YPrey(value);
    ctx.beginPath();
    ctx.moveTo(margin.left, y);
    ctx.lineTo(graphWidth - margin.right, y);
    ctx.stroke();
    ctx.fillStyle = '#9a742d';
    ctx.fillText(formatNumber(Math.round(value)), margin.left - 8, y + fontSize * 0.35);
  }
  ctx.textAlign = 'left';
  for (let i = 0; i <= 4; i += 1) {
    const value = (maxLion / 4) * i;
    const y = YLion(value);
    ctx.fillStyle = '#bd624e';
    ctx.fillText(String(Math.round(value)), graphWidth - margin.right + 8, y + fontSize * 0.35);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#49645c';
  for (let t = 0; t <= maxT; t += 5) {
    const x = X(t);
    ctx.beginPath();
    ctx.moveTo(x, margin.top);
    ctx.lineTo(x, baseline);
    ctx.stroke();
    ctx.fillText(String(t), x, baseline + fontSize + 8);
  }

  ctx.strokeStyle = '#a99068';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(margin.left, margin.top);
  ctx.lineTo(margin.left, baseline);
  ctx.lineTo(graphWidth - margin.right, baseline);
  ctx.stroke();

  ctx.save();
  ctx.translate(18, margin.top + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#9a742d';
  ctx.textAlign = 'center';
  ctx.font = `700 ${fontSize}px "DM Sans", Arial, sans-serif`;
  ctx.fillText('Gazelles', 0, 0);
  ctx.restore();
  ctx.save();
  ctx.translate(graphWidth - 16, margin.top + plotH / 2);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#bd624e';
  ctx.textAlign = 'center';
  ctx.fillText('Lions', 0, 0);
  ctx.restore();
  ctx.fillStyle = '#49645c';
  ctx.textAlign = 'right';
  ctx.font = `600 ${fontSize}px "DM Sans", Arial, sans-serif`;
  ctx.fillText('Years', graphWidth - margin.right, graphHeight - 10);

  if (state.history.length > 1) {
    // Soft area under each line.
    ctx.save();
    ctx.beginPath();
    ctx.rect(margin.left, margin.top, plotW, plotH);
    ctx.clip();
    const fillArea = (key, Y, color) => {
      const first = state.history[0];
      const last = state.history[state.history.length - 1];
      ctx.beginPath();
      ctx.moveTo(X(first.t), baseline);
      state.history.forEach((point) => ctx.lineTo(X(point.t), Y(point[key])));
      ctx.lineTo(X(last.t), baseline);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };
    fillArea('prey', YPrey, 'rgba(214, 170, 92, 0.13)');
    fillArea('lions', YLion, 'rgba(189, 98, 78, 0.1)');
    ctx.restore();

    ctx.lineWidth = narrowGraph ? 5 : 3.5;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#d6aa5c';
    ctx.beginPath();
    state.history.forEach((point, index) => {
      const x = X(point.t);
      const y = YPrey(point.prey);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.strokeStyle = '#bd624e';
    ctx.beginPath();
    state.history.forEach((point, index) => {
      const x = X(point.t);
      const y = YLion(point.lions);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    const last = state.history[state.history.length - 1];
    const pulse = 3 + Math.sin(state.visualTime * 3.2) * 2;
    [
      [X(last.t), YPrey(last.prey), '#d6aa5c'],
      [X(last.t), YLion(last.lions), '#bd624e']
    ].forEach(([x, y, color]) => {
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, (narrowGraph ? 7 : 5.5) + pulse, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, narrowGraph ? 7 : 5.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#fffdf8';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }

  const legend = [
    ['Gazelles', '#d6aa5c'],
    ['Lions', '#bd624e']
  ];
  ctx.font = `600 ${narrowGraph ? 16 : 11}px "DM Sans", Arial, sans-serif`;
  ctx.textAlign = 'left';
  let lx = margin.left;
  legend.forEach(([label, color]) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(lx + 5, 16, 5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#49645c';
    ctx.fillText(label, lx + 15, 20);
    lx += narrowGraph ? 120 : 92;
  });
}

/* ---------- Public initializer ---------- */

export function initPulse() {
  const sceneCanvas = document.getElementById('pulse-canvas');
  const graphCanvas = document.getElementById('pulse-graph');
  if (!sceneCanvas || !graphCanvas) return;

  const sceneCtx = sceneCanvas.getContext('2d');
  const graphCtx = graphCanvas.getContext('2d');
  if (!sceneCtx || !graphCtx) return;

  const narrowGraph = window.matchMedia('(max-width: 720px)').matches;
  const graphWidth = narrowGraph ? 640 : PULSE_GRAPH_W;
  const graphHeight = PULSE_GRAPH_H;
  sceneCanvas.width = PULSE_W * DPR;
  sceneCanvas.height = PULSE_H * DPR;
  graphCanvas.width = graphWidth * DPR;
  graphCanvas.height = graphHeight * DPR;

  const state = {
    prey: 180,
    lions: 14,
    time: 0,
    visualTime: 0,
    rain: 0.7,
    hunt: 0.55,
    disease: 0.1,
    drought: 0,
    running: true,
    history: [{ t: 0, prey: 180, lions: 14 }],
    gazelles: [],
    lionIcons: [],
    puffs: [],
    bursts: [],
    grass: 0.8,
    visible: true,
    lastTime: 0,
    lastUi: 0,
    lastSample: 0,
    previousPrey: 180
  };

  const preyLabel = document.getElementById('pulse-prey');
  const lionLabel = document.getElementById('pulse-lion');
  const timeLabel = document.getElementById('pulse-time');
  const seasonLabel = document.getElementById('pulse-season');
  const note = document.getElementById('pulse-note');
  const rainSlider = document.getElementById('pulse-rain');
  const huntSlider = document.getElementById('pulse-hunt');
  const diseaseSlider = document.getElementById('pulse-disease');
  const rainValue = document.getElementById('pulse-rain-value');
  const huntValue = document.getElementById('pulse-hunt-value');
  const diseaseValue = document.getElementById('pulse-disease-value');
  const playButton = document.getElementById('pulse-play');
  const droughtButton = document.getElementById('pulse-drought');
  const resetButton = document.getElementById('pulse-reset');

  const gazelleHerds = [
    { x: 176, y: 334 },
    { x: 360, y: 306 },
    { x: 544, y: 350 }
  ];
  const lionTerritories = [
    { x: 214, y: 336 },
    { x: 376, y: 304 },
    { x: 538, y: 348 }
  ];

  const trees = [
    { x: 45, y: 230, s: 1.08, phase: 0.2 },
    { x: 168, y: 224, s: 0.82, phase: 1.1 },
    { x: 308, y: 230, s: 1.2, phase: 2.4 },
    { x: 459, y: 223, s: 0.78, phase: 3.6 },
    { x: 598, y: 230, s: 1.04, phase: 4.2 },
    { x: 674, y: 222, s: 0.66, phase: 5.3 }
  ];
  trees.forEach((tree) => {
    tree.leaves = Array.from({ length: 13 }, () => ({
      x: range(-24, 24),
      y: range(-58, -42),
      r: range(0.6, 1.3)
    }));
  });

  const tufts = Array.from({ length: 270 }, (_, index) => {
    let x = range(6, PULSE_W - 6);
    let y = range(230, PULSE_H - 8);
    let attempts = 0;
    while (attempts < 8 && ((x - 150) / 92) ** 2 + ((y - 365) / 27) ** 2 < 1.1) {
      x = range(6, PULSE_W - 6);
      y = range(230, PULSE_H - 8);
      attempts += 1;
    }
    return {
      x,
      y,
      h: range(7, 17) * (y > 330 ? 1.15 : 0.9),
      phase: random() * TAU,
      shade: range(-16, 18),
      front: y > 312 || index % 4 === 0,
      seed: random() < 0.23
    };
  }).sort((a, b) => a.y - b.y);

  const dust = Array.from({ length: 58 }, () => ({
    x: range(10, PULSE_W - 10),
    y: range(218, PULSE_H - 20),
    r: range(0.55, 1.7),
    phase: random() * TAU,
    speed: range(0.18, 0.55),
    alpha: range(0.22, 0.48)
  }));

  const birds = Array.from({ length: 6 }, () => ({
    x: range(0, PULSE_W),
    y: range(55, 166),
    size: range(1, 1.7),
    speed: range(7, 15),
    phase: random() * TAU,
    alpha: range(0.42, 0.66),
    scare: 0
  }));

  const clouds = Array.from({ length: 6 }, (_, index) => ({
    x: range(0, PULSE_W),
    y: 48 + index * 22,
    scale: range(0.9, 1.75),
    speed: range(1.5, 3.5),
    alpha: range(0.11, 0.2)
  }));

  const bushes = [
    { x: 92, y: 302, s: 1.05, phase: 0.4 },
    { x: 246, y: 390, s: 0.72, phase: 1.6 },
    { x: 438, y: 306, s: 1.15, phase: 2.8 },
    { x: 610, y: 386, s: 0.82, phase: 4.1 },
    { x: 508, y: 270, s: 0.62, phase: 5.2 }
  ];

  const patches = Array.from({ length: 16 }, () => ({
    x: range(10, PULSE_W - 10),
    y: range(232, PULSE_H - 10),
    rx: range(24, 92),
    ry: range(7, 22),
    angle: range(-0.4, 0.4),
    warm: random() < 0.55
  }));

  const syncControls = () => {
    state.rain = Number(rainSlider.value) / 100;
    state.hunt = Number(huntSlider.value) / 100;
    state.disease = Number(diseaseSlider.value) / 100;
    rainValue.textContent = rainSlider.value;
    huntValue.textContent = huntSlider.value;
    diseaseValue.textContent = diseaseSlider.value;
  };

  const makeGazelles = () => {
    const target = clamp(Math.ceil(state.prey / 9), 1, 32);
    while (state.gazelles.length < target) {
      const herd = gazelleHerds[state.gazelles.length % gazelleHerds.length];
      state.gazelles.push(pulseGazelle(
        herd.x + range(-54, 54),
        herd.y + range(-26, 26)
      ));
    }
    while (state.gazelles.length > target) state.gazelles.pop();
  };

  const makeLions = () => {
    const target = clamp(Math.ceil(state.lions / 3.5), 1, 10);
    while (state.lionIcons.length < target) {
      const territory = lionTerritories[state.lionIcons.length % lionTerritories.length];
      state.lionIcons.push(pulseLion(
        territory.x + range(-40, 40),
        territory.y + range(-20, 20)
      ));
    }
    while (state.lionIcons.length > target) state.lionIcons.pop();
  };

  const updateUi = () => {
    preyLabel.textContent = formatNumber(Math.round(state.prey));
    lionLabel.textContent = formatNumber(Math.round(state.lions));
    timeLabel.textContent = `Year ${state.time.toFixed(1)}`;
    if (seasonLabel) {
      seasonLabel.textContent = state.drought > 0
        ? 'Drought'
        : state.rain > 0.55
          ? 'Wet season'
          : 'Dry season';
    }
    let message = '';
    if (state.drought > 0) {
      message = '<strong>Drought.</strong> Grass is scarce. The gazelle birth rate falls and the lion population follows.';
    } else if (state.disease > 0.55) {
      message = '<strong>Disease is spreading.</strong> More gazelles die, so the food supply for lions shrinks.';
    } else if (state.lions > 30) {
      message = '<strong>Predation is intense.</strong> Lions are numerous and the gazelle death rate is high.';
    } else if (state.prey > 255) {
      message = '<strong>Food is limiting.</strong> Gazelles are near the grass ceiling, so competition slows growth.';
    } else if (state.prey < state.previousPrey - 1 && state.lions > 19) {
      message = '<strong>The predator is catching up.</strong> Gazelle numbers are falling while lions are still numerous.';
    } else if (state.prey > state.previousPrey + 1 && state.lions < 19) {
      message = '<strong>Grass is recovering.</strong> Gazelles respond first; the lion line will lag behind.';
    } else {
      message = '<strong>Watch the lag.</strong> The two lines rise and fall out of step: the predator follows its food.';
    }
    note.innerHTML = `<p>${message}</p>`;
    state.previousPrey = state.prey;
  };

  const addDust = (x, y, count, power) => {
    for (let i = 0; i < count; i += 1) {
      const angle = random() * TAU;
      const speed = range(5, 19) * power;
      state.puffs.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * 0.45 - 2,
        life: 1,
        size: range(3, 6),
        grow: range(10, 20)
      });
    }
    if (state.puffs.length > 80) state.puffs.splice(0, state.puffs.length - 80);
  };

  const updateGazelles = (dt) => {
    state.gazelles.forEach((animal) => {
      let nearest = null;
      let nearestDistance = Infinity;
      state.lionIcons.forEach((lion) => {
        const distance = Math.hypot(lion.x - animal.x, lion.y - animal.y);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = lion;
        }
      });

      const danger = nearest && nearestDistance < 104 ? 1 - nearestDistance / 104 : 0;
      animal.panic = Math.max(danger, animal.panic - dt * 0.8);

      let desiredX;
      let desiredY;
      let desiredSpeed;
      if (animal.panic > 0.16 && nearest) {
        const dx = animal.x - nearest.x;
        const dy = animal.y - nearest.y;
        const distance = Math.hypot(dx, dy) || 1;
        desiredSpeed = 26 + animal.panic * 26;
        const nx = dx / distance;
        const ny = dy / distance;
        desiredX = nx * desiredSpeed * 0.72 - ny * desiredSpeed * 0.52 * animal.turn;
        desiredY = ny * desiredSpeed * 0.36 + nx * desiredSpeed * 0.48 * animal.turn;
        desiredX += (animal.homeX - animal.x) * 0.018;
        desiredY += (animal.homeY - animal.y) * 0.018;
        animal.grazing = false;
      } else {
        animal.wander -= dt;
        const homeDx = animal.homeX - animal.x;
        const homeDy = animal.homeY - animal.y;
        const homeDistance = Math.hypot(homeDx, homeDy);
        if (homeDistance > 32) {
          desiredX = homeDx * 0.1;
          desiredY = homeDy * 0.1;
          animal.grazing = false;
        } else if (animal.wander <= 0) {
          animal.wander = range(1.6, 4.8);
          animal.grazing = random() < 0.62;
          const direction = random() < 0.5 ? -1 : 1;
          desiredSpeed = animal.grazing ? range(0, 4) : range(5, 9);
          desiredX = direction * desiredSpeed;
          desiredY = range(-2.5, 2.5);
        } else {
          desiredSpeed = animal.grazing ? 1.5 : 5;
          desiredX = animal.vx;
          desiredY = animal.vy;
        }
      }

      // Gentle separation keeps the herd from collapsing into one blob.
      let pushX = 0;
      let pushY = 0;
      state.gazelles.forEach((other) => {
        if (other === animal) return;
        const dx = animal.x - other.x;
        const dy = animal.y - other.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < 40) {
          pushX += (dx / distance) * (40 - distance) * 1.1;
          pushY += (dy / distance) * (40 - distance) * 0.8;
        }
      });

      // Edge steering prevents the herd from forming a column at the canvas rim.
      if (animal.x < 94) {
        desiredX = Math.abs(desiredX) + (94 - animal.x) * 0.9;
        desiredY += (animal.y < PULSE_H / 2 ? 1 : -1) * 6;
      } else if (animal.x > PULSE_W - 94) {
        desiredX = -Math.abs(desiredX) - (animal.x - (PULSE_W - 94)) * 0.9;
        desiredY += (animal.y < PULSE_H / 2 ? 1 : -1) * 6;
      }
      if (animal.y < 282) desiredY = Math.abs(desiredY) + (282 - animal.y) * 0.6;
      if (animal.y > PULSE_H - 40) desiredY = -Math.abs(desiredY) - (animal.y - (PULSE_H - 40)) * 0.5;

      [desiredX, desiredY] = steerAroundLandmarks(animal, desiredX, desiredY);
      animal.vx += (desiredX + pushX - animal.vx) * Math.min(1, dt * 3.2);
      animal.vy += (desiredY + pushY - animal.vy) * Math.min(1, dt * 3.2);

      if (animal.x < 56) { animal.x = 56; animal.vx = Math.abs(animal.vx) + 2; }
      if (animal.x > PULSE_W - 56) { animal.x = PULSE_W - 56; animal.vx = -Math.abs(animal.vx) - 2; }
      if (animal.y < 274) { animal.y = 274; animal.vy = Math.abs(animal.vy) + 1; }
      if (animal.y > PULSE_H - 30) { animal.y = PULSE_H - 30; animal.vy = -Math.abs(animal.vy) - 1; }

      animal.x += animal.vx * dt;
      animal.y += animal.vy * dt;
      animal.speed = Math.hypot(animal.vx, animal.vy);
      animal.gait += (1.2 + animal.speed * 0.19) * dt;
      if (animal.speed > 24) animal.flip = animal.vx < 0 ? -1 : 1;

      if (animal.speed > 18 && random() < dt * 7) {
        addDust(animal.x - animal.flip * 8, animal.y - 2, 1, 0.55);
      }
    });
  };

  const updateLions = (dt) => {
    state.lionIcons.forEach((lion) => {
      let nearest = null;
      let nearestDistance = Infinity;
      state.gazelles.forEach((gazelle) => {
        const distance = Math.hypot(gazelle.x - lion.x, gazelle.y - lion.y);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = gazelle;
        }
      });

      lion.rest = Math.max(0, lion.rest - dt);
      lion.stalk = nearestDistance < 150 && lion.rest === 0 ? clamp(1 - nearestDistance / 150, 0, 1) : 0;

      let desiredX = lion.vx;
      let desiredY = lion.vy;
      if (nearest && lion.rest === 0 && nearestDistance < 150) {
        const dx = nearest.x - lion.x;
        const dy = nearest.y - lion.y;
        const distance = Math.hypot(dx, dy) || 1;
        const chase = lion.stalk > 0.55 ? 25 + lion.stalk * 14 : 9 + lion.stalk * 8;
        const standOff = distance < 44 ? 0 : distance < 72 ? 0.35 : 1;
        desiredX = (dx / distance) * chase * standOff;
        desiredY = (dy / distance) * chase * 0.5 * standOff;
        desiredX += Math.cos(state.visualTime * 1.4 + lion.phase) * 3;
        desiredY += Math.sin(state.visualTime * 1.2 + lion.phase) * 2;
      } else if (nearest && lion.rest > 0) {
        const dx = nearest.x - lion.x;
        const dy = nearest.y - lion.y;
        const distance = Math.hypot(dx, dy) || 1;
        desiredX = -(dx / distance) * 12;
        desiredY = -(dy / distance) * 6;
      } else {
        const homeDx = lion.homeX - lion.x;
        const homeDy = lion.homeY - lion.y;
        desiredX = homeDx * 0.09 + Math.cos(state.visualTime * 0.6 + lion.phase) * 4;
        desiredY = homeDy * 0.09 + Math.sin(state.visualTime * 0.5 + lion.phase) * 2;
      }

      // Keep lions from walking through each other.
      state.lionIcons.forEach((other) => {
        if (other === lion) return;
        const dx = lion.x - other.x;
        const dy = lion.y - other.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < 84) {
          desiredX += (dx / distance) * (84 - distance) * 0.9;
          desiredY += (dy / distance) * (84 - distance) * 0.5;
        }
      });

      if (lion.stalk > 0) {
        desiredX += (lion.homeX - lion.x) * 0.02;
        desiredY += (lion.homeY - lion.y) * 0.02;
      }
      [desiredX, desiredY] = steerAroundLandmarks(lion, desiredX, desiredY);
      lion.vx += (desiredX - lion.vx) * Math.min(1, dt * 2.4);
      lion.vy += (desiredY - lion.vy) * Math.min(1, dt * 2.4);

      if (lion.x < 104) desiredX = Math.abs(desiredX) + (104 - lion.x) * 0.7;
      else if (lion.x > PULSE_W - 104) desiredX = -Math.abs(desiredX) - (lion.x - (PULSE_W - 104)) * 0.7;
      if (lion.y < 292) desiredY = Math.abs(desiredY) + (292 - lion.y) * 0.55;
      else if (lion.y > PULSE_H - 46) desiredY = -Math.abs(desiredY) - (lion.y - (PULSE_H - 46)) * 0.45;
      if (lion.x < 64) { lion.x = 64; lion.vx = Math.abs(lion.vx) + 2; }
      if (lion.x > PULSE_W - 64) { lion.x = PULSE_W - 64; lion.vx = -Math.abs(lion.vx) - 2; }
      if (lion.y < 284) { lion.y = 284; lion.vy = Math.abs(lion.vy) + 1; }
      if (lion.y > PULSE_H - 34) { lion.y = PULSE_H - 34; lion.vy = -Math.abs(lion.vy) - 1; }

      lion.x += lion.vx * dt;
      lion.y += lion.vy * dt;
      lion.speed = Math.hypot(lion.vx, lion.vy);
      lion.gait += (1 + lion.speed * 0.17) * dt;
      lion.flip = lion.vx < 0 ? -1 : 1;
      if (lion.speed > 18 && random() < dt * 4) {
        addDust(lion.x - lion.flip * 10, lion.y - 2, 1, 0.5);
      }

      if (nearest && nearestDistance < 42 && state.visualTime - lion.lastHunt > 4.5) {
        lion.lastHunt = state.visualTime;
        lion.rest = 3.6;
        addDust(lion.x + lion.flip * 12, lion.y - 3, 16, 1.3);
        state.bursts.push({ x: lion.x, y: lion.y - 2, life: 1 });
        state.gazelles.forEach((gazelle) => {
          if (Math.hypot(gazelle.x - lion.x, gazelle.y - lion.y) < 120) gazelle.panic = 1;
        });
        birds.forEach((bird) => {
          if (Math.abs(bird.x - lion.x) < 230) bird.scare = 1;
        });
      }
    });
  };

  const resolveCrowding = () => {
    const gazelles = state.gazelles;
    for (let i = 0; i < gazelles.length; i += 1) {
      for (let j = i + 1; j < gazelles.length; j += 1) {
        const a = gazelles[i];
        const b = gazelles[j];
        const dx = b.x - a.x;
        const dy = (b.y - a.y) * 1.35;
        const distance = Math.hypot(dx, dy);
        const minimum = 36;
        if (distance > 0.01 && distance < minimum) {
          const push = (minimum - distance) * 0.5;
          const nx = dx / distance;
          const ny = dy / distance;
          a.x -= nx * push;
          a.y -= ny * push / 1.35;
          b.x += nx * push;
          b.y += ny * push / 1.35;
        }
      }
    }
    state.lionIcons.forEach((lion) => {
      gazelles.forEach((gazelle) => {
        const dx = gazelle.x - lion.x;
        const dy = (gazelle.y - lion.y) * 1.3;
        const distance = Math.hypot(dx, dy);
        const minimum = 52;
        if (distance > 0.01 && distance < minimum) {
          const push = (minimum - distance) * 0.5;
          const nx = dx / distance;
          const ny = dy / distance;
          gazelle.x += nx * push * 0.7;
          gazelle.y += ny * push * 0.7 / 1.3;
          lion.x -= nx * push * 0.3;
          lion.y -= ny * push * 0.3 / 1.3;
        }
      });
    });
    for (let i = 0; i < state.lionIcons.length; i += 1) {
      for (let j = i + 1; j < state.lionIcons.length; j += 1) {
        const a = state.lionIcons[i];
        const b = state.lionIcons[j];
        const dx = b.x - a.x;
        const dy = (b.y - a.y) * 1.2;
        const distance = Math.hypot(dx, dy);
        const minimum = 70;
        if (distance > 0.01 && distance < minimum) {
          const push = (minimum - distance) * 0.5;
          const nx = dx / distance;
          const ny = dy / distance;
          a.x -= nx * push;
          a.y -= ny * push / 1.2;
          b.x += nx * push;
          b.y += ny * push / 1.2;
        }
      }
    }
    gazelles.forEach((animal) => {
      animal.x = clamp(animal.x, 58, PULSE_W - 58);
      animal.y = clamp(animal.y, 276, PULSE_H - 30);
    });
    state.lionIcons.forEach((lion) => {
      lion.x = clamp(lion.x, 64, PULSE_W - 64);
      lion.y = clamp(lion.y, 286, PULSE_H - 34);
    });
  };

  const updateEffects = (dt) => {
    state.puffs.forEach((puff) => {
      puff.life -= dt * 1.25;
      puff.x += puff.vx * dt;
      puff.y += puff.vy * dt;
      puff.vx *= 0.96;
      puff.vy *= 0.96;
    });
    state.puffs = state.puffs.filter((puff) => puff.life > 0);
    state.bursts.forEach((burst) => { burst.life -= dt * 1.5; });
    state.bursts = state.bursts.filter((burst) => burst.life > 0);
  };

  const step = (dt) => {
    const seasonal = 1 + 0.5 * Math.sin(state.time * 0.35);
    const droughtFactor = state.drought > 0 ? 0.3 : 1;
    const rain = clamp(state.rain * droughtFactor * seasonal, 0.08, 1);
    const capacity = 150 + rain * 220;
    const growth = 0.55 + rain * 0.35;
    const attack = 0.008 + state.hunt * 0.022;
    const preyGrowth = growth * state.prey * (1 - state.prey / capacity);
    const predation = attack * state.prey * state.lions;
    const diseaseLoss = state.disease * 0.12 * state.prey;
    const lionGrowth = 0.12 * attack * state.prey * state.lions;
    const lionLoss = 0.32 * state.lions;
    state.prey = Math.max(4, state.prey + (preyGrowth - predation - diseaseLoss) * dt);
    state.lions = Math.max(1, state.lions + (lionGrowth - lionLoss) * dt);
    state.time += dt;
    state.grass = clamp(rain * 1.08, 0.18, 1);
    if (state.drought > 0) {
      state.drought = Math.max(0, state.drought - dt);
      if (state.drought === 0) droughtButton.textContent = 'Trigger drought';
    }
    if (state.time - state.lastSample >= 0.1) {
      state.history.push({ t: state.time, prey: state.prey, lions: state.lions });
      state.lastSample = state.time;
      if (state.history.length > 1600) state.history.shift();
    }
  };

  const reset = () => {
    state.prey = 180;
    state.lions = 14;
    state.time = 0;
    state.visualTime = 0;
    state.drought = 0;
    state.running = true;
    state.history = [{ t: 0, prey: 180, lions: 14 }];
    state.gazelles = [];
    state.lionIcons = [];
    state.puffs = [];
    state.bursts = [];
    state.previousPrey = 180;
    state.lastTime = 0;
    state.lastUi = 0;
    state.lastSample = 0;
    rainSlider.value = '70';
    huntSlider.value = '55';
    diseaseSlider.value = '10';
    syncControls();
    makeGazelles();
    makeLions();
    playButton.textContent = 'Pause';
    droughtButton.textContent = 'Trigger drought';
    updateUi();
    drawScene(sceneCtx, state, trees, tufts, dust, birds, clouds, patches, bushes);
    drawGraph(graphCtx, state, graphWidth, graphHeight, narrowGraph);
  };

  const loop = (now) => {
    if (!state.lastTime) state.lastTime = now;
    const dtReal = Math.min(0.05, (now - state.lastTime) / 1000);
    state.lastTime = now;
    if (state.visible && !document.hidden) {
      state.visualTime += dtReal;
      if (state.running) {
        const dtSim = dtReal * 1.15;
        const steps = Math.max(1, Math.ceil(dtSim / 0.02));
        for (let i = 0; i < steps; i += 1) step(dtSim / steps);
        makeGazelles();
        makeLions();
        updateGazelles(dtReal);
        updateLions(dtReal);
        resolveCrowding();
        updateEffects(dtReal);
        if (now - state.lastUi > 140) {
          updateUi();
          state.lastUi = now;
        }
      } else {
        updateEffects(dtReal);
      }
      drawScene(sceneCtx, state, trees, tufts, dust, birds, clouds, patches, bushes);
      drawGraph(graphCtx, state, graphWidth, graphHeight, narrowGraph);
    }
    requestAnimationFrame(loop);
  };

  rainSlider.addEventListener('input', syncControls);
  huntSlider.addEventListener('input', syncControls);
  diseaseSlider.addEventListener('input', syncControls);
  playButton.addEventListener('click', () => {
    state.running = !state.running;
    playButton.textContent = state.running ? 'Pause' : 'Play';
    state.lastTime = 0;
  });
  droughtButton.addEventListener('click', () => {
    state.drought = 6;
    droughtButton.textContent = 'Drought active';
    updateUi();
  });
  resetButton.addEventListener('click', reset);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { state.visible = entry.isIntersecting; });
    }, { threshold: 0.02 });
    observer.observe(document.getElementById('pulse'));
  }

  syncControls();
  reset();
  requestAnimationFrame(loop);
}
