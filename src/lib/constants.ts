import type { CharacterDef, ShopItem } from "./types";

export const CANVAS_WIDTH = 400;
export const CANVAS_HEIGHT = 600;
export const PLAYER_WIDTH = 40;
export const PLAYER_HEIGHT = 40;
export const PLATFORM_WIDTH = 70;
export const PLATFORM_HEIGHT = 15;
export const PLATFORM_COUNT = 7;
export const GRAVITY = 0.4;
export const JUMP_FORCE = -13;
export const MOVE_SPEED = 6;
export const SPRING_JUMP_FORCE = -22;
export const ROCKET_CHANCE = 0.05;
export const ROCKET_DURATION = 120;
export const ROCKET_SPEED = -6;
export const BROKEN_PLATFORM_CHANCE = 0.15;
export const MOVING_PLATFORM_CHANCE = 0.2;
export const SPRING_CHANCE = 0.1;
export const MAX_LEADERBOARD = 10;
export const COIN_CHANCE = 0.3;
export const COIN_RADIUS = 10;
export const COIN_BONUS = 50;
export const MONSTER_SCORE_THRESHOLD = 2000;
export const MONSTER_SPAWN_CHANCE = 0.08;
export const MONSTER_WIDTH = 36;
export const MONSTER_HEIGHT = 30;
export const MONSTER_SPEED = 1.5;
export const MONSTER_KILL_BONUS = 200;

export const CHARACTERS: CharacterDef[] = [
  { id: "doodler", name: "Doodler", emoji: "🐸", bodyColor: "#4CAF50", bellyColor: "#81C784", eyeStyle: "round", feetColor: "#FFC107", accentColor: "#388E3C" },
  { id: "ninja", name: "Ninja", emoji: "🥷", bodyColor: "#37474F", bellyColor: "#546E7A", eyeStyle: "narrow", feetColor: "#212121", accentColor: "#F44336", special: "mask" },
  { id: "robot", name: "Roboter", emoji: "🤖", bodyColor: "#78909C", bellyColor: "#B0BEC5", eyeStyle: "pixel", feetColor: "#455A64", accentColor: "#00BCD4", special: "antenna" },
  { id: "cat", name: "Katze", emoji: "🐱", bodyColor: "#FF8A65", bellyColor: "#FFCCBC", eyeStyle: "cat", feetColor: "#BF360C", accentColor: "#E64A19", special: "ears" },
  { id: "astronaut", name: "Astronaut", emoji: "👨‍🚀", bodyColor: "#ECEFF1", bellyColor: "#CFD8DC", eyeStyle: "visor", feetColor: "#90A4AE", accentColor: "#2196F3", special: "hat" },
];

export const SHOP_ITEMS: ShopItem[] = [
  { id: "shield", name: "Schild", emoji: "🛡️", description: "Überlebt 1 Monster-Treffer pro Spiel", price: 100 },
  { id: "headStart", name: "Kopfstart", emoji: "🚀", description: "Starte 1000 Punkte höher", price: 150 },
  { id: "magnet", name: "Münz-Magnet", emoji: "🧲", description: "Münzen werden angezogen", price: 200 },
];

export const MAGNET_RANGE = 100;
export const HEAD_START_SCORE = 1000;

// Vanishing platforms
export const VANISHING_PLATFORM_CHANCE = 0.12;
export const VANISHING_TIMER = 90; // frames before it disappears after touch

// Black holes
export const BLACK_HOLE_SCORE_THRESHOLD = 3000;
export const BLACK_HOLE_SPAWN_CHANCE = 0.03;
export const BLACK_HOLE_RADIUS = 25;
export const BLACK_HOLE_PULL = 1.2;
export const BLACK_HOLE_LIFETIME = 600;

// Boss fights
export const BOSS_THRESHOLDS = [5000, 15000, 30000];
export const BOSS_WIDTH = 80;
export const BOSS_HEIGHT = 60;
export const BOSS_HP = [5, 8, 12];
export const BOSS_SPEED = 2.5;
export const BOSS_SHOOT_INTERVAL = 60;
export const BOSS_KILL_BONUS = 1000;

// Monster projectiles
export const MONSTER_SHOOT_CHANCE = 0.4; // chance that a monster is a shooter
export const MONSTER_SHOOT_INTERVAL = 120;
export const PROJECTILE_SPEED = 3;
export const PROJECTILE_RADIUS = 5;

// Screen shake
export const SHAKE_DURATION = 15;
export const SHAKE_INTENSITY = 6;
