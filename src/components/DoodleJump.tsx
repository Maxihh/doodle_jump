"use client";

import { useEffect, useRef, useCallback, useState, useMemo } from "react";
import type { LeaderboardEntry, PowerUps } from "@/lib/types";
import { CANVAS_WIDTH, CANVAS_HEIGHT, CHARACTERS, SHOP_ITEMS } from "@/lib/constants";
import { drawMenuBackground } from "@/lib/rendering";
import { useMusic } from "@/lib/useMusic";
import { useGameLoop } from "@/lib/useGameLoop";
import CharacterSelect from "./game/CharacterSelect";
import Leaderboard from "./game/Leaderboard";
import GameOverOverlay from "./game/GameOverOverlay";
import NameInput from "./game/NameInput";
import MobileControls from "./game/MobileControls";
import Shop from "./game/Shop";

export default function DoodleJump() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<"menu" | "playing" | "gameover">("menu");
  const [menuScreen, setMenuScreen] = useState<"main" | "characters" | "leaderboard" | "shop">("main");
  const [selectedChar, setSelectedChar] = useState(0);
  const selectedCharRef = useRef(0);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [playerName, setPlayerName] = useState("");
  const [showNameInput, setShowNameInput] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const highScoreRef = useRef(0);
  const playerNameRef = useRef("");
  const [totalCoins, setTotalCoins] = useState(0);
  const [inventory, setInventory] = useState<PowerUps>({ shield: 0, headStart: 0, magnet: 0 });
  const inventoryRef = useRef<PowerUps>({ shield: 0, headStart: 0, magnet: 0 });

  const { startMusic, stopMusic } = useMusic();

  const gameCallbacks = useMemo(() => ({
    onScoreUpdate: (s: number) => setScore(s),
    onGameOver: (finalScore: number, lb: LeaderboardEntry[], coinsCollected: number) => {
      setScore(finalScore);
      // Submit score to server for cross-device persistence
      const entry = lb[0];
      if (entry) {
        fetch("/api/scores", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry),
        })
          .then((res) => res.json())
          .then((data: { highScore: number; leaderboard: LeaderboardEntry[] }) => {
            setHighScore(data.highScore);
            highScoreRef.current = data.highScore;
            setLeaderboard(data.leaderboard);
            localStorage.setItem("doodlejump-highscore", data.highScore.toString());
            localStorage.setItem("doodlejump-leaderboard", JSON.stringify(data.leaderboard));
          })
          .catch(() => {
            const stored = localStorage.getItem("doodlejump-highscore");
            const hs = stored ? parseInt(stored, 10) : 0;
            if (finalScore > hs) {
              setHighScore(finalScore);
              highScoreRef.current = finalScore;
              localStorage.setItem("doodlejump-highscore", finalScore.toString());
            }
            const savedLb = localStorage.getItem("doodlejump-leaderboard");
            let localLb: LeaderboardEntry[] = [];
            if (savedLb) { try { localLb = JSON.parse(savedLb); } catch { /* ignore */ } }
            localLb.push(entry);
            localLb.sort((a, b) => b.score - a.score);
            localLb = localLb.slice(0, 10);
            localStorage.setItem("doodlejump-leaderboard", JSON.stringify(localLb));
            setLeaderboard(localLb);
          });
      }
      // Add collected coins to total
      setTotalCoins((prev) => {
        const next = prev + coinsCollected;
        localStorage.setItem("doodlejump-coins", next.toString());
        return next;
      });
      setGameState("gameover");
      stopMusic();
    },
    getSelectedChar: () => selectedCharRef.current,
    getPlayerName: () => playerNameRef.current,
    getPowerUps: () => {
      const inv = inventoryRef.current;
      const active = {
        shield: inv.shield > 0,
        headStart: inv.headStart > 0,
        magnet: inv.magnet > 0,
      };
      // Consume power-ups
      const newInv = {
        shield: Math.max(0, inv.shield - (active.shield ? 1 : 0)),
        headStart: Math.max(0, inv.headStart - (active.headStart ? 1 : 0)),
        magnet: Math.max(0, inv.magnet - (active.magnet ? 1 : 0)),
      };
      inventoryRef.current = newInv;
      setInventory(newInv);
      localStorage.setItem("doodlejump-inventory", JSON.stringify(newInv));
      return active;
    },
  }), [stopMusic]);

  const { start: startLoop, stop: stopLoop, keysRef, animFrameRef, setHighScore: setLoopHighScore } = useGameLoop(canvasRef, gameCallbacks);

  // Load saved data
  useEffect(() => {
    const saved = localStorage.getItem("doodlejump-highscore");
    if (saved) {
      const val = parseInt(saved, 10);
      setHighScore(val);
      highScoreRef.current = val;
      setLoopHighScore(val);
    }
    const savedLb = localStorage.getItem("doodlejump-leaderboard");
    if (savedLb) {
      try { setLeaderboard(JSON.parse(savedLb)); } catch { /* ignore */ }
    }

    // Fetch from server for cross-device sync
    fetch("/api/scores")
      .then((res) => res.json())
      .then((data: { highScore: number; leaderboard: LeaderboardEntry[] }) => {
        if (data.highScore > highScoreRef.current) {
          setHighScore(data.highScore);
          highScoreRef.current = data.highScore;
          setLoopHighScore(data.highScore);
          localStorage.setItem("doodlejump-highscore", data.highScore.toString());
        }
        if (data.leaderboard && data.leaderboard.length > 0) {
          setLeaderboard(data.leaderboard);
          localStorage.setItem("doodlejump-leaderboard", JSON.stringify(data.leaderboard));
        }
      })
      .catch(() => { /* offline — use local data */ });

    const savedChar = localStorage.getItem("doodlejump-character");
    if (savedChar) {
      const idx = parseInt(savedChar, 10);
      if (idx >= 0 && idx < CHARACTERS.length) {
        setSelectedChar(idx);
        selectedCharRef.current = idx;
      }
    }
    const savedName = localStorage.getItem("doodlejump-playername");
    if (savedName) {
      setPlayerName(savedName);
      playerNameRef.current = savedName;
    }
    const savedCoins = localStorage.getItem("doodlejump-coins");
    if (savedCoins) {
      setTotalCoins(parseInt(savedCoins, 10) || 0);
    }
    const savedInv = localStorage.getItem("doodlejump-inventory");
    if (savedInv) {
      try {
        const inv = JSON.parse(savedInv);
        setInventory(inv);
        inventoryRef.current = inv;
      } catch { /* ignore */ }
    }
  }, [setLoopHighScore]);

  const startGame = useCallback(() => {
    if (!playerNameRef.current.trim()) {
      setShowNameInput(true);
      return;
    }
    setGameState("playing");
    setMenuScreen("main");
    setScore(0);
    startMusic();
    startLoop();
  }, [startMusic, startLoop]);

  const goToMenu = useCallback(() => {
    setGameState("menu");
    setMenuScreen("main");
  }, []);

  const selectCharacter = useCallback((idx: number) => {
    setSelectedChar(idx);
    selectedCharRef.current = idx;
    localStorage.setItem("doodlejump-character", idx.toString());
  }, []);

  const buyItem = useCallback((itemId: string) => {
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item || totalCoins < item.price) return;

    setTotalCoins((prev) => {
      const next = prev - item.price;
      localStorage.setItem("doodlejump-coins", next.toString());
      return next;
    });
    setInventory((prev) => {
      const next = { ...prev, [itemId]: (prev[itemId as keyof PowerUps] ?? 0) + 1 };
      inventoryRef.current = next;
      localStorage.setItem("doodlejump-inventory", JSON.stringify(next));
      return next;
    });
  }, [totalCoins]);

  const savePlayerName = useCallback((name: string) => {
    const sanitized = name.trim().slice(0, 20);
    setPlayerName(sanitized);
    playerNameRef.current = sanitized;
    localStorage.setItem("doodlejump-playername", sanitized);
    setShowNameInput(false);
  }, []);

  // Keyboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.key] = true;
      if ((e.key === " " || e.key === "Enter") && !showNameInput) {
        if (gameState === "menu" || gameState === "gameover") {
          startGame();
        }
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key] = false;
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [startGame, showNameInput, gameState, keysRef]);

  // Touch controls
  useEffect(() => {
    let touchStartX = 0;
    const handleTouchStart = (e: TouchEvent) => { touchStartX = e.touches[0].clientX; };
    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const diff = e.touches[0].clientX - touchStartX;
      keysRef.current["ArrowRight"] = diff > 10;
      keysRef.current["ArrowLeft"] = diff < -10;
      touchStartX = e.touches[0].clientX;
    };
    const handleTouchEnd = () => {
      keysRef.current["ArrowLeft"] = false;
      keysRef.current["ArrowRight"] = false;
    };
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.addEventListener("touchstart", handleTouchStart, { passive: true });
    canvas.addEventListener("touchmove", handleTouchMove, { passive: false });
    canvas.addEventListener("touchend", handleTouchEnd);
    return () => {
      canvas.removeEventListener("touchstart", handleTouchStart);
      canvas.removeEventListener("touchmove", handleTouchMove);
      canvas.removeEventListener("touchend", handleTouchEnd);
    };
  }, [keysRef]);

  // Draw background for menu/gameover
  useEffect(() => {
    if (gameState === "menu" || gameState === "gameover") {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (ctx) drawMenuBackground(ctx);
    }
  }, [gameState]);

  // Cleanup
  useEffect(() => {
    return () => {
      stopLoop();
      stopMusic();
    };
  }, [stopLoop, stopMusic]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 select-none">
      <div className="relative" style={{ width: CANVAS_WIDTH, maxWidth: "100vw" }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="rounded-xl shadow-2xl border-4 border-gray-700 w-full"
          style={{ maxHeight: "90vh", touchAction: "none" }}
        />

        {showNameInput && (
          <NameInput playerName={playerName} onSave={savePlayerName} />
        )}

        {gameState === "menu" && !showNameInput && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl z-20 bg-gradient-to-b from-sky-200 via-green-100 to-emerald-200">
            {menuScreen === "main" && (
              <div className="flex flex-col items-center gap-3">
                <h1 className="text-5xl font-bold text-green-900 drop-shadow-lg" style={{ textShadow: "2px 2px 4px rgba(0,0,0,0.1)" }}>
                  Doodle Jump
                </h1>
                <p className="text-2xl">{CHARACTERS[selectedChar].emoji}</p>
                <p className="text-sm text-gray-600">
                  Spieler: <span className="font-semibold">{playerName || "—"}</span>
                </p>
                <button onClick={startGame} className="bg-green-500 hover:bg-green-600 text-white font-bold text-xl py-3 px-10 rounded-xl shadow-lg transition-all hover:scale-105 mt-2">
                  START
                </button>
                <div className="flex gap-3 mt-2">
                  <button onClick={() => setMenuScreen("characters")} className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-5 rounded-lg shadow transition-all hover:scale-105 text-sm">
                    🎭 Charakter
                  </button>
                  <button onClick={() => setMenuScreen("leaderboard")} className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-5 rounded-lg shadow transition-all hover:scale-105 text-sm">
                    🏆 Rangliste
                  </button>
                </div>
                <button onClick={() => setMenuScreen("shop")} className="bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold py-2 px-6 rounded-lg shadow transition-all hover:scale-105 text-sm mt-1">
                  🏪 Shop (🪙 {totalCoins})
                </button>
                <button onClick={() => setShowNameInput(true)} className="text-gray-500 hover:text-gray-700 text-xs mt-1 underline">
                  Name ändern
                </button>
                <div className="mt-3 text-center">
                  <p className="text-gray-600 text-xs">← → oder A/D zum Bewegen</p>
                  {highScore > 0 && <p className="text-gray-500 text-xs mt-1">Highscore: {highScore}</p>}
                </div>
              </div>
            )}
            {menuScreen === "characters" && (
              <CharacterSelect characters={CHARACTERS} selectedChar={selectedChar} onSelect={selectCharacter} onBack={() => setMenuScreen("main")} />
            )}
            {menuScreen === "leaderboard" && (
              <Leaderboard leaderboard={leaderboard} onBack={() => setMenuScreen("main")} />
            )}
            {menuScreen === "shop" && (
              <Shop totalCoins={totalCoins} inventory={inventory} onBuy={buyItem} onBack={() => setMenuScreen("main")} />
            )}
          </div>
        )}

        {gameState === "gameover" && (
          <GameOverOverlay score={score} highScore={highScore} leaderboard={leaderboard} onRestart={startGame} onMenu={goToMenu} />
        )}

        {gameState === "playing" && <MobileControls keysRef={keysRef} />}
      </div>

      <p className="text-gray-500 text-sm mt-4 hidden md:block">
        ← → oder A/D zum Steuern | Leertaste zum Starten
      </p>
    </div>
  );
}
