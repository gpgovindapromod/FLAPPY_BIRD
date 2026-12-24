import {
  DEFAULT_CUSTOM,
  getBirdDef,
  type AccessoryId,
  type BirdCustom,
  type BirdId,
  type Loadout,
  type PowerUpId,
  type WorldId,
} from './catalog';

export const W = 360, H = 640, FLOOR = 580;
export const BIRD_X = 90, R = 13, PIPE_W = 58, GAP = 155;
export const GRAVITY = 1100, FLAP_VELOCITY = -360, PIPE_SPEED = 150;
export const PIPE_TOP_MIN = 80, PIPE_TOP_MAX = FLOOR - GAP - 80, MAX_PIPE_DELTA = 140;
export const READY_DURATION = 1.5, HIT_STOP_DURATION = 0.12, SHAKE_DURATION = 0.28, OVER_COOLDOWN = 0.55;

export type Mode = 'home' | 'ready' | 'playing' | 'paused' | 'dying' | 'over';
export type Pipe = { x: number; top: number; passed: boolean };
export type Coin = { x: number; y: number; collected: boolean };
export type Particle = { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; r: number };
export type Game = {
  y: number;
  velocity: number;
  pipes: Pipe[];
  coins: Coin[];
  coinsCollected: number;
  shieldActive: boolean;
  activePowerUp: { id: PowerUpId; remaining: number } | null;
  score: number;
  elapsed: number;
  spawn: number;
  lastTop: number | null;
  groundOffset: number;
  readyTime: number;
  hitStop: number;
  shake: number;
  deathTime: number;
  overCooldown: number;
  particles: Particle[];
};

export function fresh(): Game {
  return {
    y: 285,
    velocity: 0,
    pipes: [],
    coins: [],
    coinsCollected: 0,
    shieldActive: false,
    activePowerUp: null,
    score: 0,
    elapsed: 0,
    spawn: 0.75,
    lastTop: null,
    groundOffset: 0,
    readyTime: READY_DURATION,
    hitStop: 0,
    shake: 0,
    deathTime: 0,
    overCooldown: 0,
    particles: [],
  };
}

function nextPipeTop(lastTop: number | null): number {
  if (lastTop === null) {
    return PIPE_TOP_MIN + Math.random() * (PIPE_TOP_MAX - PIPE_TOP_MIN);
  }
  const minTop = Math.max(PIPE_TOP_MIN, lastTop - MAX_PIPE_DELTA);
  const maxTop = Math.min(PIPE_TOP_MAX, lastTop + MAX_PIPE_DELTA);
  return minTop + Math.random() * (maxTop - minTop);
}

function circleRectHit(cx: number, cy: number, r: number, rx: number, ry: number, rw: number, rh: number): boolean {
  const nearestX = Math.max(rx, Math.min(cx, rx + rw));
  const nearestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return dx * dx + dy * dy < r * r;
}

function spawnScoreParticles(g: Game, x: number, y: number) {
  const colors = ['#fff6b0', '#ffd343', '#7ff0ff', '#ffffff'];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.4;
    const speed = 55 + Math.random() * 85;
    const maxLife = 0.35 + Math.random() * 0.25;
    g.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 25,
      life: maxLife,
      maxLife,
      color: colors[i % colors.length],
      r: 2.2 + Math.random() * 2.2,
    });
  }
}

export function spawnFlapFeathers(g: Game) {
  if (g.particles.length > 36) return;
  const colors = ['#fff5d6', '#ffb703', '#fb8500'];
  for (let i = 0; i < 3; i++) {
    const maxLife = 0.28 + Math.random() * 0.14;
    g.particles.push({
      x: BIRD_X - 10 - Math.random() * 6,
      y: g.y + 4 + (Math.random() - 0.5) * 6,
      vx: -55 - Math.random() * 45,
      vy: 15 + (Math.random() - 0.5) * 45,
      life: maxLife,
      maxLife,
      color: colors[i % colors.length],
      r: 2.2 + Math.random() * 1.4,
    });
  }
}

export function stepParticles(g: Game, dt: number) {
  for (const pt of g.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 180 * dt;
    pt.life -= dt;
  }
  g.particles = g.particles.filter(pt => pt.life > 0);
}

