import { useState } from "react";
import { Copy, Share2, Users } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";

export default function InviteFeature() {
  const { user } = useAuth();
  const [invited, setInvited] = useState(1);
  const code = user.name.toLowerCase().replace(/[^a-z0-9]/g, "") || "neighbour";
  const inviteUrl = `${window.location.origin}/?invite=${code}`;

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
    } catch {
      // ignore
    }
    setInvited((n) => Math.min(3, n + 1));
    toast.success("Personal invite link copied!");
  };

  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div className="flex items-center gap-2 text-[#FFD147]">
          <Users className="h-4 w-4" />
          <span className="text-[10px] font-bold uppercase tracking-[0.22em]">
            {invited} / 3 friends invited
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[#D7E3EF]">
          Share your personal door key so trusted friends and neighbours land straight in your circle.
        </p>
        <p className="mt-1.5 truncate font-mono text-[11px] text-[#7E93AB]">{inviteUrl}</p>
      </div>

      <button
        type="button"
        onClick={copyInvite}
        className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full gold-frame px-5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324]"
      >
        <Copy className="h-3.5 w-3.5" />
        <Share2 className="h-3.5 w-3.5" />
        Copy invite
      </button>
    </div>
  );
}
