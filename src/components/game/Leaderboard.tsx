import type { LeaderboardEntry } from "@/lib/types";

interface Props {
  leaderboard: LeaderboardEntry[];
  onBack: () => void;
}

export default function Leaderboard({ leaderboard, onBack }: Props) {
  return (
    <div className="bg-white/95 rounded-xl p-5 mx-4 shadow-2xl max-h-[520px] overflow-y-auto w-[340px]">
      <h2 className="text-2xl font-bold text-gray-800 text-center mb-4">🏆 Rangliste</h2>
      {leaderboard.length === 0 ? (
        <p className="text-gray-500 text-center py-8">Noch keine Einträge. Spiel ein Spiel!</p>
      ) : (
        <div className="flex flex-col gap-1">
          {leaderboard.map((entry, idx) => (
            <div
              key={idx}
              className={`flex items-center gap-2 p-2 rounded-lg ${
                idx === 0 ? "bg-amber-50 border border-amber-200" :
                idx === 1 ? "bg-gray-50 border border-gray-200" :
                idx === 2 ? "bg-orange-50 border border-orange-200" :
                "bg-white"
              }`}
            >
              <span className="font-bold text-gray-400 w-6 text-right text-sm">
                {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}.`}
              </span>
              <span className="text-lg">{entry.character}</span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800 text-sm truncate">{entry.name}</p>
                <p className="text-xs text-gray-400">{entry.date}</p>
              </div>
              <span className="font-bold text-green-600 text-sm">{entry.score.toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
      <button
        onClick={onBack}
        className="w-full mt-4 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-2 rounded-lg transition-colors"
      >
        ← Zurück
      </button>
    </div>
  );
}