export function step(g: Game, rawDt: number): { scored: boolean; hit: boolean; coin: boolean; shieldBroken: boolean } {
  const slowFactor = g.activePowerUp?.id === 'slow' ? 0.65 : 1;
  const dt = rawDt * slowFactor;
  if (g.activePowerUp) {
    g.activePowerUp.remaining -= rawDt;
    if (g.activePowerUp.remaining <= 0) g.activePowerUp = null;
  }

  g.elapsed += dt;
  g.groundOffset = (g.groundOffset + PIPE_SPEED * dt) % 24;
  g.velocity += GRAVITY * dt;
  g.y += g.velocity * dt;
  g.spawn -= dt;
  if (g.spawn <= 0) {
    const top = nextPipeTop(g.lastTop);
    g.lastTop = top;
    const x = W + 5;
    g.pipes.push({ x, top, passed: false });
    if (Math.random() < 0.6) {
      g.coins.push({
        x: x + PIPE_W / 2,
        y: top + GAP / 2 + (Math.random() - 0.5) * 32,
        collected: false,
      });
    }
    g.spawn += 1.65;
  }
  let scored = false;
  for (const p of g.pipes) {
    p.x -= PIPE_SPEED * dt;
    if (!p.passed && p.x + PIPE_W < BIRD_X - R) {
      p.passed = true;
      g.score += g.activePowerUp?.id === 'boost' ? 2 : 1;
      scored = true;
      spawnScoreParticles(g, BIRD_X + 12, g.y);
    }
  }
  g.pipes = g.pipes.filter(p => p.x + PIPE_W > 0);

  let coin = false;
  const magnetOn = g.activePowerUp?.id === 'magnet';
  for (const cn of g.coins) {
    cn.x -= PIPE_SPEED * dt;
    if (!cn.collected) {
      const dx = BIRD_X - cn.x;
      const dy = g.y - cn.y;
      const dist = Math.hypot(dx, dy);
      if (magnetOn && dist < 130 && dist > 1) {
        cn.x += (dx / dist) * 240 * rawDt;
        cn.y += (dy / dist) * 240 * rawDt;
      }
      if (dist < R + 12) {
        cn.collected = true;
        g.coinsCollected++;
        coin = true;
        spawnScoreParticles(g, cn.x, cn.y);
      }
    }
  }
  g.coins = g.coins.filter(cn => !cn.collected && cn.x > -24);

  stepParticles(g, rawDt);

  const hit =
    g.y - R <= 0 ||
    g.y + R >= FLOOR ||
    g.pipes.some(
      p =>
        circleRectHit(BIRD_X, g.y, R, p.x, 0, PIPE_W, p.top) ||
        circleRectHit(BIRD_X, g.y, R, p.x, p.top + GAP, PIPE_W, FLOOR - p.top - GAP)
    );
  if (hit && g.shieldActive) {
    g.shieldActive = false;
    g.velocity = -260;
    g.y = Math.max(R + 10, Math.min(FLOOR - R - 10, g.y));
    g.pipes = g.pipes.filter(p => !(BIRD_X + R + 14 > p.x && BIRD_X - R - 14 < p.x + PIPE_W));
    spawnScoreParticles(g, BIRD_X, g.y);
    return { scored, hit: false, coin, shieldBroken: true };
  }
  return { scored, hit, coin, shieldBroken: false };
}

export function stepDying(g: Game, dt: number): boolean {
  g.deathTime += dt;
  if (g.shake > 0) g.shake = Math.max(0, g.shake - dt);
  stepParticles(g, dt);
  if (g.hitStop > 0) {
    g.hitStop = Math.max(0, g.hitStop - dt);
    return false;
  }
  g.velocity += GRAVITY * 1.25 * dt;
  g.y = Math.min(FLOOR - R, g.y + g.velocity * dt);
  return g.y >= FLOOR - R && g.deathTime >= 0.45;
}

