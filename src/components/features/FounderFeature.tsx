import { useEffect, useState } from "react";
import { Award, Check } from "lucide-react";
import { toast } from "sonner";

const STORAGE_KEY = "see-enjoy-founder-badge-v1";

export default function FounderFeature() {
  const [claimed, setClaimed] = useState(false);

  useEffect(() => {
    try {
      setClaimed(localStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      // ignore
    }
  }, []);

  const claimBadge = () => {
    setClaimed(true);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
    toast.success("Founder badge #048 reserved for your profile!");
  };

  const remaining = claimed ? 51 : 52;

  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl gold-frame text-[#051324] shadow-[0_0_24px_rgba(255,209,71,0.3)]">
          <Award className="h-6 w-6" />
        </div>
        <div>
          <p className="font-display text-sm font-bold text-[#FFF3C4] sm:text-base">
            Early Builder Badge · {remaining} / 100 remaining
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#9FB3C8]">
            First-hundred neighbours help shape the four golden worlds and keep every room warm and welcoming.
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={claimed}
        onClick={claimBadge}
        className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-5 text-[10px] font-bold uppercase tracking-[0.16em] transition-all ${
          claimed
            ? "border border-[#FFD147] bg-[#FFD147]/20 text-[#FFD147]"
            : "gold-frame text-[#051324] hover:scale-[1.02]"
        }`}
      >
        {claimed ? <Check className="h-4 w-4" /> : <Award className="h-4 w-4" />}
        {claimed ? "Founder #048 Claimed" : "Claim badge"}
      </button>
    </div>
  );
}
