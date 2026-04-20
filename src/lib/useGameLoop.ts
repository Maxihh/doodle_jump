"use client";

import { useRef, useCallback } from "react";
import type { Player, Platform, Particle, LeaderboardEntry, Coin, Monster, Projectile, BlackHole, Boss } from "./types";
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, PLAYER_WIDTH, PLAYER_HEIGHT,
  PLATFORM_WIDTH, PLATFORM_HEIGHT, PLATFORM_COUNT,
  GRAVITY, JUMP_FORCE, MOVE_SPEED, SPRING_JUMP_FORCE,
  ROCKET_DURATION, ROCKET_SPEED,
  BROKEN_PLATFORM_CHANCE, MOVING_PLATFORM_CHANCE, SPRING_CHANCE, ROCKET_CHANCE,
  CHARACTERS,
  COIN_CHANCE, COIN_RADIUS, COIN_BONUS,
  MONSTER_SCORE_THRESHOLD, MONSTER_SPAWN_CHANCE, MONSTER_WIDTH, MONSTER_HEIGHT, MONSTER_SPEED, MONSTER_KILL_BONUS,
  MAGNET_RANGE, HEAD_START_SCORE,
  VANISHING_PLATFORM_CHANCE, VANISHING_TIMER,
  BLACK_HOLE_SCORE_THRESHOLD, BLACK_HOLE_SPAWN_CHANCE, BLACK_HOLE_RADIUS, BLACK_HOLE_PULL, BLACK_HOLE_LIFETIME,
  BOSS_THRESHOLDS, BOSS_WIDTH, BOSS_HEIGHT, BOSS_HP, BOSS_SPEED, BOSS_SHOOT_INTERVAL, BOSS_KILL_BONUS,
  MONSTER_SHOOT_CHANCE, MONSTER_SHOOT_INTERVAL, PROJECTILE_SPEED, PROJECTILE_RADIUS,
  SHAKE_DURATION, SHAKE_INTENSITY,
} from "./constants";
import { drawBackground, drawPlayer, drawPlatform, drawParticles, drawHUD, drawCoins, drawMonsters, drawBlackHoles, drawBoss, drawProjectiles } from "./rendering";

interface GameLoopCallbacks {
  onScoreUpdate: (score: number) => void;
  onGameOver: (score: number, lb: LeaderboardEntry[], coinsCollected: number) => void;
  getSelectedChar: () => number;
  getPlayerName: () => string;
  getPowerUps: () => { shield: boolean; headStart: boolean; magnet: boolean };
}

