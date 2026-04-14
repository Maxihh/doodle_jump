interface Props {
  keysRef: React.RefObject<Record<string, boolean>>;
}

export default function MobileControls({ keysRef }: Props) {
  return (
    <div className="flex justify-between mt-4 md:hidden w-full px-4">
      <button
        className="bg-gray-700 text-white rounded-full w-16 h-16 text-2xl active:bg-gray-600 transition-colors"
        onTouchStart={() => (keysRef.current["ArrowLeft"] = true)}
        onTouchEnd={() => (keysRef.current["ArrowLeft"] = false)}
        onMouseDown={() => (keysRef.current["ArrowLeft"] = true)}
        onMouseUp={() => (keysRef.current["ArrowLeft"] = false)}
      >
        ←
      </button>
      <button
        className="bg-gray-700 text-white rounded-full w-16 h-16 text-2xl active:bg-gray-600 transition-colors"
        onTouchStart={() => (keysRef.current["ArrowRight"] = true)}
        onTouchEnd={() => (keysRef.current["ArrowRight"] = false)}
        onMouseDown={() => (keysRef.current["ArrowRight"] = true)}
        onMouseUp={() => (keysRef.current["ArrowRight"] = false)}
      >
        →
      </button>
    </div>
  );
}
