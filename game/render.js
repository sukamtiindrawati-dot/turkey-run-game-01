// Feather Flight — screens and HUD. One job: draw everything that is not
// the world itself: title, HUD, pause, caught and escaped screens.
export function drawHud(ctx, game) {
  const { score, distance, hearts, best } = game;
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(43,26,18,0.82)';
  ctx.fillRect(0, 0, 960, 46);
  ctx.fillStyle = '#ffe8c2';
  ctx.font = 'bold 19px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${score}`, 16, 30);
  ctx.fillText(`DISTANCE ${Math.floor(distance)}m / 1500m`, 200, 30);
  ctx.fillText(`STAGE ${game.stageName}`, 520, 30);
  // Hearts.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < hearts ? '#e63946' : 'rgba(255,255,255,0.25)';
    drawHeart(ctx, 800 + i * 34, 24, 12);
  }
  // Progress to freedom.
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(16, 52, 928, 8);
  ctx.fillStyle = '#3fa34d';
  ctx.fillRect(16, 52, 928 * Math.min(1, distance / 1500), 8);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px Trebuchet MS, sans-serif';
  ctx.fillText('🌲 FREEDOM', 16, 76);
  if (best > 0) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#7a2e0e';
    ctx.fillText(`BEST ${best}`, 945, 77);
    ctx.fillStyle = '#ffd98f';
    ctx.fillText(`BEST ${best}`, 944, 76);
  }
  // Farmer proximity warning.
  if (game.farmerGap < 130 && game.state === 'playing') {
    ctx.fillStyle = '#e63946';
    ctx.font = 'bold 22px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    const blink = Math.floor(game.time * 6) % 2 === 0;
    if (blink) ctx.fillText('⚠ FARMER BRAM IS RIGHT BEHIND YOU! ⚠', 480, 110);
  }
  ctx.restore();
}

function drawHeart(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.7);
  ctx.bezierCurveTo(x - s, y, x - s * 0.5, y - s, x, y - s * 0.4);
  ctx.bezierCurveTo(x + s * 0.5, y - s, x + s, y, x, y + s * 0.7);
  ctx.fill();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(43,26,18,0.88)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}

function button(ctx, x, y, w, h, label) {
  ctx.fillStyle = '#e8722a';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 8);
}

export function drawTitle(ctx, best) {
  panel(ctx, 130, 70, 700, 400);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 56px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FEATHER FLIGHT', 480, 140);
  ctx.fillStyle = '#ffe8c2';
  ctx.font = '20px Trebuchet MS, sans-serif';
  ctx.fillText('Tilly the turkey is on the Thanksgiving menu.', 480, 182);
  ctx.fillText('Outrun Farmer Bram, dodge the oven and the', 480, 210);
  ctx.fillText('carving knives, and reach the forest 1500m away!', 480, 238);
  ctx.fillStyle = '#ffd98f';
  ctx.font = 'bold 17px Trebuchet MS, sans-serif';
  ctx.fillText('SPACE / CLICK — jump      ↓ — slide      SHIFT — dash', 480, 286);
  ctx.fillText('Grab corn to slow the farmer. 3 hearts. Good luck, gobble!', 480, 314);
  if (best > 0) {
    ctx.fillStyle = '#fff';
    ctx.fillText(`BEST SCORE: ${best}`, 480, 346);
  }
  button(ctx, 360, 372, 240, 56, '▶  START RUN');
  ctx.fillStyle = '#c9a06a';
  ctx.font = '14px Trebuchet MS, sans-serif';
  ctx.fillText('An original game — no turkeys were harmed in testing.', 480, 452);
}

export function drawPaused(ctx) {
  panel(ctx, 280, 190, 400, 160);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 40px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 480, 252);
  ctx.fillStyle = '#ffe8c2';
  ctx.font = '18px Trebuchet MS, sans-serif';
  ctx.fillText('Press P or click to keep running.', 480, 292);
}

export function drawEnd(ctx, game) {
  const escaped = game.state === 'escaped';
  panel(ctx, 130, 90, 700, 360);
  ctx.textAlign = 'center';
  if (escaped) {
    ctx.fillStyle = '#3fa34d';
    ctx.font = 'bold 52px Trebuchet MS, sans-serif';
    ctx.fillText('ESCAPED! 🌲', 480, 160);
    ctx.fillStyle = '#ffe8c2';
    ctx.font = '20px Trebuchet MS, sans-serif';
    ctx.fillText('Tilly made it to the forest — no Thanksgiving dinner today!', 480, 200);
    ctx.fillText('Farmer Bram is still looking under the hay bales.', 480, 228);
  } else {
    ctx.fillStyle = '#e63946';
    ctx.font = 'bold 52px Trebuchet MS, sans-serif';
    ctx.fillText('CAUGHT! 🍗', 480, 160);
    ctx.fillStyle = '#ffe8c2';
    ctx.font = '20px Trebuchet MS, sans-serif';
    ctx.fillText('Farmer Bram got her... the oven was already warming up.', 480, 200);
    ctx.fillText('But every turkey deserves a second run!', 480, 228);
  }
  ctx.fillStyle = '#ffd98f';
  ctx.font = 'bold 22px Trebuchet MS, sans-serif';
  ctx.fillText(`SCORE ${game.score}    ·    DISTANCE ${Math.floor(game.distance)}m`, 480, 282);
  ctx.fillText(`CORN ${game.corn}    ·    BEST ${game.best}`, 480, 314);
  button(ctx, 360, 344, 240, 56, '↻  RUN AGAIN');
  ctx.fillStyle = '#c9a06a';
  ctx.font = '15px Trebuchet MS, sans-serif';
  ctx.fillText('Press R or click the button to restart.', 480, 432);
}
