import React, { useEffect, useState } from "react";
import { Check, Gift, Plus } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";

interface GiftItem {
  id: string;
  title: string;
  giver: string;
  area: string;
  claimed?: boolean;
}

const SEED_GIFTS: GiftItem[] = [
  { id: "g1", title: "Solid beech spice rack (unused)", giver: "Martin K.", area: "North Gate" },
  { id: "g2", title: "2x Spider plant rooted cuttings", giver: "Selma B.", area: "Parkside" },
  { id: "g3", title: "Foldable pet travel bowl + spare leash", giver: "Elena M.", area: "District 07" },
];

const STORAGE_KEY = "see-enjoy-gifts-v1";

export default function GiftsFeature({ mode = "browse" }: { mode?: "browse" | "create" }) {
  const { user } = useAuth();
  const [items, setItems] = useState<GiftItem[]>(SEED_GIFTS);
  const [title, setTitle] = useState("");
  const [area, setArea] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) setItems(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const persist = (next: GiftItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const toggleClaim = (id: string) => {
    persist(
      items.map((it) => {
        if (it.id !== id) return it;
        const claimed = !it.claimed;
        toast.success(claimed ? `Reserved "${it.title}" (0€)` : "Reservation released");
        return { ...it, claimed };
      })
    );
  };

  const offerGift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    persist([
      {
        id: `${Date.now()}`,
        title: title.trim(),
        giver: user.name,
        area: area.trim() || user.city,
      },
      ...items,
    ]);
    setTitle("");
    setArea("");
    toast.success("Added to Give & Take 0€");
  };

  return (
    <div className="space-y-4">
      {mode === "browse" ? (
        <div className="space-y-2">
          {items.map((it) => (
            <div
              key={it.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl royal-card px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(255,209,71,0.35)] bg-[#051324] text-[#FFD147]">
                  <Gift className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-[#FFF3C4]">{it.title}</p>
                  <p className="text-[10px] text-[#7E93AB]">
                    0€ · Offered by {it.giver} · {it.area}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleClaim(it.id)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[10px] font-bold uppercase tracking-[0.16em] ${
                  it.claimed
                    ? "gold-frame text-[#051324]"
                    : "border border-[rgba(255,209,71,0.35)] text-[#F2E4BE] hover:border-[#FFD147]"
                }`}
              >
                {it.claimed ? <Check className="h-3.5 w-3.5" /> : null}
                {it.claimed ? "Reserved" : "Take 0€"}
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <form onSubmit={offerGift} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Give something away for 0€ (e.g. ceramic plant pot)"
          className="h-9 flex-1 rounded-xl border border-[rgba(255,209,71,0.25)] bg-[#051324] px-3.5 text-xs text-[#FFF3C4] placeholder:text-[#7E93AB] focus:border-[#FFD147] focus:outline-none"
        />
        <input
          type="text"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder="Pickup area"
          className="h-9 rounded-xl border border-[rgba(255,209,71,0.25)] bg-[#051324] px-3.5 text-xs text-[#FFF3C4] placeholder:text-[#7E93AB] focus:border-[#FFD147] focus:outline-none sm:w-36"
        />
        <button
          type="submit"
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl gold-frame px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324]"
        >
          <Plus className="h-3.5 w-3.5" />
          Give 0€
        </button>
      </form>
    </div>
  );
}