function circle(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function drawIsland(c: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);

  // Rocky underside
  c.fillStyle = '#5a7894';
  c.beginPath();
  c.moveTo(-28, 0);
  c.lineTo(28, 0);
  c.lineTo(14, 18);
  c.lineTo(3, 28);
  c.lineTo(-10, 16);
  c.closePath();
  c.fill();

  c.fillStyle = '#7395b3';
  c.beginPath();
  c.moveTo(-22, 0);
  c.lineTo(8, 0);
  c.lineTo(2, 16);
  c.lineTo(-10, 14);
  c.closePath();
  c.fill();

  // Grass cap
  c.fillStyle = '#5cc98e';
  c.beginPath();
  c.ellipse(0, 0, 31, 8, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#8ef0b2';
  c.beginPath();
  c.ellipse(-4, -2, 22, 4, 0, 0, Math.PI * 2);
  c.fill();

  // Tiny decorative tree
  c.fillStyle = '#6d4c3d';
  c.fillRect(10, -14, 4, 10);
  circle(c, 12, -16, 7, '#2d936c');
  circle(c, 10, -18, 4.5, '#52c48c');
  c.restore();
}

function drawAccessory(c: CanvasRenderingContext2D, acc: AccessoryId) {
  if (acc === 'none') return;
  if (acc === 'crown') {
    c.fillStyle = '#ffd166';
    c.strokeStyle = '#1b2a41';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-6, -12);
    c.lineTo(-8, -23);
    c.lineTo(-2, -18);
    c.lineTo(2, -25);
    c.lineTo(6, -18);
    c.lineTo(10, -22);
    c.lineTo(8, -12);
    c.closePath();
    c.fill();
    c.stroke();
    circle(c, 2, -16, 1.5, '#ff4d6d');
  } else if (acc === 'goggles') {
    c.strokeStyle = '#1b2a41';
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-14, -6);
    c.lineTo(4, -6);
    c.stroke();
    circle(c, 7.5, -4.5, 7, '#5a3a1e');
    circle(c, 7.5, -4.5, 5, '#80edff');
    circle(c, 9.5, -6, 1.8, '#ffffff');
  } else if (acc === 'halo') {
    c.strokeStyle = '#fff3b0';
    c.lineWidth = 2.6;
    c.beginPath();
    c.ellipse(0, -20, 10, 3.2, -0.05, 0, Math.PI * 2);
    c.stroke();
  } else if (acc === 'headband') {
    c.fillStyle = '#e63946';
    c.beginPath();
    c.roundRect(-14, -10.5, 27, 4.5, 2);
    c.fill();
    c.beginPath();
    c.moveTo(-14, -8.5);
    c.lineTo(-23, -11);
    c.lineTo(-21, -5.5);
    c.closePath();
    c.fill();
  }
}

