import React, { useEffect, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";

interface MemberEntry {
  id: string;
  name: string;
  city: string;
  note: string;
}

const SEED_MEMBERS: MemberEntry[] = [
  {
    id: "m1",
    name: "Elena M.",
    city: "District 07",
    note: "Always happy to help with cat sitting and English/German letters.",
  },
  {
    id: "m2",
    name: "Amir K.",
    city: "River Quarter",
    note: "Tool library host — cordless drill, soldering iron & bike stand ready.",
  },
  {
    id: "m3",
    name: "Defne Y.",
    city: "Parkside",
    note: "Weekend hiking loops and Turkish/German tandem coffee chats.",
  },
];

const STORAGE_KEY = "see-enjoy-members-v1";

export default function MemberWall() {
  const { user } = useAuth();
  const [members, setMembers] = useState<MemberEntry[]>(SEED_MEMBERS);
  const [note, setNote] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) setMembers(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const signWall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    const next = [
      { id: `${Date.now()}`, name: user.name, city: user.city, note: note.trim() },
      ...members,
    ];
    setMembers(next);
    setNote("");
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    toast.success("Signed the member wall!");
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-2.5 sm:grid-cols-3">
        {members.map((m) => (
          <div key={m.id} className="rounded-xl royal-card p-3.5">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full gold-frame font-display text-[10px] font-bold text-[#051324]">
                {m.name.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#FFF3C4]">{m.name}</p>
                <p className="truncate text-[10px] text-[#7E93AB]">{m.city}</p>
              </div>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#D7E3EF]">{m.note}</p>
          </div>
        ))}
      </div>

      <form onSubmit={signWall} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add your short hello & what you love sharing..."
          className="h-10 flex-1 rounded-xl border border-[rgba(255,209,71,0.25)] bg-[#051324] px-3.5 text-xs text-[#FFF3C4] placeholder:text-[#7E93AB] focus:border-[#FFD147] focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl gold-frame px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Sign wall
        </button>
      </form>
    </div>
  );
}
