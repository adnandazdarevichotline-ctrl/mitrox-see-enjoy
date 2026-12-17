import React, { useState } from "react";
import { Languages, Plus, Users, Video } from "lucide-react";
import CallButton from "@/components/CallButton";

const EXCHANGE_PAIRS = [
  { id: "ex1", speaks: "German / Bosnian", learning: "English", host: "Amir K." },
  { id: "ex2", speaks: "English", learning: "German", host: "Elena M." },
  { id: "ex3", speaks: "Turkish / German", learning: "English", host: "Defne Y." },
];

export default function CallFeature({
  room,
  mode,
}: {
  room: string;
  mode: "join" | "create" | "exchange";
}) {
  const [customName, setCustomName] = useState("");
  const [activeCustom, setActiveCustom] = useState<string | null>(null);

  if (mode === "join") {
    return (
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-base font-bold text-[#FFF3C4]">
            {room}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#9FB3C8]">
            <Users className="h-3.5 w-3.5 text-[#FFD147]" />
            Drop in anytime — audio or camera optional
          </p>
        </div>
        <CallButton room={room} />
      </div>
    );
  }

  if (mode === "create") {
    const createRoom = (e: React.FormEvent) => {
      e.preventDefault();
      const slug = customName.trim().replace(/[^a-zA-Z0-9-]+/g, "-");
      if (!slug) return;
      setActiveCustom(`SeeEnjoy-${slug}`);
    };

    return (
      <div className="space-y-3">
        <form onSubmit={createRoom} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Room name (e.g. Saturday-Bike-Plan)"
            className="h-10 flex-1 rounded-xl border border-[rgba(255,209,71,0.25)] bg-[#051324] px-3.5 text-xs text-[#FFF3C4] placeholder:text-[#7E93AB] focus:border-[#FFD147] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl gold-frame px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324]"
          >
            <Plus className="h-3.5 w-3.5" />
            Create room
          </button>
        </form>
        {activeCustom ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl royal-card px-4 py-3">
            <div className="flex items-center gap-2">
              <Video className="h-4 w-4 text-[#FFD147]" />
              <span className="text-xs font-semibold text-[#FFF3C4]">{activeCustom}</span>
            </div>
            <CallButton room={activeCustom} />
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {EXCHANGE_PAIRS.map((pair) => (
        <div
          key={pair.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl royal-card px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(255,209,71,0.35)] bg-[#051324] text-[#FFD147]">
              <Languages className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-[#FFF3C4]">
                {pair.host} · Speaks {pair.speaks}
              </p>
              <p className="text-[11px] text-[#9FB3C8]">Practising {pair.learning}</p>
            </div>
          </div>
          <CallButton room={`${room}-Tandem-${pair.host.replace(/\s+/g, "")}`} />
        </div>
      ))}
    </div>
  );
}