function drawBirdModel(
  c: CanvasRenderingContext2D,
  birdId: BirdId,
  custom: BirdCustom,
  elapsed: number,
  velocity: number,
  floating: boolean,
  dead: boolean
) {
  const def = getBirdDef(birdId);
  const body = custom.bodyColor ?? def.defaultBody;
  const wing = custom.wingColor ?? def.defaultWing;
  const scarf = custom.scarfColor ?? def.defaultScarf;
  const flapCycle = dead ? 0 : Math.sin(elapsed * (floating ? 10 : 20));
  const wingTilt = dead ? 0.55 : flapCycle * 0.45 - (velocity < -80 ? 0.25 : 0);

  if (birdId === 'robo') {
    // Antenna
    c.strokeStyle = '#1b2a41';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-2, -13);
    c.lineTo(-4, -22);
    c.stroke();
    circle(c, -4, -23, 3, Math.sin(elapsed * 8) > 0 && !dead ? '#ff4d6d' : '#ffd166');

    // Thruster flame behind tail
    if (!dead) {
      c.fillStyle = '#4cc9f0';
      c.beginPath();
      c.moveTo(-16, -2);
      c.lineTo(-26 - Math.abs(flapCycle) * 6, 1);
      c.lineTo(-16, 4);
      c.closePath();
      c.fill();
    }

    // Armoured rounded-box chassis
    c.fillStyle = body;
    c.strokeStyle = '#1b2a41';
    c.lineWidth = 2.4;
    c.beginPath();
    c.roundRect(-16, -13, 32, 26, 9);
    c.fill();
    c.stroke();

    // Metallic chest plate
    c.fillStyle = '#ffffff45';
    c.beginPath();
    c.roundRect(-10, 3, 20, 7, 3);
    c.fill();

    // Scarfed collar stripe
    c.fillStyle = scarf;
    c.fillRect(-13, 8, 26, 3.5);

    // Beak cone
    c.fillStyle = '#ff9f1c';
    c.strokeStyle = '#1b2a41';
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(15, -3);
    c.lineTo(26, 2);
    c.lineTo(15, 7);
    c.closePath();
    c.fill();
    c.stroke();

    // Visor eye
    c.fillStyle = '#102033';
    c.beginPath();
    c.roundRect(0, -9, 14, 9, 4);
    c.fill();
    c.fillStyle = dead ? '#ff4d6d' : '#72efdd';
    c.beginPath();
    c.roundRect(2.5, -6.5, 9, 4, 2);
    c.fill();

    // Jet wing
    c.save();
    c.translate(-5, 2);
    c.rotate(wingTilt);
    c.fillStyle = wing;
    c.strokeStyle = '#1b2a41';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(-12, -4, 18, 9, 4);
    c.fill();
    c.stroke();
    circle(c, -8, 0.5, 1.4, '#1b2a41');
    circle(c, 2, 0.5, 1.4, '#1b2a41');
    c.restore();

    drawAccessory(c, custom.accessory);
    return;
  }

  // Flowing scarf tail (non-robo)
  c.fillStyle = scarf;
  c.beginPath();
  c.moveTo(-6, 6);
  c.quadraticCurveTo(-20, 8 + flapCycle * 3, -27, 4 - flapCycle * 2);
  c.lineTo(-24, 11 - flapCycle * 2);
  c.quadraticCurveTo(-15, 13 + flapCycle * 2, -5, 11);
  c.closePath();
  c.fill();

  // Distinct tail silhouettes
  if (birdId === 'bluejay') {
    c.fillStyle = '#1b2a41';
    c.beginPath();
    c.moveTo(-14, -1);
    c.lineTo(-28, -6);
    c.lineTo(-25, 2);
    c.lineTo(-27, 7);
    c.lineTo(-14, 5);
    c.closePath();
    c.fill();
  } else if (birdId === 'ember') {
    c.fillStyle = '#ffb703';
    c.beginPath();
    c.moveTo(-13, -3);
    c.lineTo(-26, -9 - flapCycle * 2);
    c.lineTo(-20, 0);
    c.lineTo(-27, 6 + flapCycle * 2);
    c.lineTo(-13, 5);
    c.closePath();
    c.fill();
  } else if (birdId === 'phoenix') {
    c.fillStyle = '#ff006e';
    c.beginPath();
    c.moveTo(-12, -2);
    c.quadraticCurveTo(-26, -12, -31, -4 - flapCycle * 2);
    c.quadraticCurveTo(-24, 2, -12, 4);
    c.closePath();
    c.fill();
    circle(c, -28, -3 - flapCycle * 2, 3.2, '#ffe066');
  } else if (birdId === 'parrot') {
    c.fillStyle = '#ff3864';
    c.beginPath();
    c.moveTo(-13, -1);
    c.lineTo(-32, -4 - flapCycle * 2);
    c.lineTo(-29, 2);
    c.lineTo(-13, 4);
    c.closePath();
    c.fill();
    c.fillStyle = '#38b6ff';
    c.beginPath();
    c.moveTo(-13, 2);
    c.lineTo(-28, 7 + flapCycle * 2);
    c.lineTo(-24, 10);
    c.lineTo(-12, 6);
    c.closePath();
    c.fill();
  } else if (birdId === 'owl') {
    c.fillStyle = '#4a3b5c';
    c.beginPath();
    c.moveTo(-13, -1);
    c.lineTo(-22, -4);
    c.lineTo(-20, 5);
    c.lineTo(-13, 5);
    c.closePath();
    c.fill();
  } else if (birdId === 'penguin') {
    c.fillStyle = '#1b2a41';
    c.beginPath();
    c.moveTo(-13, 2);
    c.lineTo(-21, 5);
    c.lineTo(-14, 9);
    c.closePath();
    c.fill();
  } else if (birdId === 'dragon') {
    c.strokeStyle = '#6a040f';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(-14, 2);
    c.quadraticCurveTo(-22, 4 + flapCycle * 2, -29, 0);
    c.stroke();
    c.fillStyle = '#faa307';
    c.beginPath();
    c.moveTo(-27, 0);
    c.lineTo(-34, -5);
    c.lineTo(-31, 0);
    c.lineTo(-34, 5);
    c.closePath();
    c.fill();
  } else {
    c.fillStyle = '#1d6fa5';
    c.beginPath();
    c.moveTo(-14, -2);
    c.lineTo(-24, -8);
    c.lineTo(-21, 1);
    c.lineTo(-25, 6);
    c.lineTo(-14, 5);
    c.closePath();
    c.fill();
  }

  // Distinct head crests
  if (birdId === 'bluejay') {
    c.fillStyle = body;
    c.strokeStyle = '#1b2a41';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-4, -12);
    c.lineTo(-12, -22);
    c.lineTo(4, -13);
    c.closePath();
    c.fill();
    c.stroke();
  } else if (birdId === 'ember') {
    c.fillStyle = '#ffb703';
    c.beginPath();
    c.moveTo(-5, -11);
    c.lineTo(-8, -22);
    c.lineTo(-1, -15);
    c.lineTo(3, -24);
    c.lineTo(7, -14);
    c.lineTo(10, -19);
    c.lineTo(8, -11);
    c.closePath();
    c.fill();
  } else if (birdId === 'phoenix') {
    c.fillStyle = '#ffe066';
    c.beginPath();
    c.moveTo(-2, -13);
    c.quadraticCurveTo(-12, -26, -18, -20);
    c.quadraticCurveTo(-8, -16, 2, -13);
    c.closePath();
    c.fill();
    circle(c, -16, -20, 2.5, '#ff006e');
  } else if (birdId === 'parrot') {
    c.fillStyle = '#ff3864';
    c.beginPath();
    c.moveTo(-1, -13);
    c.lineTo(-6, -22);
    c.lineTo(2, -15);
    c.lineTo(5, -21);
    c.lineTo(7, -13);
    c.closePath();
    c.fill();
  } else if (birdId === 'owl') {
    c.fillStyle = '#4a3b5c';
    c.beginPath();
    c.moveTo(-7, -11);
    c.lineTo(-11, -21);
    c.lineTo(-2, -13);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(4, -12);
    c.lineTo(8, -21);
    c.lineTo(11, -10);
    c.closePath();
    c.fill();
  } else if (birdId === 'penguin') {
    // Sleek rounded head, tiny feather tuft
    circle(c, -2, -13, 3, body);
  } else if (birdId === 'dragon') {
    c.fillStyle = '#faa307';
    c.strokeStyle = '#1b2a41';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-4, -12);
    c.lineTo(-13, -24);
    c.lineTo(-1, -14);
    c.closePath();
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(4, -12);
    c.lineTo(-2, -23);
    c.lineTo(8, -13);
    c.closePath();
    c.fill();
    c.stroke();
  } else {
    c.fillStyle = '#ffd166';
    c.beginPath();
    c.moveTo(-2, -13);
    c.lineTo(-7, -21);
    c.lineTo(1, -16);
    c.lineTo(4, -22);
    c.lineTo(6, -13);
    c.closePath();
    c.fill();
  }

  // Main body silhouette
  c.fillStyle = '#1b2a41';
  c.beginPath();
  c.ellipse(0, 0, 18.5, 14.5, 0, 0, Math.PI * 2);
  c.fill();

  c.fillStyle = body;
  c.beginPath();
  c.ellipse(0, 0, 16.5, 12.5, 0, 0, Math.PI * 2);
  c.fill();

  // Cream/white belly patch
  c.fillStyle = birdId === 'bluejay' ? '#f1f7ff' : '#fff3c4';
  c.beginPath();
  c.ellipse(3, 6, 10, 5.5, -0.1, 0, Math.PI * 2);
  c.fill();

  // Animated wing
  c.save();
  c.translate(-5, 2);
  c.rotate(wingTilt);
  c.fillStyle = '#1b2a41';
  c.beginPath();
  if (birdId === 'phoenix' || birdId === 'ember') {
    c.moveTo(6, 0);
    c.quadraticCurveTo(-2, -8, -14, -1);
    c.quadraticCurveTo(-8, 7, 6, 5);
    c.closePath();
  } else {
    c.ellipse(-3, 2, 10.5, 6.8, -0.25, 0, Math.PI * 2);
  }
  c.fill();
  c.fillStyle = wing;
  c.beginPath();
  if (birdId === 'phoenix' || birdId === 'ember') {
    c.moveTo(4, 0.5);
    c.quadraticCurveTo(-2, -6, -11.5, -0.5);
    c.quadraticCurveTo(-6, 5.5, 4, 3.8);
    c.closePath();
  } else {
    c.ellipse(-3, 1.5, 9, 5.3, -0.25, 0, Math.PI * 2);
  }
  c.fill();
  c.fillStyle = '#ffffff70';
  c.beginPath();
  c.ellipse(-1, 0, 5, 2, -0.25, 0, Math.PI * 2);
  c.fill();
  c.restore();

  // Beak
  c.fillStyle = '#1b2a41';
  c.beginPath();
  c.moveTo(12, -2);
  c.lineTo(26, 2.5);
  c.lineTo(12, 8);
  c.closePath();
  c.fill();
  c.fillStyle = birdId === 'bluejay' ? '#4a5d73' : '#ff6b35';
  c.beginPath();
  c.moveTo(13, -0.5);
  c.lineTo(23.5, 2.5);
  c.lineTo(13, 4);
  c.closePath();
  c.fill();
  c.fillStyle = birdId === 'bluejay' ? '#2c3a4a' : '#e63946';
  c.beginPath();
  c.moveTo(13, 4);
  c.lineTo(22.5, 2.8);
  c.lineTo(13, 6.6);
  c.closePath();
  c.fill();

  // Expressive eye
  circle(c, 7.5, -4.5, 6.2, '#1b2a41');
  circle(c, 7.5, -4.5, 5, '#ffffff');
  if (dead) {
    c.strokeStyle = '#1b2a41';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(5.2, -6.8);
    c.lineTo(9.8, -2.2);
    c.moveTo(9.8, -6.8);
    c.lineTo(5.2, -2.2);
    c.stroke();
  } else {
    circle(c, 9.2, -4.5, 2.5, '#1b2a41');
    circle(c, 10, -5.5, 0.95, '#ffffff');
    c.strokeStyle = '#1b2a41';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(3, -10.2);
    c.lineTo(12.2, -8.8);
    c.stroke();
  }

  // Scarf collar
  c.fillStyle = scarf;
  c.beginPath();
  c.ellipse(0, 9.5, 8.5, 2.6, 0.08, 0, Math.PI * 2);
  c.fill();

  drawAccessory(c, custom.accessory);
}

