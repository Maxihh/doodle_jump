// --- Types ---
export type PlatformType = "normal" | "broken" | "moving";

export interface Platform {
  x: number;
  y: number;
  width: number;
  height: number;
  type: PlatformType;
  broken: boolean;
  dx?: number;
  hasSpring: boolean;
  hasRocket: boolean;
}

export interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  dy: number;
  dx: number;
  jumping: boolean;
  facingRight: boolean;
  rocketTimer: number;
}

export interface Particle {
  x: number;
  y: number;
  dx: number;
  dy: number;
  life: number;
  color: string;
}

export interface CharacterDef {
  id: string;
  name: string;
  emoji: string;
  bodyColor: string;
  bellyColor: string;
  eyeStyle: "round" | "narrow" | "visor" | "cat" | "pixel";
  feetColor: string;
  accentColor: string;
  special?: "antenna" | "ears" | "hat" | "mask" | "crown";
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  character: string;
  date: string;
}

export interface Coin {
  x: number;
  y: number;
  collected: boolean;
}

export interface Monster {
  x: number;
  y: number;
  width: number;
  height: number;
  dx: number;
  dead: boolean;
}

export interface ShopItem {
  id: string;
  name: string;
  emoji: string;
  description: string;
  price: number;
}

export interface PowerUps {
  shield: number;
  headStart: number;
  magnet: number;
}
