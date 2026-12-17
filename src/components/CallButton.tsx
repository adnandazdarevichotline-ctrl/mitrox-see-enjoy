import { useState } from "react";
import { Mic, MicOff, PhoneOff, Video, VideoOff, Copy, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";

export default function CallButton({ room }: { room: string }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);

  const copyLink = async () => {
    const shareUrl = `${window.location.origin}/video?room=${encodeURIComponent(room)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Room link copied");
    } catch {
      toast.success(`Room ready: ${room}`);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[rgba(255,209,71,0.4)] bg-[#071b2e] px-3.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F2E4BE] transition-colors hover:border-[#FFD147] hover:text-[#FFF3C4]"
      >
        <Video className="h-3.5 w-3.5 text-[#FFD147]" />
        Video call
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#051324]/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-[26px] gold-frame p-[2.5px] shadow-[0_30px_80px_rgba(0,0,0,0.95)]">
            <div className="rounded-[23px] bg-[#071b2e] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.26em] text-[#FFD147]">
                    Free Video Room
                  </p>
                  <h3 className="font-display text-base font-bold text-[#FFF3C4]">{room}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close room"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(255,209,71,0.3)] text-[#FFD147]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="flex aspect-video flex-col items-center justify-center rounded-2xl royal-card p-3 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full gold-frame font-display text-base font-bold text-[#051324]">
                    {user.name.slice(0, 2).toUpperCase()}
                  </div>
                  <p className="mt-2 text-xs font-semibold text-[#FFF3C4]">{user.name} (You)</p>
                  <p className="text-[10px] text-[#7E93AB]">
                    {camOn ? "Camera ready" : "Camera off"} · {micOn ? "Mic live" : "Muted"}
                  </p>
                </div>
                <div className="flex aspect-video flex-col items-center justify-center rounded-2xl royal-card p-3 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[rgba(255,209,71,0.35)] bg-[#051324] font-display text-sm font-bold text-[#FFD147]">
                    +
                  </div>
                  <p className="mt-2 text-xs font-semibold text-[#C6D5E4]">Waiting for neighbours</p>
                  <p className="text-[10px] text-[#7E93AB]">Share room link to invite</p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMicOn((v) => !v)}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
                      micOn
                        ? "border border-[rgba(255,209,71,0.35)] text-[#F2E4BE]"
                        : "bg-red-900/60 text-red-200 border border-red-400/40"
                    }`}
                  >
                    {micOn ? <Mic className="h-3.5 w-3.5 text-[#FFD147]" /> : <MicOff className="h-3.5 w-3.5" />}
                    {micOn ? "Mute" : "Unmute"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCamOn((v) => !v)}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
                      camOn
                        ? "border border-[rgba(255,209,71,0.35)] text-[#F2E4BE]"
                        : "bg-red-900/60 text-red-200 border border-red-400/40"
                    }`}
                  >
                    {camOn ? <Video className="h-3.5 w-3.5 text-[#FFD147]" /> : <VideoOff className="h-3.5 w-3.5" />}
                    {camOn ? "Camera" : "Cam off"}
                  </button>
                  <button
                    type="button"
                    onClick={copyLink}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[rgba(255,209,71,0.35)] px-3.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F2E4BE]"
                  >
                    <Copy className="h-3.5 w-3.5 text-[#FFD147]" />
                    Copy link
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full gold-frame px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324]"
                >
                  <PhoneOff className="h-3.5 w-3.5" />
                  Leave
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
