import { useEffect, useState } from "react";
import { Crown, Dices, GripHorizontal } from "lucide-react";
import ChessGame from "./ChessGame";
import BackgammonGame from "./BackgammonGame";
import DominoesGame from "./DominoesGame";

export type ClassicsTab = "chess" | "backgammon" | "dominoes";

const TABS: Array<{ id: ClassicsTab; label: string; icon: typeof Crown }> = [
  { id: "chess", label: "3D Royal Chess", icon: Crown },
  { id: "backgammon", label: "Walnut Backgammon", icon: Dices },
  { id: "dominoes", label: "Ivory Dominoes", icon: GripHorizontal },
];

export default function ClassicsSuite({ initialTab = "chess" }: { initialTab?: ClassicsTab }) {
  const [tab, setTab] = useState<ClassicsTab>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#D4AF37]/30 bg-[#051324]/90 p-1.5">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex flex-1 min-w-[140px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition-colors ${
                active
                  ? "gold-frame text-[#051324]"
                  : "text-[#C6D5E4] hover:bg-[#0b2340] hover:text-[#FFF3C4]"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              {label}
            </button>
          );
        })}
      </div>

      {tab === "chess" ? <ChessGame /> : null}
      {tab === "backgammon" ? <BackgammonGame /> : null}
      {tab === "dominoes" ? <DominoesGame /> : null}
    </div>
  );
}
