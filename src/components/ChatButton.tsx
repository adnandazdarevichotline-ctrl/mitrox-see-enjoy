import React, { useEffect, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";

interface ChatMsg {
  id: string;
  author: string;
  lang: string;
  text: string;
  time: string;
}

const SEED_MESSAGES: ChatMsg[] = [
  {
    id: "m1",
    author: "Amir K.",
    lang: "BS/DE",
    text: "Zdravo komšije! Anyone around this afternoon if you need a hand or want a tea?",
    time: "10:14",
  },
  {
    id: "m2",
    author: "Elena M.",
    lang: "EN",
    text: "Welcome in! Feel free to drop questions or photos in your language — someone always translates.",
    time: "10:22",
  },
  {
    id: "m3",
    author: "Lukas W.",
    lang: "DE",
    text: "Bin später auch online. Viel Spaß beim Stöbern!",
    time: "11:05",
  },
];

export default function ChatButton({
  room,
  title,
}: {
  room: string;
  title: string;
}) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>(SEED_MESSAGES);
  const [draft, setDraft] = useState("");
  const storageKey = `see-enjoy-chat-${room}`;

  useEffect(() => {
    if (!open) return;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, [open, storageKey]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const next: ChatMsg[] = [
      ...messages,
      {
        id: `${Date.now()}`,
        author: user.name,
        lang: user.languages,
        text,
        time: `${hh}:${mm}`,
      },
    ];
    setMessages(next);
    setDraft("");
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
    toast.success(`Sent to ${title}`);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 items-center gap-1.5 rounded-full gold-frame px-3.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324] transition-transform hover:scale-[1.02]"
      >
        <MessageCircle className="h-3.5 w-3.5" />
        Open chat
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#051324]/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-[26px] gold-frame p-[2.5px] shadow-[0_30px_80px_rgba(0,0,0,0.95)]">
            <div className="flex max-h-[82vh] flex-col rounded-[23px] bg-[#071b2e]">
              <div className="flex items-center justify-between border-b border-[rgba(255,209,71,0.2)] px-5 py-3.5">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.26em] text-[#FFD147]">
                    Live Room · {room}
                  </p>
                  <h3 className="font-display text-base font-bold text-[#FFF3C4]">{title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close chat"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(255,209,71,0.3)] text-[#FFD147] hover:bg-[#0b2239]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-xl royal-card px-3.5 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="font-bold text-[#FFD147]">
                        {msg.author}{" "}
                        <span className="font-normal text-[#7E93AB]">· {msg.lang}</span>
                      </span>
                      <span className="text-[#7E93AB]">{msg.time}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#D7E3EF]">{msg.text}</p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={sendMessage}
                className="flex items-center gap-2 border-t border-[rgba(255,209,71,0.2)] p-3.5"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Say hello in ${title}...`}
                  className="h-10 flex-1 rounded-full border border-[rgba(255,209,71,0.28)] bg-[#051324] px-4 text-xs text-[#FFF3C4] placeholder:text-[#7E93AB] focus:border-[#FFD147] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full gold-frame px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324]"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