export function useGameLoop(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  callbacks: GameLoopCallbacks,
) {
  const playerRef = useRef<Player>({
    x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2,
    y: CANVAS_HEIGHT - 100,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    dy: 0, dx: 0,
    jumping: false,
    facingRight: true,
    rocketTimer: 0,
  });
  const platformsRef = useRef<Platform[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const coinsRef = useRef<Coin[]>([]);
  const monstersRef = useRef<Monster[]>([]);
  const keysRef = useRef<Record<string, boolean>>({});
  const animFrameRef = useRef<number>(0);
  const cameraYRef = useRef(0);
  const scoreRef = useRef(0);
  const highScoreRef = useRef(0);
  const gameRunningRef = useRef(false);
  const comboRef = useRef(0);
  const coinCountRef = useRef(0);
  const frameCountRef = useRef(0);
  const lastPlatformYRef = useRef(0);
  const shieldActiveRef = useRef(false);
  const magnetActiveRef = useRef(false);
  const projectilesRef = useRef<Projectile[]>([]);
  const blackHolesRef = useRef<BlackHole[]>([]);
  const bossRef = useRef<Boss | null>(null);
  const shakeRef = useRef(0);
  const bossesDefeatedRef = useRef<number[]>([]);

  const createPlatform = useCallback((x: number, y: number): Platform => {
    // Difficulty scales with score: 0 at start, caps at 1.0 around 15000+
    const difficulty = Math.min(scoreRef.current / 15000, 1.0);

    const brokenChance = BROKEN_PLATFORM_CHANCE + difficulty * 0.25; // 0.15 → 0.40
    const movingChance = MOVING_PLATFORM_CHANCE + difficulty * 0.15; // 0.20 → 0.35
    const movingSpeed = 2 + difficulty * 3; // 2 → 5

    const rand = Math.random();
    let type: Platform["type"] = "normal";
    if (rand < brokenChance && y < CANVAS_HEIGHT - 200) {
      type = "broken";
    } else if (rand < brokenChance + movingChance && y < CANVAS_HEIGHT - 200) {
      type = "moving";
    } else if (rand < brokenChance + movingChance + VANISHING_PLATFORM_CHANCE * difficulty && y < CANVAS_HEIGHT - 200) {
      type = "vanishing";
    }
    return {
      x, y,
      width: PLATFORM_WIDTH, height: PLATFORM_HEIGHT,
      type, broken: false,
      dx: type === "moving" ? (Math.random() > 0.5 ? movingSpeed : -movingSpeed) : 0,
      hasSpring: type === "normal" && Math.random() < SPRING_CHANCE,
      hasRocket: type === "normal" && Math.random() < ROCKET_CHANCE,
    };
  }, []);

  const spawnParticles = useCallback((x: number, y: number, color: string, count: number) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x, y,
        dx: (Math.random() - 0.5) * 4,
        dy: (Math.random() - 0.5) * 4,
        life: 20 + Math.random() * 20,
        color,
      });
    }
  }, []);

  const initGame = useCallback(() => {
    const powerUps = callbacks.getPowerUps();
    shieldActiveRef.current = powerUps.shield;
    magnetActiveRef.current = powerUps.magnet;

    scoreRef.current = powerUps.headStart ? HEAD_START_SCORE : 0;
    cameraYRef.current = powerUps.headStart ? -HEAD_START_SCORE : 0;

    playerRef.current = {
      x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2,
      y: powerUps.headStart ? CANVAS_HEIGHT - 100 - HEAD_START_SCORE : CANVAS_HEIGHT - 100,
      width: PLAYER_WIDTH, height: PLAYER_HEIGHT,
      dy: JUMP_FORCE, dx: 0,
      jumping: true, facingRight: true,
      rocketTimer: 0,
    };

    const startY = playerRef.current.y + 100;
    const platforms: Platform[] = [{
      x: CANVAS_WIDTH / 2 - PLATFORM_WIDTH / 2,
      y: startY,
      width: PLATFORM_WIDTH, height: PLATFORM_HEIGHT,
      type: "normal", broken: false,
      hasSpring: false, hasRocket: false,
    }];

    for (let i = 1; i < PLATFORM_COUNT; i++) {
      const x = Math.random() * (CANVAS_WIDTH - PLATFORM_WIDTH);
      const y = startY - i * (CANVAS_HEIGHT / PLATFORM_COUNT);
      platforms.push(createPlatform(x, y));
    }

    platformsRef.current = platforms;
    particlesRef.current = [];
    coinsRef.current = [];
    monstersRef.current = [];
    projectilesRef.current = [];
    blackHolesRef.current = [];
    bossRef.current = null;
    shakeRef.current = 0;
    bossesDefeatedRef.current = [];
    comboRef.current = 0;
    coinCountRef.current = 0;
    frameCountRef.current = 0;
    lastPlatformYRef.current = 0;
  }, [createPlatform, callbacks]);

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameRunningRef.current) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    frameCountRef.current++;
    const player = playerRef.current;
    const platforms = platformsRef.current;
    const keys = keysRef.current;
    const particles = particlesRef.current;
    const coins = coinsRef.current;
    const monsters = monstersRef.current;
    const projectiles = projectilesRef.current;
    const blackHoles = blackHolesRef.current;
    const boss = bossRef.current;

    // Input
    if (keys["ArrowLeft"] || keys["a"]) {
      player.dx = -MOVE_SPEED;
      player.facingRight = false;
    } else if (keys["ArrowRight"] || keys["d"]) {
      player.dx = MOVE_SPEED;
      player.facingRight = true;
    } else {
      player.dx = 0;
    }

    // Physics
    if (player.rocketTimer > 0) {
      player.rocketTimer--;
      player.dy = ROCKET_SPEED;
      if (Math.random() < 0.5) {
        particlesRef.current.push({
          x: player.x + player.width / 2 + (Math.random() - 0.5) * 10,
          y: player.y + player.height,
          dx: (Math.random() - 0.5) * 2,
          dy: 2 + Math.random() * 3,
          life: 15 + Math.random() * 10,
          color: Math.random() > 0.5 ? "#FF9800" : "#FFEB3B",
        });
      }
    } else {
      player.dy += GRAVITY;
    }
    player.x += player.dx;
    player.y += player.dy;

    // Wrap
    if (player.x + player.width < 0) player.x = CANVAS_WIDTH;
    else if (player.x > CANVAS_WIDTH) player.x = -player.width;

    // Platform collision
    let landedThisFrame = false;
    if (player.dy > 0) {
      for (const plat of platforms) {
        if (plat.broken) continue;
        const playerBottom = player.y + player.height;
        const playerPrevBottom = playerBottom - player.dy;
        if (
          playerBottom >= plat.y &&
          playerPrevBottom <= plat.y + 5 &&
          player.x + player.width > plat.x + 5 &&
          player.x < plat.x + plat.width - 5
        ) {
          if (plat.hasRocket) {
            player.rocketTimer = ROCKET_DURATION;
            plat.hasRocket = false;
            spawnParticles(plat.x + plat.width / 2, plat.y - 20, "#E91E63", 10);
          } else if (plat.hasSpring) {
            player.dy = SPRING_JUMP_FORCE;
            spawnParticles(plat.x + plat.width / 2, plat.y - 10, "#FF5722", 6);
          } else {
            player.dy = JUMP_FORCE;
          }
          player.y = plat.y - player.height;
          player.jumping = true;
          landedThisFrame = true;
          spawnParticles(player.x + player.width / 2, player.y + player.height, "#4CAF50", 4);

          if (plat.type === "broken") {
            plat.broken = true;
            spawnParticles(plat.x + plat.width / 2, plat.y, "#8D6E63", 8);
          }
          if (plat.type === "vanishing" && plat.vanishTimer === undefined) {
            plat.vanishTimer = VANISHING_TIMER;
          }
        }
      }
    }

    // Update vanishing platforms
    for (const plat of platforms) {
      if (plat.type === "vanishing" && plat.vanishTimer !== undefined) {
        plat.vanishTimer--;
        if (plat.vanishTimer <= 0) {
          plat.broken = true;
          spawnParticles(plat.x + plat.width / 2, plat.y, "#CE93D8", 10);
        }
      }
    }

    // Combo
    if (landedThisFrame) {
      comboRef.current++;
      if (comboRef.current > 1) {
        const bonus = comboRef.current * 10;
        scoreRef.current += bonus;
      }
    }
    // Reset combo if falling below last platform
    if (player.dy > 8) {
      comboRef.current = 0;
    }

    // Coin collision + magnet
    const pcx = player.x + player.width / 2;
    const pcy = player.y + player.height / 2;
    for (const coin of coins) {
      if (coin.collected) continue;
      const dx = pcx - coin.x;
      const dy = pcy - coin.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Magnet: attract coins within range
      if (magnetActiveRef.current && dist < MAGNET_RANGE && dist > 1) {
        coin.x += (dx / dist) * 3;
        coin.y += (dy / dist) * 3;
      }

      if (dist < COIN_RADIUS + player.width / 2) {
        coin.collected = true;
        coinCountRef.current++;
        scoreRef.current += COIN_BONUS;
        spawnParticles(coin.x, coin.y, "#FFC107", 6);
        callbacks.onScoreUpdate(scoreRef.current);
      }
    }

    // Monster collision
    for (const m of monsters) {
      if (m.dead) continue;
      // Check overlap
      if (
        player.x + player.width > m.x + 4 &&
        player.x < m.x + m.width - 4 &&
        player.y + player.height > m.y + 4 &&
        player.y < m.y + m.height - 4
      ) {
        // Player landing on top kills monster
        if (player.dy > 0 && player.y + player.height < m.y + m.height / 2) {
          m.dead = true;
          player.dy = JUMP_FORCE;
          scoreRef.current += MONSTER_KILL_BONUS;
          spawnParticles(m.x + m.width / 2, m.y + m.height / 2, "#9C27B0", 12);
          callbacks.onScoreUpdate(scoreRef.current);
        } else if (player.rocketTimer <= 0) {
          if (shieldActiveRef.current) {
            // Shield absorbs one hit
            shieldActiveRef.current = false;
            m.dead = true;
            player.dy = JUMP_FORCE;
            spawnParticles(pcx, pcy, "#2196F3", 15);
          } else {
            // Monster kills player
            gameRunningRef.current = false;
            if (scoreRef.current > highScoreRef.current) {
              highScoreRef.current = scoreRef.current;
            }
            const charDef = CHARACTERS[callbacks.getSelectedChar()];
            const entry: LeaderboardEntry = {
              name: callbacks.getPlayerName() || "Spieler",
              score: scoreRef.current,
              character: charDef.emoji,
              date: new Date().toLocaleDateString("de-DE"),
            };
            callbacks.onGameOver(scoreRef.current, [entry], coinCountRef.current);
            return;
          }
        }
      }
    }

    // Move monsters + shooting
    for (const m of monsters) {
      if (m.dead) continue;
      m.x += m.dx;
      if (m.x <= 0 || m.x + m.width >= CANVAS_WIDTH) {
        m.dx = -m.dx;
      }
      // Monster shooting
      if (m.shootTimer !== undefined) {
        m.shootTimer--;
        if (m.shootTimer <= 0) {
          m.shootTimer = MONSTER_SHOOT_INTERVAL;
          const mx = m.x + m.width / 2;
          const my = m.y + m.height;
          const angle = Math.atan2(player.y - my, player.x + player.width / 2 - mx);
          projectiles.push({
            x: mx, y: my,
            dx: Math.cos(angle) * PROJECTILE_SPEED,
            dy: Math.sin(angle) * PROJECTILE_SPEED,
            radius: PROJECTILE_RADIUS,
          });
        }
      }
    }

    // Update projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.x += p.dx;
      p.y += p.dy;
      // Off screen?
      if (p.y - cameraYRef.current > CANVAS_HEIGHT + 50 || p.y - cameraYRef.current < -50 || p.x < -50 || p.x > CANVAS_WIDTH + 50) {
        projectiles.splice(i, 1);
        continue;
      }
      // Hit player?
      const pdx = p.x - (player.x + player.width / 2);
      const pdy = p.y - (player.y + player.height / 2);
      if (Math.sqrt(pdx * pdx + pdy * pdy) < p.radius + player.width / 3) {
        if (shieldActiveRef.current) {
          shieldActiveRef.current = false;
          spawnParticles(p.x, p.y, "#2196F3", 10);
          projectiles.splice(i, 1);
        } else if (player.rocketTimer <= 0) {
          // Projectile kills player
          gameRunningRef.current = false;
          shakeRef.current = SHAKE_DURATION;
          if (scoreRef.current > highScoreRef.current) {
            highScoreRef.current = scoreRef.current;
          }
          const charDef = CHARACTERS[callbacks.getSelectedChar()];
          const entry: LeaderboardEntry = {
            name: callbacks.getPlayerName() || "Spieler",
            score: scoreRef.current,
            character: charDef.emoji,
            date: new Date().toLocaleDateString("de-DE"),
          };
          callbacks.onGameOver(scoreRef.current, [entry], coinCountRef.current);
          return;
        }
      }
    }

    // Black hole mechanics
    for (let i = blackHoles.length - 1; i >= 0; i--) {
      const bh = blackHoles[i];
      bh.lifetime--;
      if (bh.lifetime <= 0) {
        blackHoles.splice(i, 1);
        continue;
      }
      // Pull player toward black hole
      const bdx = bh.x - (player.x + player.width / 2);
      const bdy = bh.y - (player.y + player.height / 2);
      const dist = Math.sqrt(bdx * bdx + bdy * bdy);
      if (dist < bh.radius * 4 && dist > 1) {
        const force = bh.pullStrength / (dist * 0.05);
        player.x += (bdx / dist) * Math.min(force, 3);
        player.y += (bdy / dist) * Math.min(force, 2);
      }
      // Teleport if player enters black hole center
      if (dist < bh.radius * 0.6) {
        player.x = Math.random() * (CANVAS_WIDTH - player.width);
        player.y = cameraYRef.current + 100 + Math.random() * 200;
        player.dy = JUMP_FORCE * 0.8;
        shakeRef.current = SHAKE_DURATION;
        spawnParticles(player.x + player.width / 2, player.y, "#7C4DFF", 20);
        spawnParticles(bh.x, bh.y, "#000000", 15);
        blackHoles.splice(i, 1);
      }
    }

    // Boss fight logic
    if (boss && boss.active && !boss.defeated) {
      // Keep boss on screen
      boss.y = cameraYRef.current + 60;
      boss.x += boss.dx;
      if (boss.x <= 0 || boss.x + boss.width >= CANVAS_WIDTH) {
        boss.dx = -boss.dx;
      }
      // Boss shoots
      boss.shootTimer--;
      if (boss.shootTimer <= 0) {
        boss.shootTimer = BOSS_SHOOT_INTERVAL;
        const bx = boss.x + boss.width / 2;
        const by = boss.y + boss.height;
        // Spread shot based on phase
        const spreadCount = boss.phase >= 2 ? 3 : boss.phase >= 1 ? 2 : 1;
        for (let s = 0; s < spreadCount; s++) {
          const angle = Math.PI / 2 + (s - (spreadCount - 1) / 2) * 0.4;
          projectiles.push({
            x: bx, y: by,
            dx: Math.cos(angle) * (PROJECTILE_SPEED + 0.5),
            dy: Math.sin(angle) * (PROJECTILE_SPEED + 0.5),
            radius: PROJECTILE_RADIUS + 1,
          });
        }
      }
      // Player landing on boss
      if (
        player.dy > 0 &&
        player.x + player.width > boss.x + 5 &&
        player.x < boss.x + boss.width - 5 &&
        player.y + player.height > boss.y &&
        player.y + player.height < boss.y + boss.height / 2 &&
        boss.hitCooldown <= 0
      ) {
        boss.hp--;
        boss.hitCooldown = 30;
        player.dy = JUMP_FORCE * 1.2;
        shakeRef.current = SHAKE_DURATION;
        spawnParticles(boss.x + boss.width / 2, boss.y + boss.height / 2, "#FF1744", 15);
        // Boss speed increases with damage
        boss.dx = (boss.dx > 0 ? 1 : -1) * (BOSS_SPEED + (boss.maxHp - boss.hp) * 0.5);
        if (boss.hp <= 0) {
          boss.defeated = true;
          boss.active = false;
          scoreRef.current += BOSS_KILL_BONUS;
          shakeRef.current = SHAKE_DURATION * 2;
          for (let p = 0; p < 30; p++) {
            spawnParticles(boss.x + Math.random() * boss.width, boss.y + Math.random() * boss.height,
              ["#FF1744", "#FF9100", "#FFEA00", "#76FF03"][Math.floor(Math.random() * 4)], 3);
          }
          callbacks.onScoreUpdate(scoreRef.current);
        }
      }
      if (boss.hitCooldown > 0) boss.hitCooldown--;
      // Boss body collision (not landing on top) kills player
      if (
        !boss.defeated &&
        player.x + player.width > boss.x + 5 &&
        player.x < boss.x + boss.width - 5 &&
        player.y + player.height > boss.y + boss.height / 2 &&
        player.y < boss.y + boss.height &&
        player.rocketTimer <= 0
      ) {
        if (shieldActiveRef.current) {
          shieldActiveRef.current = false;
          player.dy = JUMP_FORCE;
          spawnParticles(player.x + player.width / 2, player.y + player.height / 2, "#2196F3", 15);
        } else {
          gameRunningRef.current = false;
          shakeRef.current = SHAKE_DURATION;
          if (scoreRef.current > highScoreRef.current) highScoreRef.current = scoreRef.current;
          const charDef = CHARACTERS[callbacks.getSelectedChar()];
          const entry: LeaderboardEntry = {
            name: callbacks.getPlayerName() || "Spieler",
            score: scoreRef.current,
            character: charDef.emoji,
            date: new Date().toLocaleDateString("de-DE"),
          };
          callbacks.onGameOver(scoreRef.current, [entry], coinCountRef.current);
          return;
        }
      }
    }

    // Spawn boss at thresholds
    for (let i = 0; i < BOSS_THRESHOLDS.length; i++) {
      if (scoreRef.current >= BOSS_THRESHOLDS[i] && !bossesDefeatedRef.current.includes(i) && (!boss || boss.defeated)) {
        bossesDefeatedRef.current.push(i);
        const bossHp = BOSS_HP[i] || 5;
        bossRef.current = {
          x: CANVAS_WIDTH / 2 - BOSS_WIDTH / 2,
          y: cameraYRef.current + 60,
          width: BOSS_WIDTH, height: BOSS_HEIGHT,
          hp: bossHp, maxHp: bossHp,
          dx: BOSS_SPEED,
          phase: i,
          hitCooldown: 0,
          shootTimer: BOSS_SHOOT_INTERVAL,
          active: true, defeated: false,
        };
        shakeRef.current = SHAKE_DURATION;
        break;
      }
    }

    // Decrease shake
    if (shakeRef.current > 0) shakeRef.current--;

    // Camera
    const scrollThreshold = CANVAS_HEIGHT * 0.4;
    if (player.y - cameraYRef.current < scrollThreshold) {
      const diff = scrollThreshold - (player.y - cameraYRef.current);
      cameraYRef.current -= diff;
      scoreRef.current += Math.floor(diff);
      callbacks.onScoreUpdate(scoreRef.current);
    }

    // Moving platforms
    for (const plat of platforms) {
      if (plat.type === "moving" && !plat.broken) {
        plat.x += plat.dx || 0;
        if (plat.x <= 0 || plat.x + plat.width >= CANVAS_WIDTH) {
          plat.dx = -(plat.dx || 0);
        }
      }
    }

    // Generate new platforms + coins + monsters
    const difficulty = Math.min(scoreRef.current / 15000, 1.0);
    const highestPlatform = Math.min(...platforms.map((p) => p.y));
    if (highestPlatform > cameraYRef.current - 100) {
      // Gap grows with difficulty: 60-90 at start → 80-130 at max
      const baseGap = 60 + difficulty * 20;
      const gapRange = 30 + difficulty * 10;
      const gap = baseGap + Math.random() * gapRange;
      const newX = Math.random() * (CANVAS_WIDTH - PLATFORM_WIDTH);
      const newY = highestPlatform - gap;
      const newPlat = createPlatform(newX, newY);
      platforms.push(newPlat);

      // Spawn coin near platform (less common at higher difficulty)
      const coinChance = COIN_CHANCE * (1 - difficulty * 0.4); // 0.3 → 0.18
      if (Math.random() < coinChance && newPlat.type === "normal") {
        coins.push({
          x: newX + PLATFORM_WIDTH / 2 + (Math.random() - 0.5) * 40,
          y: newY - 30 - Math.random() * 20,
          collected: false,
        });
      }

      // Spawn monster at higher scores (spawn rate and speed scale with difficulty)
      const monsterChance = MONSTER_SPAWN_CHANCE + difficulty * 0.12; // 0.08 → 0.20
      const monsterSpeed = MONSTER_SPEED + difficulty * 2.5; // 1.5 → 4.0
      if (scoreRef.current > MONSTER_SCORE_THRESHOLD && Math.random() < monsterChance) {
        const mx = Math.random() * (CANVAS_WIDTH - MONSTER_WIDTH);
        const my = newY - 50 - Math.random() * 60;
        // avoid duplicate monsters too close
        const tooClose = monsters.some((m) => !m.dead && Math.abs(m.y - my) < 150);
        if (!tooClose) {
          const isShooter = Math.random() < MONSTER_SHOOT_CHANCE * difficulty;
          monsters.push({
            x: mx, y: my,
            width: MONSTER_WIDTH, height: MONSTER_HEIGHT,
            dx: Math.random() > 0.5 ? monsterSpeed : -monsterSpeed,
            dead: false,
            shootTimer: isShooter ? MONSTER_SHOOT_INTERVAL : undefined,
          });
        }
      }

      // Spawn black holes at higher scores
      if (scoreRef.current > BLACK_HOLE_SCORE_THRESHOLD && Math.random() < BLACK_HOLE_SPAWN_CHANCE * (1 + difficulty)) {
        const bhx = 30 + Math.random() * (CANVAS_WIDTH - 60);
        const bhy = newY - 80 - Math.random() * 60;
        const tooClose = blackHoles.some((bh) => Math.abs(bh.y - bhy) < 200);
        if (!tooClose) {
          blackHoles.push({
            x: bhx, y: bhy,
            radius: BLACK_HOLE_RADIUS,
            pullStrength: BLACK_HOLE_PULL,
            lifetime: BLACK_HOLE_LIFETIME,
          });
        }
      }
    }

    // Remove old platforms/coins/monsters/projectiles/blackholes
    platformsRef.current = platforms.filter((p) => {
      if (p.type === "vanishing" && p.broken) return false; // vanished
      return p.y - cameraYRef.current < CANVAS_HEIGHT + 100;
    });
    coinsRef.current = coins.filter((c) => !c.collected && c.y - cameraYRef.current < CANVAS_HEIGHT + 100);
    monstersRef.current = monsters.filter((m) => !m.dead && m.y - cameraYRef.current < CANVAS_HEIGHT + 100);
    blackHolesRef.current = blackHoles.filter((bh) => bh.lifetime > 0);

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].x += particles[i].dx;
      particles[i].y += particles[i].dy;
      particles[i].life--;
      if (particles[i].life <= 0) particles.splice(i, 1);
    }

    // Game over (fell off screen)
    if (player.y - cameraYRef.current > CANVAS_HEIGHT + 50) {
      gameRunningRef.current = false;
      if (scoreRef.current > highScoreRef.current) {
        highScoreRef.current = scoreRef.current;
      }
      const charDef = CHARACTERS[callbacks.getSelectedChar()];
      const entry: LeaderboardEntry = {
        name: callbacks.getPlayerName() || "Spieler",
        score: scoreRef.current,
        character: charDef.emoji,
        date: new Date().toLocaleDateString("de-DE"),
      };
      callbacks.onGameOver(scoreRef.current, [entry], coinCountRef.current);
      return;
    }

    // Draw with screen shake
    ctx.save();
    if (shakeRef.current > 0) {
      const shakeX = (Math.random() - 0.5) * SHAKE_INTENSITY * (shakeRef.current / SHAKE_DURATION);
      const shakeY = (Math.random() - 0.5) * SHAKE_INTENSITY * (shakeRef.current / SHAKE_DURATION);
      ctx.translate(shakeX, shakeY);
    }
    drawBackground(ctx);
    for (const plat of platformsRef.current) {
      drawPlatform(ctx, plat, cameraYRef.current);
    }
    drawCoins(ctx, coinsRef.current, cameraYRef.current, frameCountRef.current);
    drawBlackHoles(ctx, blackHolesRef.current, cameraYRef.current, frameCountRef.current);
    drawMonsters(ctx, monstersRef.current, cameraYRef.current, frameCountRef.current);
    drawProjectiles(ctx, projectilesRef.current, cameraYRef.current, frameCountRef.current);
    if (bossRef.current && bossRef.current.active && !bossRef.current.defeated) {
      drawBoss(ctx, bossRef.current, cameraYRef.current, frameCountRef.current);
    }
    drawParticles(ctx, particles, cameraYRef.current);
    drawPlayer(ctx, player, cameraYRef.current, CHARACTERS[callbacks.getSelectedChar()]);
    drawHUD(ctx, scoreRef.current, player.rocketTimer, comboRef.current, coinCountRef.current, shieldActiveRef.current, magnetActiveRef.current, bossRef.current);
    ctx.restore();

    animFrameRef.current = requestAnimationFrame(gameLoop);
  }, [canvasRef, callbacks, createPlatform, spawnParticles]);

  const start = useCallback(() => {
    initGame();
    gameRunningRef.current = true;
    animFrameRef.current = requestAnimationFrame(gameLoop);
  }, [initGame, gameLoop]);

  const stop = useCallback(() => {
    gameRunningRef.current = false;
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
  }, []);

  const setHighScore = useCallback((val: number) => {
    highScoreRef.current = val;
  }, []);

  return { start, stop, keysRef, animFrameRef, setHighScore };
}
