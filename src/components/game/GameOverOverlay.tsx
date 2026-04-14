import type { LeaderboardEntry } from "@/lib/types";

interface Props {
  score: number;
  highScore: number;
  leaderboard: LeaderboardEntry[];
  onRestart: () => void;
  onMenu: () => void;
}

export default function GameOverOverlay({ score, highScore, leaderboard, onRestart, onMenu }: Props) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl z-20 bg-black/30">
      <div className="bg-white/95 rounded-xl p-6 mx-4 shadow-2xl text-center w-[320px]">
        <h2 className="text-4xl font-bold text-red-700 mb-2">Game Over!</h2>
        <p className="text-2xl font-semibold text-gray-800 mb-1">Score: {score}</p>
        {score >= highScore && score > 0 && (
          <p className="text-amber-500 font-bold mb-2">🏆 Neuer Highscore! 🏆</p>
        )}
        <p className="text-sm text-gray-500 mb-4">Highscore: {highScore}</p>

        {leaderboard.length > 0 && (
          <div className="mb-4 border-t pt-3">
            <p className="text-xs font-bold text-gray-500 mb-2">TOP 5</p>
            {leaderboard.slice(0, 5).map((entry, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs py-0.5">
                <span className="w-4 text-right">{idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}.`}</span>
                <span>{entry.character}</span>
                <span className="flex-1 text-left truncate text-gray-600">{entry.name}</span>
                <span className="font-bold text-green-600">{entry.score.toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={onRestart}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-lg shadow transition-all hover:scale-105"
          >
            Nochmal
          </button>
          <button
            onClick={onMenu}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3 rounded-lg transition-colors"
          >
            Menü
          </button>
        </div>
      </div>
    </div>
  );
}
