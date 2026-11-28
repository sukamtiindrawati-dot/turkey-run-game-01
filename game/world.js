// Feather Flight — the world: three stages (Farmyard, Barn, Kitchen), the
// obstacles in each, corn pickups, spawning and collision checks.
export const STAGES = [
  { name: 'FARMYARD', until: 500, sky: ['#ffd98a', '#ff9d5c'], ground: '#8a5a2b', speed: 210 },
  { name: 'BARN', until: 1000, sky: ['#f7b267', '#c96f3b'], ground: '#6e4520', speed: 265 },
  { name: 'KITCHEN', until: 1500, sky: ['#f2a65a', '#a34a28'], ground: '#7a3b22', speed: 320 },
];
export const ESCAPE_DISTANCE = 1500;

export function stageFor(distance) {
  for (const s of STAGES) if (distance < s.until) return s;
  return STAGES[STAGES.length - 1];
}

// Small seeded RNG so screenshot mode is deterministic.
export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class World {
  constructor(groundY, rng) {
    this.groundY = groundY;
    this.rng = rng;
    this.obstacles = [];
    this.corns = [];
    this.spawnIn = 500; // pixels of travel until next spawn
    this.distance = 0;
  }

  reset() {
    this.obstacles = [];
    this.corns = [];
    this.spawnIn = 500;
    this.distance = 0;
  }

  update(dt, speed, distance) {
    this.distance = distance;
    const stage = stageFor(distance);
    // Move everything left at world speed.
    for (const o of this.obstacles) {
      o.x -= speed * dt;
      if (o.kind === 'knife') o.y += o.fall * dt;
    }
    for (const c of this.corns) c.x -= speed * dt;
    this.obstacles = this.obstacles.filter((o) => o.x > -120 && o.y < this.groundY + 80);
    this.corns = this.corns.filter((c) => c.x > -40);
    // Spawn.
    this.spawnIn -= speed * dt;
    if (this.spawnIn <= 0) {
      this.spawn(distance, stage);
      const gap = 380 + this.rng() * 300 - Math.min(120, distance / 12);
      this.spawnIn = Math.max(280, gap);
    }
  }

  spawn(distance, stage) {
    const r = this.rng();
    const x = 1000;
    if (stage.name === 'KITCHEN' && r < 0.34) {
      // The dreaded oven: wide, hot, jump it or slide under its flue? Jump it.
      this.obstacles.push({ kind: 'oven', x, y: this.groundY - 74, w: 86, h: 74, hit: false });
    } else if (r < 0.24) {
      // Falling carving knife: it drops where you are standing — keep moving.
      this.obstacles.push({ kind: 'knife', x: 420 + this.rng() * 380, y: -40, w: 22, h: 78, fall: 420 + distance / 4, hit: false });
    } else if (r < 0.5) {
      this.obstacles.push({ kind: 'bale', x, y: this.groundY - 52, w: 56, h: 52, hit: false });
    } else if (r < 0.68) {
      this.obstacles.push({ kind: 'fence', x, y: this.groundY - 46, w: 46, h: 46, hit: false });
    } else if (r < 0.82) {
      this.obstacles.push({ kind: 'puddle', x, y: this.groundY - 12, w: 90, h: 12, hit: false });
    } else {
      // Corn trail: three tasty kernels to lure you forward.
      for (let i = 0; i < 3; i++) {
        this.corns.push({ x: x + i * 44, y: this.groundY - 44 - (i === 1 ? 34 : 0), taken: false });
      }
    }
    // A lone corn sometimes rides above a bale.
    if (this.rng() < 0.3) this.corns.push({ x: x + 30, y: this.groundY - 120, taken: false });
  }

  // Returns 'hit' | 'puddle' | null for the turkey's box.
  collide(turkey) {
    const t = {
      x: turkey.x - turkey.w / 2 + 8,
      y: turkey.y,
      w: turkey.w - 16,
      h: turkey.height,
    };
    for (const o of this.obstacles) {
      if (o.hit) continue;
      const overlap = t.x < o.x + o.w && t.x + t.w > o.x && t.y < o.y + o.h && t.y + t.h > o.y;
      if (!overlap) continue;
      if (o.kind === 'puddle') { o.hit = true; return 'puddle'; }
      if (o.kind === 'knife') {
        // A knife only hurts while it is falling past you; duck under it once landed.
        if (o.y + o.h > this.groundY - 70) continue;
        o.hit = true;
        return 'hit';
      }
      o.hit = true;
      return 'hit';
    }
    return null;
  }

  collectCorn(turkey) {
    let got = 0;
    const t = { x: turkey.x - turkey.w / 2, y: turkey.y, w: turkey.w, h: turkey.height };
    for (const c of this.corns) {
      if (c.taken) continue;
      if (t.x < c.x + 22 && t.x + t.w > c.x && t.y < c.y + 22 && t.y + t.h > c.y) {
        c.taken = true;
        got++;
      }
    }
    this.corns = this.corns.filter((c) => !c.taken);
    return got;
  }

  draw(ctx, distance, time) {
    const stage = stageFor(distance);
    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, 460);
    sky.addColorStop(0, stage.sky[0]);
    sky.addColorStop(1, stage.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 960, 460);
    // Sun.
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(820, 80, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe66d';
    ctx.beginPath(); ctx.arc(820, 80, 32, 0, Math.PI * 2); ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 3; i++) {
      const cx = ((i * 340 + time * 12) % 1100) - 80;
      ctx.beginPath();
      ctx.ellipse(cx, 70 + i * 36, 52, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, 76 + i * 36, 36, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Backdrop by stage.
    if (stage.name === 'KITCHEN') this.drawKitchenBackdrop(ctx);
    else this.drawFarmBackdrop(ctx, stage, distance);
    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, 460, 960, 80);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < 24; i++) {
      const gx = ((i * 97 - distance * 2.2) % 1100 + 1100) % 1100 - 60;
      ctx.fillRect(gx, 470 + (i % 3) * 18, 46, 4);
    }
    // Obstacles + corn.
    for (const o of this.obstacles) this.drawObstacle(ctx, o, time);
    for (const c of this.corns) this.drawCorn(ctx, c);
  }

  drawFarmBackdrop(ctx, stage, distance) {
    // Rolling hills.
    ctx.fillStyle = stage.name === 'BARN' ? '#7a4a22' : '#a4713a';
    ctx.beginPath();
    ctx.ellipse(200, 470, 420, 90, 0, Math.PI, 0);
    ctx.ellipse(780, 470, 460, 110, 0, Math.PI, 0);
    ctx.fill();
    // Barn silhouette, parallax.
    const bx = 640 - ((distance * 0.35) % 1300);
    ctx.fillStyle = '#8e2f22';
    ctx.fillRect(bx, 330, 150, 130);
    ctx.fillStyle = '#6e2318';
    ctx.beginPath();
    ctx.moveTo(bx - 12, 330); ctx.lineTo(bx + 75, 272); ctx.lineTo(bx + 162, 330);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7e8c9';
    ctx.fillRect(bx + 55, 400, 40, 60);
    ctx.strokeStyle = '#f7e8c9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx + 55, 400); ctx.lineTo(bx + 95, 460);
    ctx.moveTo(bx + 95, 400); ctx.lineTo(bx + 55, 460);
    ctx.stroke();
    // Fence posts along the field.
    ctx.fillStyle = '#5d3a1a';
    for (let i = 0; i < 10; i++) {
      const fx = ((i * 120 - distance * 0.9) % 1100 + 1100) % 1100 - 40;
      ctx.fillRect(fx, 420, 8, 42);
    }
    ctx.fillRect(0, 428, 960, 5);
    ctx.fillRect(0, 444, 960, 5);
    // Pumpkins.
    ctx.fillStyle = '#e8722a';
    for (let i = 0; i < 3; i++) {
      const px = ((i * 380 + 120 - distance * 0.9) % 1100 + 1100) % 1100 - 40;
      ctx.beginPath(); ctx.ellipse(px, 448, 22, 15, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  drawKitchenBackdrop(ctx) {
    // Tiled wall + window with the farm outside, and a big "THANKSGIVING" roast poster.
    ctx.fillStyle = '#f3e2c7';
    ctx.fillRect(0, 0, 960, 460);
    ctx.strokeStyle = '#d9c49a';
    ctx.lineWidth = 2;
    for (let y = 0; y < 460; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(960, y); ctx.stroke(); }
    for (let x = 0; x < 960; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 460); ctx.stroke(); }
    // Window.
    ctx.fillStyle = '#7ec8e3';
    ctx.fillRect(90, 60, 180, 150);
    ctx.fillStyle = '#fff';
    ctx.fillRect(172, 60, 10, 150);
    ctx.fillRect(90, 128, 180, 10);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(90, 190, 40, 20);
    // Poster: a roast turkey with a red X — the fate Tilly is fleeing.
    ctx.fillStyle = '#fff8e7';
    ctx.fillRect(700, 210, 170, 130);
    ctx.strokeStyle = '#7a2e0e';
    ctx.lineWidth = 4;
    ctx.strokeRect(700, 210, 170, 130);
    ctx.fillStyle = '#7a2e0e';
    ctx.font = 'bold 20px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("TONIGHT'S", 785, 242);
    ctx.fillText('DINNER', 785, 268);
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(725, 285); ctx.lineTo(845, 328);
    ctx.moveTo(845, 285); ctx.lineTo(725, 328);
    ctx.stroke();
    // Countertop.
    ctx.fillStyle = '#9c6b4f';
    ctx.fillRect(0, 400, 960, 60);
  }

  drawObstacle(ctx, o, time) {
    if (o.kind === 'bale') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#a67c1a';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2 - 8, o.h / 2 - 8, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (o.kind === 'fence') {
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(o.x, o.y, 8, o.h);
      ctx.fillRect(o.x + o.w - 8, o.y, 8, o.h);
      ctx.fillRect(o.x, o.y + 8, o.w, 7);
      ctx.fillRect(o.x, o.y + 26, o.w, 7);
    } else if (o.kind === 'puddle') {
      ctx.fillStyle = '#5aa9e6';
      ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, o.y + 6, o.w / 2, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.ellipse(o.x + o.w / 2 - 12, o.y + 4, 16, 3, 0, 0, Math.PI * 2); ctx.fill();
    } else if (o.kind === 'oven') {
      const flicker = Math.sin(time * 9 + o.x) * 4;
      ctx.fillStyle = '#3d3d3d';
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.fillStyle = '#ff6b35';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + o.h - 16, 26 + flicker, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + o.h - 12, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1d1d1d';
      ctx.fillRect(o.x + 10, o.y + 10, o.w - 20, 20);
      ctx.fillStyle = '#ff9d5c';
      ctx.font = 'bold 11px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', o.x + o.w / 2, o.y + 25);
      ctx.fillStyle = '#c0c0c0';
      ctx.fillRect(o.x + o.w / 2 - 3, o.y - 12, 6, 12);
    } else if (o.kind === 'knife') {
      ctx.save();
      ctx.translate(o.x + 11, o.y + 39);
      ctx.fillStyle = '#e8e8e8';
      ctx.beginPath();
      ctx.moveTo(-8, -39); ctx.lineTo(8, -39); ctx.lineTo(3, 16); ctx.lineTo(0, 30); ctx.lineTo(-3, 16);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a8a8a';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#5b3a1a';
      ctx.fillRect(-8, 16, 16, 22);
      ctx.restore();
      // Warning glint where it will land.
      if (o.y < 200) {
        ctx.fillStyle = 'rgba(230,57,70,0.35)';
        ctx.fillRect(o.x - 6, this.groundY - 6, 28, 6);
      }
    }
  }

  drawCorn(ctx, c) {
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.ellipse(c.x + 11, c.y + 11, 11, 15, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e0a800';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(c.x + 4 + i * 6, c.y + 2);
      ctx.lineTo(c.x + 6 + i * 6, c.y + 20);
      ctx.stroke();
    }
    ctx.fillStyle = '#3fa34d';
    ctx.beginPath(); ctx.ellipse(c.x + 11, c.y - 2, 8, 4, -0.5, 0, Math.PI * 2); ctx.fill();
  }
}