function drawBird(c: CanvasRenderingContext2D, g: Game, mode: Mode, loadout: Loadout) {
  const floating = mode === 'home' || mode === 'ready';
  const dead = mode === 'dying' || mode === 'over';
  const y = floating ? 285 + Math.sin(g.elapsed * 3.2) * 8 : g.y;
  const angle = floating
    ? Math.sin(g.elapsed * 3.2) * 0.07
    : dead
      ? Math.min(Math.PI / 2, g.deathTime * 4.2)
      : Math.max(-0.42, Math.min(0.95, g.velocity / 800));

  c.save();
  c.translate(BIRD_X, y);
  c.rotate(angle);
  drawBirdModel(c, loadout.birdId, loadout.custom, g.elapsed, g.velocity, floating, dead);
  c.restore();
}

type WorldTheme = {
  sky: [string, string, string];
  sunColor: string;
  sunGlow: string;
  cloudFar: string;
  cloudNear: string;
  hillFar: string;
  hillNear: string;
  pipeColors: [string, string, string, string];
  pipeCap: [string, string, string, string];
  pipeStroke: string;
  groundTop: string;
  groundStripe: string;
  groundEdge: string;
  dirt: string;
  dirtSpeck: string;
};

const WORLD_THEMES: Record<WorldId, WorldTheme> = {
  sky: {
    sky: ['#2a9df4', '#6cd4ff', '#d8f8ff'],
    sunColor: '#fff9d6ee',
    sunGlow: '#ffe69a00',
    cloudFar: '#ffffff85',
    cloudNear: '#ffffffc9',
    hillFar: '#7cd6a8',
    hillNear: '#5ec48e',
    pipeColors: ['#1e6f5c', '#7bf1a8', '#38b000', '#185e46'],
    pipeCap: ['#207a60', '#9bf6c4', '#38b000', '#16523e'],
    pipeStroke: '#124034',
    groundTop: '#52c45e',
    groundStripe: '#38a34a',
    groundEdge: '#1e602e',
    dirt: '#e8b968',
    dirtSpeck: '#d19b47',
  },
  valley: {
    sky: ['#3fa3d8', '#8ad8f0', '#e4fae8'],
    sunColor: '#fffbe0ee',
    sunGlow: '#fff3a000',
    cloudFar: '#ffffff78',
    cloudNear: '#ffffffbf',
    hillFar: '#4ea86d',
    hillNear: '#2f855a',
    pipeColors: ['#2d6a4f', '#95d5b2', '#40916c', '#1b4332'],
    pipeCap: ['#2d6a4f', '#b7e4c7', '#40916c', '#1b4332'],
    pipeStroke: '#143125',
    groundTop: '#67b848',
    groundStripe: '#4b9631',
    groundEdge: '#264d19',
    dirt: '#c48f5a',
    dirtSpeck: '#a87544',
  },
  sunset: {
    sky: ['#4a2c6b', '#d95d5c', '#ffb86b'],
    sunColor: '#ffe082f0',
    sunGlow: '#ff704300',
    cloudFar: '#ffd6ba66',
    cloudNear: '#ffb5a7aa',
    hillFar: '#8f3d58',
    hillNear: '#5c2642',
    pipeColors: ['#7a3e2d', '#f4a261', '#c85a32', '#52251a'],
    pipeCap: ['#8d4732', '#ffd1a3', '#c85a32', '#461e14'],
    pipeStroke: '#33150e',
    groundTop: '#d4743b',
    groundStripe: '#b05625',
    groundEdge: '#59250d',
    dirt: '#8f472e',
    dirtSpeck: '#6e321e',
  },
  frozen: {
    sky: ['#1b3b6f', '#4ea8de', '#e0f7ff'],
    sunColor: '#e8f9ffee',
    sunGlow: '#90e0ef00',
    cloudFar: '#d8f3ff80',
    cloudNear: '#f0faffd0',
    hillFar: '#8ab6d6',
    hillNear: '#6290b5',
    pipeColors: ['#2a6f97', '#a9d6e5', '#468faf', '#1a4966'],
    pipeCap: ['#3581ab', '#d8f3ff', '#468faf', '#184059'],
    pipeStroke: '#102e42',
    groundTop: '#e3f5ff',
    groundStripe: '#b9e2fa',
    groundEdge: '#3e6f91',
    dirt: '#8cb8d6',
    dirtSpeck: '#6e9cbd',
  },
};

