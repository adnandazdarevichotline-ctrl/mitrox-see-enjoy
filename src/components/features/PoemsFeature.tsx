import React, { useEffect, useState } from "react";
import { Feather, Send } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";

interface Poem {
  id: string;
  author: string;
  title: string;
  lines: string;
}

const SEED_POEMS: Poem[] = [
  {
    id: "pm1",
    author: "Selma B.",
    title: "Morning Balcony",
    lines: "Warm cup in quiet hands,\na sparrow checks the mint pot,\nthe street wakes gently.",
  },
  {
    id: "pm2",
    author: "Martin K.",
    title: "Borrowed Drill",
    lines: "Two holes in old brick,\na shelf hangs straight at last,\ntea shared at the door.",
  },
];

const STORAGE_KEY = "see-enjoy-poems-v1";

export default function PoemsFeature() {
  const { user } = useAuth();
  const [poems, setPoems] = useState<Poem[]>(SEED_POEMS);
  const [title, setTitle] = useState("");
  const [lines, setLines] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) setPoems(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !lines.trim()) return;
    const next = [
      { id: `${Date.now()}`, author: user.name, title: title.trim(), lines: lines.trim() },
      ...poems,
    ];
    setPoems(next);
    setTitle("");
    setLines("");
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    toast.success("Poem hung in the window");
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {poems.map((p) => (
          <article key={p.id} className="rounded-xl royal-card p-4">
            <div className="flex items-center gap-2 text-[#FFD147]">
              <Feather className="h-3.5 w-3.5" />
              <h3 className="font-display text-sm font-bold text-[#FFF3C4]">{p.title}</h3>
            </div>
            <p className="mt-2 whitespace-pre-line text-xs italic leading-relaxed text-[#D7E3EF]">
              {p.lines}
            </p>
            <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7E93AB]">
              — {p.author}
            </p>
          </article>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-2 rounded-xl royal-card p-3.5">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD147]">
          Leave a short poem
        </p>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="h-9 w-full rounded-lg border border-[rgba(255,209,71,0.25)] bg-[#051324] px-3 text-xs text-[#FFF3C4] placeholder:text-[#7E93AB] focus:border-[#FFD147] focus:outline-none"
        />
        <textarea
          rows={2}
          value={lines}
          onChange={(e) => setLines(e.target.value)}
          placeholder="Write 2–6 lines..."
          className="w-full rounded-lg border border-[rgba(255,209,71,0.25)] bg-[#051324] p-3 text-xs text-[#FFF3C4] placeholder:text-[#7E93AB] focus:border-[#FFD147] focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex h-9 items-center gap-1.5 rounded-full gold-frame px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324]"
        >
          <Send className="h-3 w-3" />
          Share poem
        </button>
      </form>
    </div>
  );
}
