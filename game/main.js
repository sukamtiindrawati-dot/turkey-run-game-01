// Feather Flight — boot, game loop, input, state machine and screenshot mode.
// States: title → playing ⇄ paused → caught | escaped. Restart any time.
// Screenshot mode: ?shot=start|play|end renders a fixed scene for the maker.
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World, stageFor, makeRng, ESCAPE_DISTANCE } from './world.js';
import { SoundEngine } from './audio.js';
import { drawHud, drawTitle, drawPaused, drawEnd } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const GROUND_Y = 460;
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const seed = Number(params.get('seed') || 7);

const sound = new SoundEngine();
const rng = makeRng(seed);
const turkey = new Turkey(GROUND_Y);
const farmer = new Farmer(GROUND_Y);
const world = new World(GROUND_Y, rng);

const game = {
  state: 'title',
  score: 0,
  distance: 0,
  hearts: 3,
  corn: 0,
  best: 0,
  time: 0,
  stageName: 'FARMYARD',
  farmerGap: 999,
  slowTimer: 0,
};

function resetRun() {
  turkey.x = 190;
  turkey.y = GROUND_Y - turkey.h;
  turkey.vy = 0;
  turkey.invincible = 0;
  turkey.sliding = false;
  turkey.dashTimer = 0;
  turkey.dashCooldown = 0;
  farmer.x = -80;
  farmer.angry = 0;
  world.reset();
  game.score = 0;
  game.distance = 0;
  game.hearts = 3;
  game.corn = 0;
  game.slowTimer = 0;
  game.stageName = 'FARMYARD';
  game.farmerGap = 999;
}

function startRun() {
  resetRun();
  game.state = 'playing';
  sound.ensure();
  sound.gobble();
}

function endRun(escaped) {
  game.state = escaped ? 'escaped' : 'caught';
  if (game.score > game.best) game.best = game.score;
  try { localStorage.setItem('feather-flight-best', String(game.best)); } catch { /* offline play: ignore */ }
  if (escaped) sound.fanfare(); else sound.caught();
}

try {
  const saved = Number(localStorage.getItem('feather-flight-best') || 0);
  if (Number.isFinite(saved)) game.best = saved;
} catch { /* ignore */ }

function step(dt) {
  game.time += dt;
  if (game.state !== 'playing') return;
  const stage = stageFor(game.distance);
  game.stageName = stage.name;
  let speed = stage.speed;
  if (game.slowTimer > 0) { speed *= 0.55; game.slowTimer -= dt; }
  if (turkey.dashTimer > 0) speed *= 1.45;

  // Movement keys.
  const moveDir = (keys.has('ArrowLeft') || keys.has('KeyA') ? -1 : 0)
    + (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0);
  turkey.update(dt, moveDir, speed);
  farmer.update(dt, speed, turkey.dashTimer > 0);
  world.update(dt, speed, game.distance);
  game.distance += (speed * dt) / 10; // 10 px of travel = 1 m
  game.score += Math.floor(speed * dt / 10);
  game.farmerGap = farmer.gap;

  // Corn: food slows the farmer down.
  const got = world.collectCorn(turkey);
  if (got > 0) {
    game.corn += got;
    game.score += got * 25;
    farmer.loseGround(26 * got);
    sound.collect();
  }

  // Hazards.
  const hit = world.collide(turkey);
  if (hit === 'puddle') {
    game.slowTimer = 0.9;
  } else if (hit === 'hit' && turkey.hurt()) {
    game.hearts -= 1;
    farmer.gainGround(30);
    farmer.angry = 1;
    sound.hurt();
    if (game.hearts <= 0) endRun(false);
  }

  // The farmer catches her.
  if (farmer.gap <= 0) {
    farmer.caughtFlash = 1;
    endRun(false);
  }
  // Freedom!
  if (game.distance >= ESCAPE_DISTANCE) endRun(true);
}