function drawWorldBackdrop(c: CanvasRenderingContext2D, worldId: WorldId, elapsed: number) {
  const t = WORLD_THEMES[worldId];
  const sky = c.createLinearGradient(0, 0, 0, FLOOR);
  sky.addColorStop(0, t.sky[0]);
  sky.addColorStop(0.55, t.sky[1]);
  sky.addColorStop(1, t.sky[2]);
  c.fillStyle = sky;
  c.fillRect(-10, -10, W + 20, H + 20);

  // Sun / Arctic moon
  const sunY = worldId === 'sunset' ? 250 : 90;
  const sun = c.createRadialGradient(285, sunY, 8, 285, sunY, worldId === 'sunset' ? 120 : 95);
  sun.addColorStop(0, t.sunColor);
  sun.addColorStop(1, t.sunGlow);
  c.fillStyle = sun;
  c.beginPath();
  c.arc(285, sunY, worldId === 'sunset' ? 120 : 95, 0, Math.PI * 2);
  c.fill();

  // Far clouds
  const farOffset = (elapsed * 8) % 200;
  for (let i = -1; i < 4; i++) {
    const x = i * 200 - farOffset, y = 78 + (i % 2 === 0 ? 0 : 62);
    circle(c, x + 28, y, 18, t.cloudFar);
    circle(c, x + 50, y - 9, 25, t.cloudFar);
    circle(c, x + 76, y, 18, t.cloudFar);
  }

  // World-specific mid scenery
  if (worldId === 'sky') {
    const islandOffset = (elapsed * 16) % 440;
    drawIsland(c, 95 - islandOffset, 305, 0.9);
    drawIsland(c, 320 - islandOffset, 255, 0.72);
    drawIsland(c, 535 - islandOffset, 305, 0.9);
    drawIsland(c, 760 - islandOffset, 255, 0.72);
  } else if (worldId === 'frozen') {
    const peakOffset = (elapsed * 14) % 160;
    for (let x = -80; x < W + 160; x += 160) {
      const px = x - peakOffset;
      c.fillStyle = '#5c8ab0';
      c.beginPath();
      c.moveTo(px, FLOOR);
      c.lineTo(px + 80, 320);
      c.lineTo(px + 160, FLOOR);
      c.closePath();
      c.fill();
      c.fillStyle = '#eaf8ff';
      c.beginPath();
      c.moveTo(px + 54, 405);
      c.lineTo(px + 80, 320);
      c.lineTo(px + 106, 405);
      c.lineTo(px + 80, 385);
      c.closePath();
      c.fill();
    }
  } else if (worldId === 'sunset') {
    const mesaOffset = (elapsed * 14) % 180;
    c.fillStyle = '#732e4a';
    for (let x = -60; x < W + 180; x += 180) {
      const mx = x - mesaOffset;
      c.fillRect(mx + 20, FLOOR - 140, 80, 140);
      c.fillRect(mx, FLOOR - 90, 120, 90);
    }
  }

  // Near clouds
  const nearOffset = (elapsed * 22) % 220;
  for (let i = -1; i < 4; i++) {
    const x = i * 220 - nearOffset, y = 175 + (i % 2 === 0 ? 0 : 38);
    circle(c, x + 24, y, 14, t.cloudNear);
    circle(c, x + 42, y - 7, 19, t.cloudNear);
    circle(c, x + 62, y, 13, t.cloudNear);
  }

  // Distant rolling hills
  c.fillStyle = t.hillFar;
  for (let x = -40; x < W + 80; x += 90) {
    const hx = x - ((elapsed * 18) % 90);
    c.beginPath();
    c.arc(hx, FLOOR - 6, 52, Math.PI, 0);
    c.fill();
  }
  c.fillStyle = t.hillNear;
  for (let x = -20; x < W + 80; x += 72) {
    const hx = x - ((elapsed * 30) % 72);
    c.beginPath();
    c.arc(hx, FLOOR + 2, 42, Math.PI, 0);
    c.fill();
  }
}

