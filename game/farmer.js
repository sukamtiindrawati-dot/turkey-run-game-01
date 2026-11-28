// Feather Flight — Farmer Bram, the chaser. One job: hunt the turkey down.
// He starts far behind, gains ground whenever Tilly stumbles, and loses it
// when she grabs corn or dashes. If he reaches her, the run is over.
export class Farmer {
  constructor(groundY) {
    this.groundY = groundY;
    this.x = -80; // distance behind the turkey, in pixels on screen
    this.w = 56;
    this.h = 96;
    this.runPhase = 0;
    this.angry = 0;
    this.caughtFlash = 0;
  }

  // gap: pixels between farmer's front and the turkey's back. Smaller = closer.
  get gap() { return 190 - this.x - this.w; }

  gainGround(amount) { this.x += amount; if (this.x > 190) this.x = 190; }
  loseGround(amount) { this.x -= amount; if (this.x < -180) this.x = -180; }

  update(dt, speed, turkeyDashing) {
    this.runPhase += dt * (speed / 18);
    // He jogs after her, but only just: he gains real ground when she
    // stumbles, and loses it when she grabs corn or dashes.
    const chase = 6 + speed * 0.008;
    this.x += chase * dt;
    if (this.x > 190) this.x = 190;
    if (turkeyDashing) this.x -= 60 * dt;
    if (this.angry > 0) this.angry -= dt;
    if (this.caughtFlash > 0) this.caughtFlash -= dt;
  }

  draw(ctx) {
    const x = this.x;
    const y = this.groundY;
    const swing = Math.sin(this.runPhase) * 8;
    ctx.save();
    ctx.translate(x, y);
    // Pitchfork, held high.
    ctx.strokeStyle = '#7a5a2e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(44, -58); ctx.lineTo(58, -118);
    ctx.stroke();
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(58 + i * 6, -118); ctx.lineTo(58 + i * 6, -132);
      ctx.stroke();
    }
    // Legs, mid-stride.
    ctx.strokeStyle = '#2f3e6e';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-6, -42); ctx.lineTo(-6 + swing, 0);
    ctx.moveTo(10, -42); ctx.lineTo(10 - swing, 0);
    ctx.stroke();
    // Overalls + shirt.
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(-16, -78, 38, 38);
    ctx.fillStyle = '#2f5d8a';
    ctx.fillRect(-16, -48, 38, 14);
    ctx.fillRect(-12, -78, 8, 30);
    ctx.fillRect(14, -78, 8, 30);
    // Arms pumping.
    ctx.strokeStyle = '#b03a2e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(18, -70); ctx.lineTo(38, -58 - swing * 0.5);
    ctx.stroke();
    // Head + straw hat.
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath(); ctx.arc(6, -88, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath(); ctx.ellipse(6, -98, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-8, -112, 28, 14);
    // Angry eyes + moustache.
    ctx.fillStyle = '#1d1d1d';
    ctx.fillRect(8, -92, 4, 3);
    ctx.fillRect(16, -92, 4, 3);
    ctx.fillStyle = '#5b3a1a';
    ctx.fillRect(6, -82, 16, 4);
    // Shout bubble when he is close.
    if (this.gap < 130) {
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#7a2e0e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(56, -128, 54, 17, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7a2e0e';
      ctx.font = 'bold 12px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('COME BACK!', 56, -124);
    }
    ctx.restore();
  }
}