function render() {
  ctx.clearRect(0, 0, 960, 540);
  world.draw(ctx, game.distance, game.time);
  if (game.state !== 'title') {
    farmer.draw(ctx);
    turkey.draw(ctx);
  }
  if (game.state === 'title') {
    // A turkey waiting at the farm gate, farmer lurking behind the barn.
    turkey.draw(ctx);
    drawTitle(ctx, game.best);
  } else if (game.state === 'playing' || game.state === 'paused') {
    drawHud(ctx, game);
    if (game.state === 'paused') drawPaused(ctx);
  } else {
    drawHud(ctx, game);
    drawEnd(ctx, game);
  }
}

// --- Input: keyboard + mouse/touch ---
const keys = new Set();
window.addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  keys.add(e.code);
  sound.ensure();
  if (e.code === 'KeyM') { sound.toggleMute(); return; }
  if (e.code === 'KeyR') { startRun(); return; }
  if (e.code === 'KeyP') {
    if (game.state === 'playing') game.state = 'paused';
    else if (game.state === 'paused') game.state = 'playing';
    return;
  }
  if (game.state === 'title' && (e.code === 'Space' || e.code === 'Enter')) { startRun(); return; }
  if ((game.state === 'caught' || game.state === 'escaped') && (e.code === 'Space' || e.code === 'Enter')) { startRun(); return; }
  if (game.state !== 'playing') return;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    if (turkey.jump()) sound.jump();
  } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
    turkey.slide();
  } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyX') {
    if (turkey.dash()) { farmer.loseGround(40); sound.dash(); }
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.code));

canvas.addEventListener('pointerdown', (e) => {
  sound.ensure();
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (960 / rect.width);
  const y = (e.clientY - rect.top) * (540 / rect.height);
  if (game.state === 'title') {
    if (x >= 360 && x <= 600 && y >= 372 + 70 - 70 && y <= 428 + 70 - 70) { startRun(); return; }
    startRun();
    return;
  }
  if (game.state === 'caught' || game.state === 'escaped') { startRun(); return; }
  if (game.state === 'paused') { game.state = 'playing'; return; }
  if (turkey.jump()) sound.jump();
});

// --- Screenshot mode: fixed, deterministic scenes ---
function setupShot() {
  if (shotMode === 'start') {
    game.state = 'title';
    game.best = 1250;
  } else if (shotMode === 'play') {
    game.state = 'playing';
    resetRun();
    game.distance = 742;
    game.score = 1840;
    game.corn = 12;
    game.hearts = 2;
    // A busy mid-run: farmer close, oven ahead, knife falling, corn trail.
    farmer.x = 60;
    world.obstacles = [
      { kind: 'oven', x: 640, y: GROUND_Y - 74, w: 86, h: 74, hit: false },
      { kind: 'knife', x: 480, y: 20, w: 22, h: 78, fall: 500, hit: false },
      { kind: 'bale', x: 830, y: GROUND_Y - 52, w: 64, h: 52, hit: false },
    ];
    world.corns = [
      { x: 380, y: GROUND_Y - 44, taken: false },
      { x: 424, y: GROUND_Y - 78, taken: false },
      { x: 468, y: GROUND_Y - 44, taken: false },
    ];
    turkey.y = GROUND_Y - turkey.h - 40;
    turkey.vy = -120;
    turkey.onGround = false;
    game.stageName = 'BARN';
    game.farmerGap = farmer.gap;
    game.time = 42;
  } else if (shotMode === 'end') {
    game.state = 'caught';
    resetRun();
    game.distance = 1187;
    game.score = 2310;
    game.corn = 18;
    game.hearts = 0;
    game.best = 2310;
    farmer.x = 130;
    game.farmerGap = farmer.gap;
    game.stageName = 'KITCHEN';
    game.time = 88;
  }
}

// --- Main loop ---
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotMode) step(dt);
  render();
  if (!shotMode) requestAnimationFrame(frame);
}

if (shotMode) {
  setupShot();
  render();
} else {
  requestAnimationFrame(frame);
}
