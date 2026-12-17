import { useEffect, useState } from "react";
import { Dices, Layers, Sparkles } from "lucide-react";
import RummyGame from "./RummyGame";
import YambGame from "./YambGame";
import SlotsGame from "./SlotsGame";

export type ArcadeTab = "rummy" | "yamb" | "slots";

const TABS: Array<{ id: ArcadeTab; label: string; icon: typeof Layers }> = [
  { id: "rummy", label: "Pro Remi", icon: Layers },
  { id: "yamb", label: "Yamb / Jamb", icon: Dices },
  { id: "slots", label: "Royal 777 Slots", icon: Sparkles },
];

export default function ArcadeSuite({ initialTab = "rummy" }: { initialTab?: ArcadeTab }) {
  const [tab, setTab] = useState<ArcadeTab>(initialTab);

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

      {tab === "rummy" ? <RummyGame /> : null}
      {tab === "yamb" ? <YambGame /> : null}
      {tab === "slots" ? <SlotsGame /> : null}
    </div>
  );
}
