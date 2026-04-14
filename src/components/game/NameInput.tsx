interface Props {
  playerName: string;
  onSave: (name: string) => void;
}

export default function NameInput({ playerName, onSave }: Props) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-xl z-30">
      <div className="bg-white rounded-xl p-6 mx-4 shadow-2xl text-center">
        <h3 className="text-xl font-bold text-gray-800 mb-2">Wie heißt du?</h3>
        <p className="text-sm text-gray-500 mb-4">Dein Name für die Rangliste</p>
        <input
          type="text"
          maxLength={20}
          autoFocus
          className="w-full border-2 border-gray-300 rounded-lg px-3 py-2 text-center text-lg text-gray-900 focus:border-green-500 focus:outline-none mb-4"
          placeholder="Name eingeben..."
          defaultValue={playerName}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              onSave((e.target as HTMLInputElement).value);
            }
          }}
        />
        <button
          className="bg-green-500 text-white font-bold py-2 px-8 rounded-lg hover:bg-green-600 transition-colors"
          onClick={(e) => {
            const input = (e.target as HTMLElement).parentElement?.querySelector("input");
            onSave(input?.value || "Spieler");
          }}
        >
          OK
        </button>
      </div>
    </div>
  );
}
