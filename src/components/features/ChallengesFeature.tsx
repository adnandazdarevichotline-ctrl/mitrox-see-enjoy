import { useEffect, useState } from "react";
import { Check, Flame } from "lucide-react";
import { toast } from "sonner";

const CHALLENGES = [
  { id: "c1", title: "Fix one small thing instead of replacing it", members: 42 },
  { id: "c2", title: "Take a sunrise photo on a morning walk", members: 31 },
  { id: "c3", title: "Share a 0€ item or book with a neighbour", members: 58 },
  { id: "c4", title: "Spend 15 minutes in a Language Exchange call", members: 24 },
];

const STORAGE_KEY = "see-enjoy-challenges-v1";

export default function ChallengesFeature() {
  const [joined, setJoined] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setJoined(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const toggle = (id: string, title: string) => {
    setJoined((prev) => {
      const has = prev.includes(id);
      const next = has ? prev.filter((i) => i !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      if (!has) toast.success(`Joined: ${title}`);
      return next;
    });
  };

  return (
    <div className="space-y-2.5">
      {CHALLENGES.map((c) => {
        const isJoined = joined.includes(c.id);
        return (
          <div
            key={c.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl royal-card px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[rgba(255,209,71,0.35)] bg-[#051324] text-[#FFD147]">
                <Flame className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#FFF3C4] sm:text-sm">{c.title}</p>
                <p className="text-[10px] text-[#7E93AB]">
                  {c.members + (isJoined ? 1 : 0)} neighbours participating
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggle(c.id, c.title)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[10px] font-bold uppercase tracking-[0.16em] transition-colors ${
                isJoined
                  ? "gold-frame text-[#051324]"
                  : "border border-[rgba(255,209,71,0.35)] text-[#F2E4BE] hover:border-[#FFD147]"
              }`}
            >
              {isJoined ? <Check className="h-3.5 w-3.5" /> : null}
              {isJoined ? "Joined" : "Join"}
            </button>
          </div>
        );
      })}
    </div>
  );
}
