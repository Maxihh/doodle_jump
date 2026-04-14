import type { Player, Platform, Particle, CharacterDef, Coin, Monster } from "./types";
import { CANVAS_WIDTH, CANVAS_HEIGHT, PLATFORM_WIDTH, PLATFORM_HEIGHT, ROCKET_DURATION, COIN_RADIUS } from "./constants";

export function drawBackground(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  gradient.addColorStop(0, "#E3F2FD");
  gradient.addColorStop(1, "#BBDEFB");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.strokeStyle = "rgba(144, 202, 249, 0.3)";
  ctx.lineWidth = 1;
  for (let y = 0; y < CANVAS_HEIGHT; y += 25) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(239, 154, 154, 0.3)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(35, 0);
  ctx.lineTo(35, CANVAS_HEIGHT);
  ctx.stroke();
}

export function drawMenuBackground(ctx: CanvasRenderingContext2D) {
  drawBackground(ctx);

  const demoPlats = [
    { x: 50, y: 450 }, { x: 200, y: 350 }, { x: 100, y: 250 },
    { x: 280, y: 180 }, { x: 150, y: 500 },
  ];
  for (const dp of demoPlats) {
    ctx.fillStyle = "#4CAF50";
    ctx.strokeStyle = "#388E3C";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(dp.x, dp.y, PLATFORM_WIDTH, PLATFORM_HEIGHT, 5);
    ctx.fill();
    ctx.stroke();
  }
}

