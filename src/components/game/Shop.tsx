"use client";

import type { PowerUps } from "@/lib/types";
import { SHOP_ITEMS } from "@/lib/constants";

interface ShopProps {
  totalCoins: number;
  inventory: PowerUps;
  onBuy: (itemId: string) => void;
  onBack: () => void;
}

export default function Shop({ totalCoins, inventory, onBuy, onBack }: ShopProps) {
  const getOwned = (id: string): number => {
    return inventory[id as keyof PowerUps] ?? 0;
  };

  return (
    <div className="bg-gradient-to-b from-white to-gray-50 rounded-xl p-4 w-[360px] max-h-[540px] overflow-y-auto shadow-xl border border-gray-200">
      <h2 className="text-2xl font-bold text-center text-purple-700 mb-1">🏪 Shop</h2>
      <p className="text-center text-yellow-600 font-bold text-lg mb-3">🪙 {totalCoins}</p>

      <div className="flex flex-col gap-3">
        {SHOP_ITEMS.map((item) => {
          const owned = getOwned(item.id);
          const canAfford = totalCoins >= item.price;

          return (
            <div
              key={item.id}
              className="flex items-center gap-3 p-3 rounded-lg bg-white border border-gray-200 shadow-sm"
            >
              <span className="text-3xl">{item.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-800">{item.name}</span>
                  {owned > 0 && (
                    <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">
                      {owned}x
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500">{item.description}</p>
              </div>
              <button
                onClick={() => onBuy(item.id)}
                disabled={!canAfford}
                className={`px-3 py-1.5 rounded-lg font-bold text-sm whitespace-nowrap transition-all ${
                  canAfford
                    ? "bg-yellow-400 hover:bg-yellow-500 text-yellow-900 hover:scale-105 shadow"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                🪙 {item.price}
              </button>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-gray-400 text-center mt-3">
        Power-Ups werden beim nächsten Spiel automatisch eingesetzt
      </p>

      <button
        onClick={onBack}
        className="w-full mt-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-2 rounded-lg transition-all"
      >
        ← Zurück
      </button>
    </div>
  );
}