export function drawBirdPreview(
  c: CanvasRenderingContext2D,
  width: number,
  height: number,
  birdId: BirdId,
  custom: BirdCustom,
  elapsed: number
) {
  c.clearRect(0, 0, width, height);
  c.save();
  c.translate(width / 2, height / 2 + Math.sin(elapsed * 3) * 3);
  const scale = Math.min(width, height) / 56;
  c.scale(scale, scale);
  drawBirdModel(c, birdId, custom, elapsed, 0, true, false);
  c.restore();
}

export function drawWorldPreview(
  c: CanvasRenderingContext2D,
  width: number,
  height: number,
  worldId: WorldId,
  elapsed: number
) {
  c.save();
  c.scale(width / W, height / H);
  drawWorldBackdrop(c, worldId, elapsed);
  const t = WORLD_THEMES[worldId];
  c.fillStyle = t.groundTop;
  c.fillRect(0, FLOOR, W, 14);
  c.fillStyle = t.dirt;
  c.fillRect(0, FLOOR + 14, W, H - FLOOR - 14);
  c.restore();
}

const DEFAULT_LOADOUT: Loadout = {
  birdId: 'classic',
  worldId: 'sky',
  custom: DEFAULT_CUSTOM,
};

export function draw(c: CanvasRenderingContext2D, g: Game, mode: Mode, loadout: Loadout = DEFAULT_LOADOUT) {
  const t = WORLD_THEMES[loadout.worldId];
  c.save();
  if (g.shake > 0 && mode === 'dying') {
    const mag = 5 * (g.shake / SHAKE_DURATION);
    c.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
  }

  drawWorldBackdrop(c, loadout.worldId, g.elapsed);

  // Stylized arcade pipes
  for (const p of g.pipes) {
    for (const [y, height, capY] of [[0, p.top, p.top - 22], [p.top + GAP, FLOOR - p.top - GAP, p.top + GAP]]) {
      const grad = c.createLinearGradient(p.x, 0, p.x + PIPE_W, 0);
      grad.addColorStop(0, t.pipeColors[0]);
      grad.addColorStop(0.24, t.pipeColors[1]);
      grad.addColorStop(0.5, t.pipeColors[2]);
      grad.addColorStop(1, t.pipeColors[3]);
      c.fillStyle = grad;
      c.fillRect(p.x + 4, y, PIPE_W - 8, height);
      c.strokeStyle = t.pipeStroke;
      c.lineWidth = 2;
      c.strokeRect(p.x + 4, y, PIPE_W - 8, height);

      c.fillStyle = '#ffffff40';
      c.fillRect(p.x + 12, y, 5, height);

      const capGrad = c.createLinearGradient(p.x, 0, p.x + PIPE_W, 0);
      capGrad.addColorStop(0, t.pipeCap[0]);
      capGrad.addColorStop(0.28, t.pipeCap[1]);
      capGrad.addColorStop(0.65, t.pipeCap[2]);
      capGrad.addColorStop(1, t.pipeCap[3]);
      c.fillStyle = capGrad;
      c.fillRect(p.x, capY, PIPE_W, 22);
      c.strokeStyle = t.pipeStroke;
      c.lineWidth = 2;
      c.strokeRect(p.x, capY, PIPE_W, 22);
    }
  }

  // Scrolling ground
  c.fillStyle = t.groundTop;
  c.fillRect(0, FLOOR, W, 14);
  c.fillStyle = t.groundStripe;
  for (let x = -24; x < W + 24; x += 24) {
    c.fillRect(x - g.groundOffset, FLOOR, 12, 14);
  }
  c.fillStyle = t.groundEdge;
  c.fillRect(0, FLOOR, W, 2.5);
  c.fillStyle = t.dirt;
  c.fillRect(0, FLOOR + 14, W, H - FLOOR - 14);
  c.fillStyle = t.dirtSpeck;
  for (let x = -24; x < W + 24; x += 24) {
    c.fillRect(x - g.groundOffset + 4, FLOOR + 20, 11, 7);
    c.fillRect(x - g.groundOffset + 14, FLOOR + 35, 8, 5);
  }

  // Collectible coins
  for (const cn of g.coins) {
    if (cn.collected) continue;
    const pulse = 1 + Math.sin(g.elapsed * 7 + cn.x * 0.05) * 0.08;
    c.save();
    c.translate(cn.x, cn.y);
    c.scale(pulse, pulse);
    circle(c, 0, 0, 11, '#b86e00');
    circle(c, 0, 0, 9.2, '#ffd166');
    circle(c, 0, 0, 6.4, '#ffbe0b');
    // Embossed star
    c.fillStyle = '#fff8c4';
    c.beginPath();
    c.moveTo(0, -4.5);
    c.lineTo(1.5, -1.5);
    c.lineTo(4.5, 0);
    c.lineTo(1.5, 1.5);
    c.lineTo(0, 4.5);
    c.lineTo(-1.5, 1.5);
    c.lineTo(-4.5, 0);
    c.lineTo(-1.5, -1.5);
    c.closePath();
    c.fill();
    c.restore();
  }

  // Score & flap particles
  for (const pt of g.particles) {
    c.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    circle(c, pt.x, pt.y, pt.r, pt.color);
  }
  c.globalAlpha = 1;

  // Bird character
  drawBird(c, g, mode, loadout);

  // Shield aura
  if (g.shieldActive && mode === 'playing') {
    c.strokeStyle = '#72efddcc';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(BIRD_X, g.y, 24 + Math.sin(g.elapsed * 8) * 1.5, 0, Math.PI * 2);
    c.stroke();
  }

  c.restore();
}