export function drawPlayer(ctx: CanvasRenderingContext2D, player: Player, camY: number, char: CharacterDef) {
  const drawX = player.x;
  const drawY = player.y - camY;
  const cx = drawX + player.width / 2;
  const cy = drawY + player.height / 2;

  ctx.save();

  // Special: antenna (robot)
  if (char.special === "antenna") {
    ctx.strokeStyle = char.accentColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, drawY);
    ctx.lineTo(cx, drawY - 12);
    ctx.stroke();
    ctx.fillStyle = char.accentColor;
    ctx.beginPath();
    ctx.arc(cx, drawY - 14, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Special: ears (cat)
  if (char.special === "ears") {
    ctx.fillStyle = char.bodyColor;
    ctx.beginPath();
    ctx.moveTo(cx - 14, drawY + 2);
    ctx.lineTo(cx - 8, drawY - 14);
    ctx.lineTo(cx - 2, drawY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 14, drawY + 2);
    ctx.lineTo(cx + 8, drawY - 14);
    ctx.lineTo(cx + 2, drawY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFAB91";
    ctx.beginPath();
    ctx.moveTo(cx - 12, drawY + 2);
    ctx.lineTo(cx - 8, drawY - 8);
    ctx.lineTo(cx - 4, drawY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 12, drawY + 2);
    ctx.lineTo(cx + 8, drawY - 8);
    ctx.lineTo(cx + 4, drawY + 2);
    ctx.closePath();
    ctx.fill();
  }

  // Body
  ctx.fillStyle = char.bodyColor;
  ctx.beginPath();
  ctx.ellipse(cx, cy, player.width / 2, player.height / 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Belly
  ctx.fillStyle = char.bellyColor;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, player.width / 3, player.height / 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  const eyeOffsetX = player.facingRight ? 4 : -4;
  const pupilOffsetX = player.facingRight ? 2 : -2;

  if (char.eyeStyle === "round") {
    ctx.fillStyle = "white";
    ctx.beginPath(); ctx.ellipse(cx - 8 + eyeOffsetX, cy - 6, 7, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 8 + eyeOffsetX, cy - 6, 7, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "black";
    ctx.beginPath(); ctx.arc(cx - 8 + eyeOffsetX + pupilOffsetX, cy - 6, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 8 + eyeOffsetX + pupilOffsetX, cy - 6, 3, 0, Math.PI * 2); ctx.fill();
  } else if (char.eyeStyle === "narrow") {
    ctx.fillStyle = "white";
    ctx.fillRect(cx - 14 + eyeOffsetX, cy - 8, 10, 4);
    ctx.fillRect(cx + 4 + eyeOffsetX, cy - 8, 10, 4);
    ctx.fillStyle = "#F44336";
    ctx.fillRect(cx - 12 + eyeOffsetX + (player.facingRight ? 4 : 0), cy - 7, 4, 2);
    ctx.fillRect(cx + 6 + eyeOffsetX + (player.facingRight ? 4 : 0), cy - 7, 4, 2);
  } else if (char.eyeStyle === "visor") {
    ctx.fillStyle = "#1565C0";
    ctx.beginPath();
    ctx.roundRect(cx - 14 + eyeOffsetX, cy - 10, 28, 12, 6);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.beginPath();
    ctx.roundRect(cx - 10 + eyeOffsetX, cy - 8, 8, 4, 2);
    ctx.fill();
  } else if (char.eyeStyle === "cat") {
    ctx.fillStyle = "#FFF9C4";
    ctx.beginPath(); ctx.ellipse(cx - 8 + eyeOffsetX, cy - 6, 6, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 8 + eyeOffsetX, cy - 6, 6, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "black";
    ctx.fillRect(cx - 9 + eyeOffsetX + pupilOffsetX, cy - 10, 2, 8);
    ctx.fillRect(cx + 7 + eyeOffsetX + pupilOffsetX, cy - 10, 2, 8);
  } else if (char.eyeStyle === "pixel") {
    ctx.fillStyle = char.accentColor;
    ctx.fillRect(cx - 12 + eyeOffsetX, cy - 8, 8, 6);
    ctx.fillRect(cx + 4 + eyeOffsetX, cy - 8, 8, 6);
    ctx.fillStyle = "white";
    ctx.fillRect(cx - 10 + eyeOffsetX + (player.facingRight ? 2 : 0), cy - 7, 3, 4);
    ctx.fillRect(cx + 6 + eyeOffsetX + (player.facingRight ? 2 : 0), cy - 7, 3, 4);
  }

  // Special: mask (ninja headband)
  if (char.special === "mask") {
    ctx.fillStyle = char.accentColor;
    ctx.fillRect(cx - player.width / 2, cy - 12, player.width, 6);
    ctx.fillRect(cx + (player.facingRight ? -player.width / 2 - 8 : player.width / 2), cy - 12, 10, 4);
    ctx.fillRect(cx + (player.facingRight ? -player.width / 2 - 6 : player.width / 2 - 2), cy - 8, 8, 3);
  }

  // Special: hat (astronaut helmet dome)
  if (char.special === "hat") {
    ctx.strokeStyle = "#90A4AE";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy - 2, player.width / 2 + 3, Math.PI, 0);
    ctx.stroke();
  }

  // Nose/mouth
  ctx.fillStyle = char.accentColor;
  ctx.beginPath();
  ctx.ellipse(cx + (player.facingRight ? 6 : -6), cy + 2, 4, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cat whiskers
  if (char.special === "ears") {
    ctx.strokeStyle = "#5D4037";
    ctx.lineWidth = 1;
    const wx = player.facingRight ? 6 : -6;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + wx - 10, cy + 2 + i * 4);
      ctx.lineTo(cx + wx - 20, cy + i * 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + wx + 10, cy + 2 + i * 4);
      ctx.lineTo(cx + wx + 20, cy + i * 6);
      ctx.stroke();
    }
  }

  // Feet
  ctx.fillStyle = char.feetColor;
  if (player.dy > 0) {
    ctx.beginPath(); ctx.ellipse(cx - 10, drawY + player.height - 2, 8, 4, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 10, drawY + player.height - 2, 8, 4, 0.2, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.ellipse(cx - 10, drawY + player.height + 2, 8, 5, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 10, drawY + player.height + 2, 8, 5, 0.3, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();

  // Rocket visual on player
  if (player.rocketTimer > 0) {
    ctx.save();
    const rocketX = drawX + player.width / 2 - 6;
    const rocketY = drawY + player.height - 5;
    ctx.fillStyle = "#E91E63";
    ctx.fillRect(rocketX, rocketY - 8, 12, 18);
    ctx.fillStyle = "#AD1457";
    ctx.beginPath();
    ctx.moveTo(rocketX + 6, rocketY - 14);
    ctx.lineTo(rocketX + 12, rocketY - 4);
    ctx.lineTo(rocketX, rocketY - 4);
    ctx.closePath();
    ctx.fill();
    const flameLen = 10 + Math.random() * 12;
    ctx.fillStyle = "#FF9800";
    ctx.beginPath();
    ctx.moveTo(rocketX, rocketY + 10);
    ctx.lineTo(rocketX + 6, rocketY + 10 + flameLen);
    ctx.lineTo(rocketX + 12, rocketY + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFEB3B";
    ctx.beginPath();
    ctx.moveTo(rocketX + 2, rocketY + 10);
    ctx.lineTo(rocketX + 6, rocketY + 10 + flameLen * 0.6);
    ctx.lineTo(rocketX + 10, rocketY + 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

export function drawPlatform(ctx: CanvasRenderingContext2D, platform: Platform, camY: number) {
  const drawY = platform.y - camY;
  if (drawY > CANVAS_HEIGHT + 50 || drawY < -50) return;

  ctx.save();

  if (platform.type === "broken" && platform.broken) {
    ctx.fillStyle = "#8D6E63";
    ctx.fillRect(platform.x, drawY + 5, platform.width / 2 - 3, platform.height);
    ctx.fillRect(platform.x + platform.width / 2 + 3, drawY + 10, platform.width / 2 - 3, platform.height);
  } else {
    switch (platform.type) {
      case "normal":
        ctx.fillStyle = "#4CAF50";
        ctx.strokeStyle = "#388E3C";
        break;
      case "broken":
        ctx.fillStyle = "#8D6E63";
        ctx.strokeStyle = "#6D4C41";
        break;
      case "moving":
        ctx.fillStyle = "#2196F3";
        ctx.strokeStyle = "#1976D2";
        break;
    }

    const radius = 5;
    ctx.beginPath();
    ctx.moveTo(platform.x + radius, drawY);
    ctx.lineTo(platform.x + platform.width - radius, drawY);
    ctx.quadraticCurveTo(platform.x + platform.width, drawY, platform.x + platform.width, drawY + radius);
    ctx.lineTo(platform.x + platform.width, drawY + platform.height - radius);
    ctx.quadraticCurveTo(platform.x + platform.width, drawY + platform.height, platform.x + platform.width - radius, drawY + platform.height);
    ctx.lineTo(platform.x + radius, drawY + platform.height);
    ctx.quadraticCurveTo(platform.x, drawY + platform.height, platform.x, drawY + platform.height - radius);
    ctx.lineTo(platform.x, drawY + radius);
    ctx.quadraticCurveTo(platform.x, drawY, platform.x + radius, drawY);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();

    if (platform.type === "normal") {
      ctx.fillStyle = "#66BB6A";
      ctx.fillRect(platform.x + 5, drawY, platform.width - 10, 4);
    }

    // Spring
    if (platform.hasSpring) {
      const sx = platform.x + platform.width / 2 - 7;
      const sy = drawY - 12;
      ctx.fillStyle = "#FF5722";
      ctx.fillRect(sx, sy + 4, 14, 8);
      ctx.fillStyle = "#FF8A65";
      ctx.fillRect(sx + 2, sy, 10, 6);
      ctx.strokeStyle = "#BF360C";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(sx + 2, sy + 5 + i * 3);
        ctx.lineTo(sx + 12, sy + 5 + i * 3);
        ctx.stroke();
      }
    }

    // Crack lines
    if (platform.type === "broken") {
      ctx.strokeStyle = "#5D4037";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(platform.x + platform.width / 2 - 5, drawY + 2);
      ctx.lineTo(platform.x + platform.width / 2, drawY + platform.height - 2);
      ctx.moveTo(platform.x + platform.width / 2 + 5, drawY + 3);
      ctx.lineTo(platform.x + platform.width / 2 + 2, drawY + platform.height - 3);
      ctx.stroke();
    }

    // Rocket power-up
    if (platform.hasRocket) {
      const rx = platform.x + platform.width / 2 - 8;
      const ry = drawY - 28;
      ctx.fillStyle = "#E91E63";
      ctx.beginPath();
      ctx.moveTo(rx + 8, ry);
      ctx.lineTo(rx + 16, ry + 20);
      ctx.lineTo(rx, ry + 20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#E3F2FD";
      ctx.beginPath();
      ctx.arc(rx + 8, ry + 10, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#AD1457";
      ctx.beginPath();
      ctx.moveTo(rx - 2, ry + 20);
      ctx.lineTo(rx + 3, ry + 14);
      ctx.lineTo(rx + 3, ry + 20);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(rx + 18, ry + 20);
      ctx.lineTo(rx + 13, ry + 14);
      ctx.lineTo(rx + 13, ry + 20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#FF9800";
      ctx.beginPath();
      ctx.moveTo(rx + 3, ry + 20);
      ctx.lineTo(rx + 8, ry + 28);
      ctx.lineTo(rx + 13, ry + 20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#FFEB3B";
      ctx.beginPath();
      ctx.moveTo(rx + 5, ry + 20);
      ctx.lineTo(rx + 8, ry + 25);
      ctx.lineTo(rx + 11, ry + 20);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[], camY: number) {
  for (const p of particles) {
    ctx.globalAlpha = p.life / 40;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y - camY, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawHUD(ctx: CanvasRenderingContext2D, score: number, rocketTimer: number, combo: number, coinCount: number, shieldActive: boolean, magnetActive: boolean) {
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.font = "bold 20px 'Segoe UI', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Score: ${score}`, 10, 30);

  // Coin counter
  ctx.fillStyle = "#FFC107";
  ctx.font = "bold 16px 'Segoe UI', sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`🪙 ${coinCount}`, CANVAS_WIDTH - 10, 30);

  // Active power-up indicators
  const indicators: string[] = [];
  if (shieldActive) indicators.push("🛡️");
  if (magnetActive) indicators.push("🧲");
  if (indicators.length > 0) {
    ctx.textAlign = "left";
    ctx.font = "18px sans-serif";
    ctx.fillText(indicators.join(" "), 10, 55);
  }

  // Combo display
  if (combo > 1) {
    ctx.textAlign = "right";
    ctx.font = "bold 18px 'Segoe UI', sans-serif";
    const comboAlpha = Math.min(1, 0.5 + combo * 0.1);
    ctx.fillStyle = combo >= 10 ? `rgba(233,30,99,${comboAlpha})` : combo >= 5 ? `rgba(255,152,0,${comboAlpha})` : `rgba(76,175,80,${comboAlpha})`;
    ctx.fillText(`x${combo} COMBO`, CANVAS_WIDTH - 10, 52);
  }

  if (rocketTimer > 0) {
    const barWidth = 100;
    const barHeight = 8;
    const barX = CANVAS_WIDTH / 2 - barWidth / 2;
    const barY = 10;
    const fill = rocketTimer / ROCKET_DURATION;
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(barX, barY, barWidth, barHeight);
    ctx.fillStyle = "#E91E63";
    ctx.fillRect(barX, barY, barWidth * fill, barHeight);
    ctx.strokeStyle = "rgba(0,0,0,0.5)";
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barWidth, barHeight);
    ctx.fillStyle = "white";
    ctx.font = "bold 10px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🚀 ROCKET", CANVAS_WIDTH / 2, barY + barHeight + 14);
  }
}

export function drawCoins(ctx: CanvasRenderingContext2D, coins: Coin[], camY: number, frameCount: number) {
  for (const coin of coins) {
    if (coin.collected) continue;
    const drawY = coin.y - camY;
    if (drawY > CANVAS_HEIGHT + 20 || drawY < -20) continue;

    const bob = Math.sin(frameCount * 0.08 + coin.x) * 3;
    const cy = drawY + bob;

    // Glow
    ctx.fillStyle = "rgba(255,193,7,0.2)";
    ctx.beginPath();
    ctx.arc(coin.x, cy, COIN_RADIUS + 4, 0, Math.PI * 2);
    ctx.fill();

    // Outer ring
    ctx.fillStyle = "#FFC107";
    ctx.beginPath();
    ctx.arc(coin.x, cy, COIN_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Inner ring
    ctx.fillStyle = "#FFD54F";
    ctx.beginPath();
    ctx.arc(coin.x, cy, COIN_RADIUS - 3, 0, Math.PI * 2);
    ctx.fill();

    // Dollar sign
    ctx.fillStyle = "#F57F17";
    ctx.font = "bold 12px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("$", coin.x, cy);
    ctx.textBaseline = "alphabetic";
  }
}

export function drawMonsters(ctx: CanvasRenderingContext2D, monsters: Monster[], camY: number, frameCount: number) {
  for (const m of monsters) {
    if (m.dead) continue;
    const drawX = m.x;
    const drawY = m.y - camY;
    if (drawY > CANVAS_HEIGHT + 50 || drawY < -50) continue;

    ctx.save();

    // Body
    ctx.fillStyle = "#9C27B0";
    ctx.beginPath();
    ctx.ellipse(drawX + m.width / 2, drawY + m.height / 2, m.width / 2, m.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Spikes
    const spikes = 6;
    ctx.fillStyle = "#7B1FA2";
    for (let i = 0; i < spikes; i++) {
      const angle = (i / spikes) * Math.PI * 2 + frameCount * 0.03;
      const sx = drawX + m.width / 2 + Math.cos(angle) * (m.width / 2 + 5);
      const sy = drawY + m.height / 2 + Math.sin(angle) * (m.height / 2 + 5);
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eyes (angry)
    const ecx = drawX + m.width / 2;
    const ecy = drawY + m.height / 2 - 3;
    ctx.fillStyle = "white";
    ctx.beginPath(); ctx.ellipse(ecx - 7, ecy, 6, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ecx + 7, ecy, 6, 7, 0, 0, Math.PI * 2); ctx.fill();
    // Pupils
    ctx.fillStyle = "#E91E63";
    ctx.beginPath(); ctx.arc(ecx - 7, ecy, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ecx + 7, ecy, 3, 0, Math.PI * 2); ctx.fill();
    // Angry eyebrows
    ctx.strokeStyle = "#4A148C";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ecx - 12, ecy - 8);
    ctx.lineTo(ecx - 3, ecy - 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ecx + 12, ecy - 8);
    ctx.lineTo(ecx + 3, ecy - 5);
    ctx.stroke();

    // Mouth
    ctx.fillStyle = "#E91E63";
    ctx.beginPath();
    ctx.arc(ecx, ecy + 10, 5, 0, Math.PI);
    ctx.fill();

    ctx.restore();
  }
}
