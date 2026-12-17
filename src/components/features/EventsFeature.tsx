import React, { useEffect, useState } from "react";
import { CalendarDays, Check, MapPin, Plus, Users } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";

interface HangoutEvent {
  id: string;
  title: string;
  when: string;
  place: string;
  host: string;
  going: number;
  rsvped?: boolean;
}

const SEED_EVENTS: HangoutEvent[] = [
  {
    id: "e1",
    title: "Sunday River Walk & Thermos Coffee",
    when: "Sun · 10:00",
    place: "Old Wooden Bridge Entrance",
    host: "Elena M.",
    going: 9,
  },
  {
    id: "e2",
    title: "Evening Darts & Board Games",
    when: "Thu · 19:30",
    place: "Corner Café Nachbar",
    host: "Lukas W.",
    going: 6,
  },
  {
    id: "e3",
    title: "Courtyard Repair & Tool Swap",
    when: "Sat · 14:00",
    place: "Block B Inner Garden",
    host: "Amir K.",
    going: 11,
  },
];

const STORAGE_KEY = "see-enjoy-hangouts-v1";

export default function EventsFeature({ mode }: { mode: "browse" | "create" }) {
  const { user } = useAuth();
  const [events, setEvents] = useState<HangoutEvent[]>(SEED_EVENTS);
  const [title, setTitle] = useState("");
  const [when, setWhen] = useState("");
  const [place, setPlace] = useState("");

  useEffect(() => {
    const sync = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) setEvents(parsed);
        }
      } catch {
        // ignore
      }
    };
    sync();
    window.addEventListener("see-enjoy-hangouts-updated", sync);
    return () => window.removeEventListener("see-enjoy-hangouts-updated", sync);
  }, []);

  const saveEvents = (next: HangoutEvent[]) => {
    setEvents(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("see-enjoy-hangouts-updated"));
    } catch {
      // ignore
    }
  };

  const toggleRsvp = (id: string) => {
    const next = events.map((ev) => {
      if (ev.id !== id) return ev;
      const rsvped = !ev.rsvped;
      toast.success(rsvped ? `See you at ${ev.title}!` : "RSVP removed");
      return { ...ev, rsvped, going: rsvped ? ev.going + 1 : Math.max(0, ev.going - 1) };
    });
    saveEvents(next);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !when.trim() || !place.trim()) return;
    const next: HangoutEvent[] = [
      {
        id: `${Date.now()}`,
        title: title.trim(),
        when: when.trim(),
        place: place.trim(),
        host: user.name,
        going: 1,
        rsvped: true,
      },
      ...events,
    ];
    saveEvents(next);
    setTitle("");
    setWhen("");
    setPlace("");
    toast.success("Hangout posted above!");
  };

  if (mode === "create") {
    return (
      <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What (e.g. Friday Bowling)"
          className="h-10 rounded-xl border border-[rgba(255,209,71,0.25)] bg-[#051324] px-3.5 text-xs text-[#FFF3C4] placeholder:text-[#7E93AB] focus:border-[#FFD147] focus:outline-none"
        />
        <input
          type="text"
          value={when}
          onChange={(e) => setWhen(e.target.value)}
          placeholder="When (e.g. Fri · 18:30)"
          className="h-10 rounded-xl border border-[rgba(255,209,71,0.25)] bg-[#051324] px-3.5 text-xs text-[#FFF3C4] placeholder:text-[#7E93AB] focus:border-[#FFD147] focus:outline-none"
        />
        <div className="flex gap-2">
          <input
            type="text"
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            placeholder="Where"
            className="h-10 min-w-0 flex-1 rounded-xl border border-[rgba(255,209,71,0.25)] bg-[#051324] px-3.5 text-xs text-[#FFF3C4] placeholder:text-[#7E93AB] focus:border-[#FFD147] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl gold-frame px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324]"
          >
            <Plus className="h-3.5 w-3.5" />
            Host
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-2.5">
      {events.map((ev) => (
        <div
          key={ev.id}
          className="flex flex-col justify-between gap-3 rounded-xl royal-card p-4 sm:flex-row sm:items-center"
        >
          <div>
            <h3 className="font-display text-sm font-bold text-[#FFF3C4] sm:text-base">
              {ev.title}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-[#9FB3C8]">
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5 text-[#FFD147]" />
                {ev.when}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#FFD147]" />
                {ev.place}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-[#FFD147]" />
                {ev.going} going · Host: {ev.host}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleRsvp(ev.id)}
            className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-[10px] font-bold uppercase tracking-[0.16em] transition-colors ${
              ev.rsvped
                ? "gold-frame text-[#051324]"
                : "border border-[rgba(255,209,71,0.35)] text-[#F2E4BE] hover:border-[#FFD147]"
            }`}
          >
            {ev.rsvped ? <Check className="h-3.5 w-3.5" /> : null}
            {ev.rsvped ? "Going" : "RSVP 1-click"}
          </button>
        </div>
      ))}
    </div>
  );
}
