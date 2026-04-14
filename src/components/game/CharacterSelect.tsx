import type { CharacterDef } from "@/lib/types";

interface Props {
  characters: CharacterDef[];
  selectedChar: number;
  onSelect: (idx: number) => void;
  onBack: () => void;
}

export default function CharacterSelect({ characters, selectedChar, onSelect, onBack }: Props) {
  return (
    <div className="bg-gradient-to-b from-white to-gray-50 rounded-2xl p-6 mx-4 shadow-2xl max-h-[540px] overflow-y-auto w-[360px] border border-gray-200">
      <div className="text-center mb-5">
        <h2 className="text-2xl font-extrabold text-gray-800 tracking-tight">Charakter wählen</h2>
        <p className="text-xs text-gray-400 mt-1">Wähle deinen Helden</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {characters.map((char, idx) => {
          const isSelected = selectedChar === idx;
          return (
            <button
              key={char.id}
              onClick={() => onSelect(idx)}
              className={`relative flex flex-col items-center p-4 rounded-xl border-2 transition-all duration-200 group ${
                isSelected
                  ? "border-green-400 bg-gradient-to-b from-green-50 to-emerald-50 shadow-lg shadow-green-200/50 scale-[1.02]"
                  : "border-gray-200/80 bg-white hover:border-gray-300 hover:shadow-md hover:scale-[1.01]"
              }`}
            >
              {isSelected && (
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                  <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}

              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl mb-2 transition-transform duration-200 ${
                  isSelected ? "scale-110" : "group-hover:scale-105"
                }`}
                style={{
                  background: `linear-gradient(135deg, ${char.bodyColor}30, ${char.accentColor}20)`,
                  boxShadow: isSelected ? `0 4px 12px ${char.bodyColor}40` : "none",
                }}
              >
                {char.emoji}
              </div>

              <p className={`font-bold text-sm ${isSelected ? "text-green-700" : "text-gray-700"}`}>
                {char.name}
              </p>

              <div className="flex gap-1.5 mt-2">
                {[char.bodyColor, char.accentColor, char.feetColor].map((color, i) => (
                  <span
                    key={i}
                    className="w-3.5 h-3.5 rounded-full ring-1 ring-black/10 transition-transform group-hover:scale-110"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>

              {char.special && (
                <span className="mt-2 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                  {char.special === "mask" && "Stirnband"}
                  {char.special === "antenna" && "Antenne"}
                  {char.special === "ears" && "Ohren"}
                  {char.special === "hat" && "Helm"}
                  {char.special === "crown" && "Krone"}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <button
        onClick={onBack}
        className="w-full mt-5 bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Zurück
      </button>
    </div>
  );
}
