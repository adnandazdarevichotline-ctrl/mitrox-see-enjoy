import { useEffect, useState } from "react";
import { Gift, Sparkles } from "lucide-react";

const SURPRISES = [
  {
    title: "Golden Kindness Prompt",
    body: "Bring an extra tea bag or coffee sachet today and offer a five-minute porch hello to a neighbour you haven't chatted with this month.",
  },
  {
    title: "Weekend Micro-Adventure",
    body: "Pick one local side street you have never walked down before, take three photos of interesting doorways, and drop them on the Photos wall.",
  },
  {
    title: "DIY Pocket Rescue",
    body: "Rub a dab of beeswax or plain candle wax along a sticky wooden drawer runner—it glides like silk again in ten seconds.",
  },
  {
    title: "Three-Language Greeting",
    body: "Hello · Hallo · Zdravo · Merhaba! Share a friendly greeting in the Open Lounge chat room today.",
  },
];

const STORAGE_KEY = "see-enjoy-daily-surprise-v1";

export default function SurpriseFeature() {
  const today = new Date().toISOString().slice(0, 10);
  const [openedIdx, setOpenedIdx] = useState<number | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.date === today && typeof parsed.idx === "number") {
          setOpenedIdx(parsed.idx);
        }
      }
    } catch {
      // ignore
    }
  }, [today]);

  const openBox = () => {
    const idx = Math.floor(Math.random() * SURPRISES.length);
    setOpenedIdx(idx);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: today, idx }));
    } catch {
      // ignore
    }
  };

  const surprise = openedIdx !== null ? SURPRISES[openedIdx] : null;

  return (
    <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
      {surprise ? (
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD147]">
            <Sparkles className="h-3.5 w-3.5" />
            Today&apos;s box opened
          </span>
          <h3 className="font-display text-lg font-bold text-[#FFF3C4]">{surprise.title}</h3>
          <p className="text-xs leading-relaxed text-[#D7E3EF]">{surprise.body}</p>
        </div>
      ) : (
        <div className="space-y-1">
          <p className="font-display text-base font-bold text-[#FFF3C4]">
            A golden box waits for you today
          </p>
          <p className="text-xs text-[#9FB3C8]">
            Tap to reveal today&apos;s small prompt, DIY trick, or neighbourhood idea.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={openBox}
        className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full gold-frame px-5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#051324] shadow-[0_0_24px_rgba(255,209,71,0.25)] transition-transform hover:scale-[1.02]"
      >
        <Gift className="h-4 w-4" />
        {surprise ? "Draw another" : "Open surprise"}
      </button>
    </div>
  );
}
