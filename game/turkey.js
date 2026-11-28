// Feather Flight — the turkey Tilly. One job: how the player bird moves,
// jumps, slides, dashes and gets hurt. Drawn with plain canvas shapes.
export class Turkey {
  constructor(groundY) {
    this.groundY = groundY;
    this.x = 190;
    this.w = 58;
    this.h = 62;
    this.y = groundY - this.h;
    this.vy = 0;
    this.onGround = true;
    this.sliding = false;
    this.slideTimer = 0;
    this.invincible = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.runPhase = 0;
    this.flap = 0;
  }

  get height() { return this.sliding ? 34 : this.h; }

  jump() {
    if (this.onGround) {
      // A jump cancels a slide: never trap the player under the next bale.
      this.sliding = false;
      this.slideTimer = 0;
      this.vy = -700;
      this.onGround = false;
      this.flap = 1;
      return true;
    }
    return false;
  }

  slide() {
    if (this.onGround && this.slideTimer <= 0) {
      this.sliding = true;
      this.slideTimer = 0.55;
    }
  }

  dash() {
    if (this.dashCooldown <= 0) {
      this.dashTimer = 0.28;
      this.dashCooldown = 1.6;
      return true;
    }
    return false;
  }

  hurt() {
    if (this.invincible > 0) return false;
    this.invincible = 1.4;
    return true;
  }

  update(dt, moveDir, speed) {
    this.runPhase += dt * (this.onGround ? speed / 22 : 4);
    if (this.flap > 0) this.flap = Math.max(0, this.flap - dt * 3);
    if (this.invincible > 0) this.invincible -= dt;
    if (this.dashCooldown > 0) this.dashCooldown -= dt;
    if (this.dashTimer > 0) this.dashTimer -= dt;
    if (this.slideTimer > 0) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) this.sliding = false;
    }
    // Small horizontal nudge so the player can dodge, not just jump.
    this.x += moveDir * 150 * dt;
    if (this.x < 60) this.x = 60;
    if (this.x > 560) this.x = 560;
    // Gravity.
    this.vy += 1300 * dt;
    this.y += this.vy * dt;
    const floor = this.groundY - this.height;
    if (this.y >= floor) {
      this.y = floor;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }
  }

  draw(ctx) {
    const blink = this.invincible > 0 && Math.floor(this.invincible * 12) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;
    const x = this.x;
    const y = this.y + this.height;
    const slide = this.sliding;
    const legSwing = this.onGround ? Math.sin(this.runPhase) * 7 : 3;
    ctx.save();
    ctx.translate(x, y);
    // Tail feathers, fanned.
    ctx.fillStyle = '#8b4513';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.38);
      ctx.beginPath();
      ctx.ellipse(-26, -34, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d2691e';
      ctx.beginPath();
      ctx.ellipse(-26, -46, 5, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8b4513';
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#ff8c42';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-8, -6); ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -6); ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Body.
    ctx.fillStyle = '#6b3a1f';
    ctx.beginPath();
    ctx.ellipse(0, slide ? -18 : -30, 30, slide ? 16 : 28, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing, flapping on jump.
    const wingLift = this.flap > 0 ? -this.flap * 14 : Math.sin(this.runPhase) * 2;
    ctx.fillStyle = '#4e2a15';
    ctx.beginPath();
    ctx.ellipse(-4, -30 + wingLift, 18, 12, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Neck + head.
    ctx.fillStyle = '#6b3a1f';
    ctx.beginPath();
    ctx.ellipse(22, slide ? -30 : -52, 9, 16, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.arc(28, slide ? -44 : -66, 11, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#ffa500';
    ctx.beginPath();
    ctx.moveTo(37, -68); ctx.lineTo(50, -64); ctx.lineTo(37, -60);
    ctx.closePath(); ctx.fill();
    // Wattle.
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.ellipse(40, -58, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(31, -69, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath(); ctx.arc(32, -69, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
