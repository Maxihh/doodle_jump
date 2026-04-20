import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

interface LeaderboardEntry {
  name: string;
  score: number;
  character: string;
  date: string;
}

interface ScoresData {
  highScore: number;
  leaderboard: LeaderboardEntry[];
}

const MAX_LEADERBOARD = 10;
const DATA_FILE = path.join(process.cwd(), "data", "scores.json");

function readData(): ScoresData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf-8");
      return JSON.parse(raw);
    }
  } catch {
    /* ignore corrupt file */
  }
  return { highScore: 0, leaderboard: [] };
}

function writeData(data: ScoresData) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

// GET — fetch current highscore + leaderboard
export async function GET() {
  const data = readData();
  return NextResponse.json(data);
}

// POST — submit a new score
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, score, character, date } = body;

    if (typeof score !== "number" || score < 0) {
      return NextResponse.json({ error: "Invalid score" }, { status: 400 });
    }

    const sanitizedName = String(name || "Spieler").slice(0, 20);
    const sanitizedChar = String(character || "🐸").slice(0, 4);
    const sanitizedDate = String(date || new Date().toLocaleDateString("de-DE")).slice(0, 20);

    const data = readData();

    // Update highscore
    if (score > data.highScore) {
      data.highScore = score;
    }

    // Add to leaderboard
    const entry: LeaderboardEntry = {
      name: sanitizedName,
      score,
      character: sanitizedChar,
      date: sanitizedDate,
    };
    data.leaderboard.push(entry);
    data.leaderboard.sort((a, b) => b.score - a.score);
    data.leaderboard = data.leaderboard.slice(0, MAX_LEADERBOARD);

    writeData(data);

    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
