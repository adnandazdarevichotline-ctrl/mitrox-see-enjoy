import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import SiteFrame from "@/components/layout/SiteFrame";

export function NotFound() {
  return (
    <SiteFrame>
      <div className="mx-auto max-w-md rounded-[26px] gold-frame p-[2px] text-center">
        <div className="rounded-[24px] royal-panel px-6 py-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full gold-frame text-[#051324]">
            <Compass className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold gold-gradient-text">
            Piece not found
          </h1>
          <p className="mt-2 text-sm text-[#9FB3C8]">
            This puzzle piece isn&apos;t on the board yet. Head back to the four golden worlds.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full gold-frame px-5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#051324] transition-transform hover:scale-[1.02]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back home
          </Link>
        </div>
      </div>
    </SiteFrame>
  );
}
